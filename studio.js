const pages={strips:'Strip planner',sheets:'Sheet studio',rack:'Inventory',analytics:'Reports',cloud:'Team & backup'}
function go(id){
 for(const key in pages){
  el(key).hidden=id!==key
  el('nav'+key).classList.toggle('active',id===key)
 }
 if(id==='analytics')report()
 if(id==='rack')showRack()
 window.scrollTo(0,0)
}
function button(title,handler){
 const b=document.createElement('button')
 b.textContent=title;b.onclick=handler;return b
}
for(const id in pages){
 const b=button(pages[id],()=>go(id));b.id='nav'+id;el('tabs').append(b)
}
function mode(dark){
 document.body.classList.toggle('dark',dark)
 el('theme').textContent=dark?'Light mode':'Dark mode'
}
el('theme').onclick=()=>{mode(!document.body.classList.contains('dark'));try{localStorage.offcutTheme=el('theme').textContent}catch{}}
try{mode(localStorage.offcutTheme==='Light mode')}catch{}
let layout=[],W,H,G,free,material
const area=p=>p.w*p.h
function intersects(a,b,g=0){
 return a.x<b.x+b.w+g&&b.x<a.x+a.w+g&&a.y<b.y+b.h+g&&b.y<a.y+a.h+g
}
// Split every intersected free rectangle, retaining maximal empty regions.
function subtract(rects,p,g){
 const next=[]
 for(const f of rects){
  if(!intersects(f,p,g)){next.push(f);continue}
  const right=p.x+p.w+g,bottom=p.y+p.h+g
  if(p.x-g>f.x)next.push({...f,w:p.x-g-f.x})
  if(p.y-g>f.y)next.push({...f,h:p.y-g-f.y})
  if(right<f.x+f.w)next.push({...f,x:right,w:f.x+f.w-right})
  if(bottom<f.y+f.h)next.push({...f,y:bottom,h:f.y+f.h-bottom})
 }
 return next.filter((a,i)=>!next.some((b,j)=>i!==j&&a.x>=b.x&&a.y>=b.y&&a.x+a.w<=b.x+b.w&&a.y+a.h<=b.y+b.h&&(area(b)>area(a)||j<i)))
}
function pack(parts,rotate){
 let best=null,score=-1
 for(const rank of [area,p=>p.w,p=>p.h,p=>Math.max(p.w,p.h)])for(const strategy of [0,1,2]){
  let spaces=[{x:0,y:0,w:W,h:H}],placed=[]
  for(const p of [...parts].sort((a,b)=>rank(b)-rank(a))){
   let choice,min=Infinity
   for(const f of spaces)for(const [w,h] of rotate?[[p.w,p.h],[p.h,p.w]]:[[p.w,p.h]]){
    if(w>f.w||h>f.h)continue
    const value=[area(f)-w*h,Math.min(f.w-w,f.h-h),f.y*10001+f.x][strategy]
    if(value<min){choice={...p,x:f.x,y:f.y,w,h};min=value}
   }
   if(!choice)break
   placed.push(choice);spaces=subtract(spaces,choice,G)
  }
  const largest=Math.max(0,...spaces.map(area))
  if(placed.length===parts.length&&largest>score){best=placed;score=largest}
 }
 return best
}
function validPosition(p){
 return p.x>=0&&p.y>=0&&p.x+p.w<=W&&p.y+p.h<=H&&!layout.some(q=>q.id!==p.id&&intersects(p,q,G))
}
function stats(values){
 return '<div class=metrics>'+values.map(([v,l])=>'<div><b>'+v+'</b>'+l+'</div>').join('')+'</div>'
}
function paint(){
 const board=el('board')
 board.replaceChildren()
 board.style.aspectRatio=W+'/'+H
 let spaces=[{x:0,y:0,w:W,h:H}]
 for(const p of layout){
  spaces=subtract(spaces,p,G)
  const tile=button('#'+p.id,()=>{})
  tile.className='tile'
  tile.title=p.w+' × '+p.h+' mm'
  const position=q=>Object.assign(tile.style,{left:q.x/W*100+'%',top:q.y/H*100+'%',width:p.w/W*100+'%',height:p.h/H*100+'%'})
  position(p)
  tile.onpointerdown=e=>{
   const box=board.getBoundingClientRect()
   tile.setPointerCapture(e.pointerId)
   let trial={...p}
   tile.onpointermove=m=>{
    trial.x=Math.round(p.x+(m.clientX-e.clientX)*W/box.width)
    trial.y=Math.round(p.y+(m.clientY-e.clientY)*H/box.height)
    position(trial);tile.style.opacity=validPosition(trial)?1:.45
   }
   tile.onpointerup=tile.onpointercancel=m=>{
    if(m.type==='pointerup'&&validPosition(trial))Object.assign(p,trial)
    else el('sheetTip').textContent='Move rejected. Keep parts inside the sheet and preserve the gap.'
    paint()
   }
  }
  board.append(tile)
 }
 free=spaces.sort((a,b)=>area(b)-area(a))[0]
 const used=layout.reduce((n,p)=>n+area(p),0)
 el('sheetStats').innerHTML=stats([[layout.length,'Parts'],[(100*used/W/H).toFixed(1)+'%','Sheet used'],[((W*H-used)/1e6).toFixed(3),'m² outside parts']])
 el('coords').textContent=sheetText()
 el('keep').disabled=!free
}
function sheetText(){
 return material+' · '+W+' × '+H+' mm · gap '+G+' mm\n'+layout.map(p=>'#'+p.id+'   '+p.w+' × '+p.h+' at ('+p.x+', '+p.y+')').join('\n')+'\nLargest clear rectangle · '+(free?free.w+' × '+free.h+' at ('+free.x+', '+free.y+')':'none')
}
function clearSheet(){
 layout=[];free=null;el('board').replaceChildren();el('board').style.aspectRatio='auto'
 el('coords').textContent=el('sheetStats').textContent='';el('keep').disabled=true
 el('sheetTip').textContent='Recalculate the layout.'
}
function optimize(){
 clearSheet()
 W=+el('sw').value;H=+el('sh').value;G=+el('gap').value;material=el('sm').value.trim()
 const parts=[]
 for(const line of el('parts').value.trim().split(/\n/)){
  const nums=line.split(/[x×]/i).map(Number)
  const [w,h,n=1]=nums
  if(!material||nums.length<2||nums.length>3||nums.some(x=>!Number.isInteger(x)||x<1)||parts.length+n>40){el('sheetTip').textContent='Enter positive whole dimensions and up to 40 parts.';return}
  for(let i=0;i<n;i++)parts.push({w,h,id:parts.length+1})
 }
 layout=pack(parts,!el('rot').selectedIndex)||[]
 if(!layout.length){el('sheetTip').textContent='No one-sheet layout found. Try fewer parts or a larger sheet.';return}
 el('sheetTip').textContent='Drag a part to reposition it. Coordinates start at the top left in mm.'
 paint()
}
el('sheetForm').oninput=clearSheet
el('sheetForm').onsubmit=e=>{e.preventDefault();optimize()}
optimize()
let rack=[]
try{rack=JSON.parse(localStorage.getItem('offcut.rack')||'[]')}catch{}
function saveRack(next){
 try{localStorage.setItem('offcut.rack',JSON.stringify(next));rack=next;showRack();return true}
 catch{alert('Cannot save the rack. Check storage.');return false}
}
function addItem(name,w,h){
 if(!name.trim()||w<1||w>10000||h<0||h>10000||h&&Math.min(w,h)<10)return alert('Use a material name and sheet sides of at least 10 mm.')
 const item={id:crypto.getRandomValues(new Uint32Array(1))[0].toString(16),name:name.trim(),w,h}
 if(saveRack([item,...rack]))go('rack')
}
el('addStock').onsubmit=e=>{e.preventDefault();addItem(el('mat').value,+el('lengthMm').value,+el('widthMm').value)}
el('keep').onclick=()=>{if(free&&confirm('Record this remnant only after confirming its actual dimensions. Add to rack?'))addItem(material,free.w,free.h)}
function useItem(p){
 if(p.h){
  el('sm').value=p.name;el('sw').value=p.w;el('sh').value=p.h;go('sheets');optimize()
 }else{
  resetEdit();el('stock').value=p.w;el('medium').value=p.name
  go('strips');render()
 }
}
function showRack(){
 const box=el('items')
 box.textContent=rack.length+' pieces on hand'
 for(const p of rack){
  const row=document.createElement('div');row.className='entry line'
  const title=document.createElement('strong')
  title.textContent=p.name+' · '+p.w+(p.h?' × '+p.h:'')+' mm · '+p.id
  const code=document.createElement('div');code.hidden=true;code.className='qr'
  row.append(title,button('Use in planner',()=>useItem(p)),button('QR label',()=>{
   const qr=qrcode(0,'M')
   qr.addData('https://giri2412.github.io/Arbiter/#stock='+encodeURIComponent(JSON.stringify(p)))
   qr.make()
   code.innerHTML=qr.createSvgTag(4,16)
   code.append(title.textContent,button('Print label',()=>{
    document.body.classList.add('labelPrint');code.classList.add('selected')
    print();document.body.classList.remove('labelPrint');code.classList.remove('selected')
   }))
   code.hidden=!code.hidden
  }),button('Remove',()=>{if(confirm('Remove this piece?'))saveRack(rack.filter(x=>x.id!==p.id))}),code)
  box.append(row)
 }
}
function scan(){
 if(!location.hash.startsWith('#stock='))return
 try{
  const p=JSON.parse(decodeURIComponent(location.hash.slice(7)))
  if(typeof p.name!=='string'||p.name.length>35||![p.w,p.h].every(Number.isInteger)||p.w<1||p.h<0||Math.max(p.w,p.h)>10000||p.h&&Math.min(p.w,p.h)<10)throw Error()
  if(confirm('Load '+p.name+' · '+p.w+' × '+p.h+' mm into planner?'))useItem(p)
 }catch{alert('Invalid inventory label.')}
}
window.addEventListener('hashchange',scan)
const localMonth=date=>date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')
el('month').value=localMonth(new Date())
function reported(){
 return rows.filter(r=>r.actual&&localMonth(new Date(r.completed||r.date))===el('month').value)
}
function features(inputs){
 const sizes=inputs.slice(1,3).join(',').split(',').map(Number).filter(Boolean)
 return [sizes.reduce((s,n)=>s+n,0)/inputs[3],sizes.length/4,Math.max(...sizes)/inputs[3],+inputs[4]/5]
}
function recommend(){
 if(!remaining)return 'Calculate a valid strip plan to compare materials.'
 const target=features(fields.map(k=>el(k).value)),groups=new Map()
 for(const r of rows.filter(r=>r.actual&&r.medium)){
  const distance=Math.hypot(...features(r.inputs).map((v,i)=>v-target[i]))
  if(distance>1)continue
  const name=r.medium.toLowerCase()
  if(!groups.has(name))groups.set(name,[])
  groups.get(name).push({distance,grams:r.grams})
 }
 const predictions=[]
 for(const [name,values] of groups){
  if(values.length<2)continue
  const near=values.sort((a,b)=>a.distance-b.distance).slice(0,3)
  predictions.push({name,mean:near.reduce((s,r)=>s+r.grams,0)/near.length,n:near.length})
 }
 predictions.sort((a,b)=>a.mean-b.mean)
 if(predictions.length<2)return 'Record at least two comparable completed strip batches for each of two materials to unlock a nearest-neighbor recommendation.'
 return 'Lowest predicted discarded mass for the current strip plan · '+predictions.map(p=>p.name+' ~'+p.mean.toFixed(1)+' g ('+p.n+' jobs)').join(' vs ')+'. Compare suitable materials only. Density and job differences affect this estimate.'
}
function report(){
 const data=reported(),sum=(list,k)=>list.reduce((s,r)=>s+(+r[k]||0),0)
 const paired=data.filter(r=>r.reference!=null),baseMass=sum(paired,'reference'),diff=baseMass-sum(paired,'grams')
 const costs=data.filter(r=>r.baseline!=null&&r.price!=null)
 const savings=costs.reduce((s,r)=>s+(r.baseline-r.opened)*r.price,0)
 el('figures').innerHTML=stats([[data.length,'Completed strip jobs'],[sum(data,'grams').toFixed(1),'Discarded g'],[sum(data,'opened'),'New strips opened']])+
 '<p class=note>'+(baseMass?(100*diff/baseMass).toFixed(1)+'% reduction · '+diff.toFixed(1)+' g difference across '+paired.length+' comparable jobs.':'Add typical waste weights for a reduction comparison.')+' '+(costs.length?'Estimated purchase savings ₹'+savings.toFixed(2)+' vs all-new stock across '+costs.length+' priced jobs.':'Enter a strip price to estimate savings.')+'</p>'
 el('model').textContent=recommend()
 const history=el('history');history.innerHTML='<h2>Discarded weight by job</h2>'
 for(const r of data){
  const bar=document.createElement('progress')
  bar.max=Math.max(1,...data.map(d=>d.grams));bar.value=r.grams
  history.append(r.name+' · '+r.grams+' g',bar)
 }
}
el('month').onchange=report
el('exportReport').onclick=()=>{
 const table=[['Job','Completed','Material','Discarded g','Reference g','New stock','All-new baseline','Price INR','Savings INR'],...reported().map(r=>[r.name,r.completed||r.date,r.medium,r.grams,r.reference,r.opened,r.baseline,r.price,r.price!=null&&r.baseline!=null?(r.baseline-r.opened)*r.price:null])]
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([table.map(row=>row.map(csvCell).join(',')).join('\r\n')],{type:'text/csv'}))
 a.download='impact-'+el('month').value+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
const tasks='/rest/v1/offcut_tasks'
async function refreshTasks(){
 const uid=session.user.id
 const list=await request(tasks+'?select=*&order=created_at.desc','GET')
 if(session?.user.id!==uid)return ''
 const box=el('tasks');box.textContent=list.length?'':'No shared plans yet.'
 for(const t of list){
  const card=document.createElement('div');card.className='entry'
  card.textContent=t.title+' · '+t.stage+'\n'+(t.sender===uid?'To '+t.recipient:'From '+t.sender)+'\n'+t.plan+'\n'
  const path=tasks+'?id=eq.'+encodeURIComponent(t.id)
  if(t.sender===uid)card.append(button('Withdraw',()=>{if(confirm('Remove this assignment for both users?'))cloudTask(async()=>{await request(path,'DELETE');return refreshTasks()})}))
  else for(const stage of ['In progress','Done'])card.append(button(stage,()=>cloudTask(async()=>{
   await request(path,'PATCH',{stage});return refreshTasks()
  })))
  box.append(card)
 }
 return 'Board refreshed.'
}
el('refresh').onclick=()=>cloudTask(refreshTasks)
el('share').onsubmit=e=>{
 e.preventDefault()
 const plan=el('which').value==='sheet'?(layout.length?sheetText():null):(remaining?el('output').textContent.split('Cut list & material balance').pop().replace('Print / Save PDF',''):null)
 if(!plan){el('status').textContent='Calculate a plan first.';return}
 cloudTask(async()=>{
  await request(tasks,'POST',{recipient:el('recipient').value.trim(),title:el('taskName').value.trim(),plan})
  el('share').reset();return refreshTasks()
 })
}
go('strips')
scan()

const assert=require('node:assert/strict')
const html=require('fs').readFileSync('index.html','utf8')
const solve=new Function(html.slice(html.indexOf('function solve'),html.indexOf('let remaining'))+'return solve')()
const plan=(s,p)=>solve(s,p.map(n=>({n})),1200,3)
const stock=[1000,930,700],today=[550,350,330,300],all=today.concat(800)
assert.equal(plan([],all).k,2)
assert.equal(plan(stock,all).k,0)
assert.equal(plan(plan(stock,today).bins.map(b=>b.left),[800]).k,1)
assert.throws(()=>plan([],[1198]))
assert.equal(plan([],[1197]).k,1)
for(let i=0;i<300;i++){
 const pieces=Array.from({length:7},()=>1+Math.floor(Math.random()*1197))
 const result=plan(stock,pieces)
 assert.deepEqual(result.bins.flatMap(b=>b.cuts.map(c=>c.n)).sort(),pieces.sort())
 for(const b of result.bins){
 assert.ok(b.left>=0)
 assert.equal(b.left+b.cuts.reduce((s,c)=>s+c.n+3,0),b.length)
 }
}
console.log('Passed')

const studio=require('fs').readFileSync('studio.js','utf8')
const checkSheets=new Function('assert',studio.slice(studio.indexOf('let layout='),studio.indexOf('function stats'))+`
 W=1200;H=800;G=3
 assert.equal(pack([{w:750,h:1190,id:1}],false),null)
 assert.equal(pack([{w:750,h:1190,id:1}],true).length,1)
 assert.equal(pack([{w:600,h:800,id:1},{w:600,h:800,id:2}],false),null)
 for(let i=1;i<=60;i++){
  const parts=Array.from({length:8},(_,id)=>({id,w:60+i+id*12,h:70+i+id*10}))
  layout=pack(parts,true)
  assert.equal(layout.length,8)
  assert.ok(layout.every(validPosition))
  assert.ok(layout.every(p=>area(p)===area(parts[p.id])))
 }
`)
checkSheets(assert)
console.log('Sheet checks passed')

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

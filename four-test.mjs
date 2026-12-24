import api from './api/four.js'
import {tickets,page} from './four-page.js'
import assert from 'node:assert/strict'
new Function(page.split('<script>')[1].split('</script>')[0])
const key='12345678901234567'
Object.assign(process.env,{PAIRFORM_PASSWORD:key,CRON_SECRET:key,ANTHROPIC_API_KEY:'test',SUPABASE_SECRET_KEY:'test',SUPABASE_URL:'https://mock.supabase.co'})
Date.now=()=>Date.parse('2026-12-25T12:00Z')
let row,calls=0
global.fetch=async(url,o)=>{
 if(url.includes('anthropic')){
 calls++
 const source='https://example.org/prices'
 const picks=[1,2,3,4].map(i=>({home:'Home'+i,away:'Away'+i,league:'league',market:'Home win',odds:[1.005,1.19,2.75,125][i-1],book:'source',source,why:'test',kickoff:'2026-12-25T14:00:00Z'}))
 return Response.json({content:[{type:'text',text:JSON.stringify({picks}),citations:[{url:source}]}]})
 }
 assert.match(url,/pairform_four/)
 if(o.method==='POST')row=JSON.parse(o.body)
 return Response.json(row?[row]:[])
}
async function call(action,extra={}){
 const origin='https://mock.local'
 const r=await api.fetch(new Request(origin+'/api/four',{headers:{origin,authorization:action?'Basic '+btoa('pairform:'+key):'Bearer '+key,'content-type':'application/json'},method:action?'POST':'GET',body:action?JSON.stringify({rev:row?.rev||0,action,...extra}):undefined}))
 assert.equal(r.status,200)
}
await call('toggle');await call();await call()
assert.equal(calls,1)
const p=JSON.parse(row.payload).days['2026-12-25'].picks
assert.deepEqual(p.map(x=>x.odds),[1.005,1.19,2.75,125])
await call('score',{date:'2026-12-25',values:p.map(x=>({price:x.price+0.001,score:''}))})
assert.equal(JSON.parse(row.payload).days['2026-12-25'].picks[3].price,125.001)
p.forEach(a=>a.price=1.5)
assert.equal(tickets(p).flat().length,8)
p.forEach(a=>a.score='1-0')
const net=()=>tickets(p).map(g=>g.reduce((v,t)=>v+t.net,0))
assert.deepEqual(net(),[2,5,9.5,16.25])
p[3].score='0-1';assert.deepEqual(net(),[.5,.5,9.5,-4])
p[3].score='V';assert.deepEqual(net(),[1.5,3.5,9.5,9.5])
console.log('Claude Four tests passed')

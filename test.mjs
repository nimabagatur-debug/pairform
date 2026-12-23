import raw from './worker/index.js'
import assert from 'node:assert/strict'
const password=crypto.randomUUID()
const w={fetch(req,env){req.headers.set('authorization','Basic '+btoa('pairform:'+password));return raw.fetch(req,{...env,PAIRFORM_PASSWORD:password})}}
for(let url of ['/','/records/challenge','/forecast','/classic','/status']){
 let req=new Request('https://test'+url)
 assert.equal((await raw.fetch(req,{})).status,503)
 assert.equal((await raw.fetch(req,{PAIRFORM_PASSWORD:password})).status,401)
}
let html=await(await w.fetch(new Request('https://test/'),{})).text(),js=html.split('<script>')[1].split('</script>')[0];new Function(js);
let score=new Function(js.split('const $=')[0]+js.slice(js.indexOf('function grade'),js.indexOf('function render'))+';return tally') ()
let board=[['A','Home win',1.46],['B','Under 2.5',1.43]],r={board,teams:['A','B'],p:[{ids:[1,2]},{ids:[]},{ids:[2]}],s:[[2,1],[2,2]]}
assert.equal(score(r,0).net,-54);assert.equal(score(r,1).net,0);r.s[1]='void';assert.equal(score(r,0).net,46);assert.equal(score(r,2).n,0);r.s[1]=[0,1];assert.equal(score(r,0).net,89)
for(let i of [0,1]){
let req=()=>new Request('https://test/forecast',{method:'POST',headers:{origin:'https://test','content-type':'application/json'},body:JSON.stringify({board,notes:'',i})})
assert.ok((await(await w.fetch(req(),{})).json()).error)
global.fetch=async(url,opt)=>{let text='{"ids":[2],"reason":"test"}';return Response.json(i?{content:[{type:'text',text}]}:{output:[{type:'message',content:[{text}]}]})}
assert.deepEqual((await(await w.fetch(req(),{OPENAI_API_KEY:'mock',ANTHROPIC_API_KEY:'mock'})).json()).ids,[2])}
console.log('ok')
const nodes={},doc={getElementById:id=>nodes[id]??={}},store={getItem:()=>JSON.stringify({start:'2026-12-23',days:{}}),setItem(){}}
const app=new Function('document','localStorage',js.slice(0,js.indexOf("$('round').addEventListener"))+';function readLocal(k){return localStorage.getItem(k)}function queueSync(){};return {set(r){day=0;db.days[0]=r;render()},compare,accept,extra,revealed}')(doc,store)
let rnd={board,notes:'',s:[],p:[{model:'Manual',reason:'secret1',ids:[1]},null,null]}
app.set(rnd)
assert.ok(!nodes.round.innerHTML.includes('secret1'))
app.accept(1,{model:'AI',reason:'secret2',ids:[]})
assert.ok(!nodes.round.innerHTML.includes('secret2')&&!nodes.round.innerHTML.includes('secret1'))
assert.equal(app.revealed(rnd),false)
app.accept(2,{model:'AI',reason:'secret3',ids:[2]})
assert.ok(nodes.round.innerHTML.includes('secret2')&&nodes.round.innerHTML.includes('secret1'))
rnd.s=[[1,0],[1,2]];rnd.done=true;app.set(rnd)
assert.ok(nodes.standings.innerHTML.includes('$300.46')&&nodes.details.innerHTML.includes('$1.00'))
assert.ok(app.compare({net:50,n:1},{net:50,n:2})<0)
assert.equal(app.compare({net:50,n:1},{net:50,n:1}),0)
assert.ok(!js.includes('if(r.p)r.p.forEach'))
console.log('blind reveal, scoring, ranking OK')
const prices=new Function(js.slice(0,js.indexOf("const $="))+js.slice(js.indexOf('function grade'),js.indexOf('function render'))+';return {correct,tally,option}')()
let locked=JSON.stringify([rnd.board,rnd.p,rnd.s])
assert.ok(prices.correct(rnd,{1:'1,85',2:'1.23'}))
assert.deepEqual(prices.tally(rnd,0),{net:85,w:1,n:1})
assert.deepEqual(prices.tally(rnd,2),{net:-100,w:0,n:1})
assert.equal(JSON.stringify([rnd.board,rnd.p,rnd.s]),locked)
assert.ok(!prices.correct(rnd,{1:'0.80'}))
assert.equal(prices.tally(rnd,0).net,85)
app.set(rnd)
assert.ok(nodes.round.innerHTML.includes('Correct 1xBet odds')&&nodes.standings.innerHTML.includes('$300.85'))
assert.ok(prices.correct(rnd,{1:''}))
assert.equal(prices.tally(rnd,0).net,46)
console.log('Price corrections verified')
import {DatabaseSync} from 'node:sqlite'
import fs from 'node:fs'
let sql=new DatabaseSync(':memory:')
sql.exec(fs.readFileSync('drizzle/'+fs.readdirSync('drizzle').find(s=>s.endsWith('.sql')),'utf8'))
const env={DB:{prepare(q){return {bind(...a){let st=sql.prepare(q);return {first:()=>st.get(...a),run:()=>({meta:st.run(...a)})}}}}}}
const call=(scope,x)=>w.fetch(new Request('https://test/records/'+scope,x?{method:'POST',headers:{origin:'https://test','content-type':'application/json'},body:JSON.stringify(x)}:{}),env)
let payload=JSON.stringify({start:'2026-12-24',days:{0:rnd}})
assert.equal((await call('challenge',{rev:0,payload})).status,200)
assert.equal((await(await call('challenge')).json()).payload,payload)
assert.equal((await call('challenge',{rev:0,payload})).status,409)
assert.equal((await call('challenge',{rev:1,payload:'{"start":"2026-12-24","days":{}}'})).status,409)
assert.equal((await call('classic',{rev:0,payload:'{"1":[]}'})).status,200)
let classicPage=await(await w.fetch(new Request('https://test/classic'),{})).text()
new Function(classicPage.split('<script>')[1].split('</script>')[0])
console.log('SQLite reload, conflict, locking, classic OK')

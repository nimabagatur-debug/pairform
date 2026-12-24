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
assert.ok(nodes.standings.innerHTML.includes('$60.46')&&nodes.details.innerHTML.includes('$1.00'))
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
assert.ok(nodes.round.innerHTML.includes('Correct 1xBet odds')&&nodes.standings.innerHTML.includes('$60.85'))
assert.ok(prices.correct(rnd,{1:''}))
assert.equal(prices.tally(rnd,0).net,46)
console.log('Price corrections verified')
import {DatabaseSync} from 'node:sqlite'
import fs from 'node:fs'
let sql=new DatabaseSync(':memory:')
sql.exec(fs.readFileSync('schema.sql','utf8'))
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
Date.now=()=>Date.parse("2026-12-24T09:00:00Z")
const t=Date.now()+8*3600000, date=new Date(t-(new Date(t).getUTCHours()<21?86400000:0)).toISOString().slice(0,10)
const source='https://example.org/football',pick={match:'New vs Other',home:'New',away:'Other',league:'Cup',book:'Book',odds:1.6,market:'Home win',why:'Mock evidence',kickoff:new Date(Date.now()+1000).toISOString().slice(0,19)+'.999Z',source}
const ui=new Function('document','localStorage',js.slice(0,js.indexOf("$('round').addEventListener"))+';function readLocal(k){return localStorage.getItem(k)}function queueSync(){};return {set(r){day=0;db.days[0]=r;render()},register}')(doc,store)
const start={board:[['Private vs Hidden','Draw',1.5]],notes:'private comment',p:[{ids:[1],model:'Manual',reason:''},null,null],s:[]}
ui.set(start)
const saveRound=async rev=>call('challenge',{rev,payload:JSON.stringify({start:'2026-12-24',days:{0:rnd,1:start}})})
assert.equal((await saveRound(1)).status,200)
for(const i of [0,1]){
 const go=async()=>await(await w.fetch(new Request('https://test/forecast',{method:'POST',headers:{origin:'https://test','content-type':'application/json'},body:JSON.stringify({i,roundDate:date})}),{OPENAI_API_KEY:'mock',ANTHROPIC_API_KEY:'mock'})).json()
 let fixture={...pick,home:i?'Second':'New'}
 global.fetch=async(url,opt)=>{
 assert.ok(!opt.body.includes('Private vs Hidden')&&!opt.body.includes('private comment')&&!opt.body.includes('New vs Other'))
 let text=JSON.stringify({picks:[fixture],reason:'Mock test'})
 return Response.json(i?{content:[{type:'web_search_tool_result',content:[{url:source}]},{type:'text',text}]}:{output:[{type:'web_search_call',action:{sources:[{url:source}]}},{type:'message',content:[{text}]}]})}
 const v=await go();assert.equal(v.picks.length,1);ui.register(i+1,v)
 assert.equal((await saveRound(2+i)).status,200)
 assert.equal(nodes.round.innerHTML.includes('New vs Other'),!!i)
 fixture.source='https://unknown.example/';assert.ok((await go()).error)
 global.fetch=async()=>new Response('',{status:429});assert.match((await go()).error,/429/)
}
assert.equal(start.board.length,3)
console.log('Independent search, source rejection, provider errors, blind reveal and saving passed')
const before=await(await call('challenge')).json()
const reset={rev:before.rev,action:'fresh-official',start:new Date(Date.now()+28800000).toISOString().slice(0,10)}
assert.equal((await call('classic',reset)).status,400)
const fresh=await(await call('challenge',reset)).json()
assert.equal(fresh.rev,before.rev+1)
assert.deepEqual(JSON.parse(fresh.payload),{mode:'official',start:reset.start,days:{}})
assert.equal((await call('challenge',reset)).status,409)
assert.equal((await(await call('challenge')).json()).payload,fresh.payload)
assert.equal((await(await call('classic')).json()).payload,'{"1":[]}')
nodes.entries={children:[],append(e){this.children.push(e)}};doc.createElement=()=>({})
const phaseTest=new Function('document','localStorage',js.slice(0,js.indexOf("$('round').addEventListener"))+';function readLocal(){return null}return v=>{db=v;day=0;render();return duration()}')(doc,store)
for(const testDays of [3,5])assert.equal(phaseTest({testDays,start:reset.start,days:{}}),testDays)
assert.equal(phaseTest(JSON.parse(fresh.payload)),30)
assert.equal(nodes.standings.innerHTML.split('$60.00').length-1,3)
assert.equal(nodes.bar.value,0)
assert.equal(nodes.day.value,0)
console.log('3/5 day modes, reset, official 30-day standings, stale writes and Classic isolation passed')
const losingDay={done:true,board:[['A vs B','Home win',1.4],['C vs D','Away win',1.5]],p:Array.from({length:3},()=>({ids:[1,2],model:'test',reason:''})),teams:['A vs B','C vs D'],s:[[0,1],[2,0]],notes:''}
phaseTest({mode:'official',start:reset.start,days:Object.fromEntries(Array.from({length:30},(_,i)=>[i,losingDay]))})
assert.equal(nodes.standings.innerHTML.split('<b>$0.00</b>').length-1,3)
assert.equal(nodes.standings.innerHTML.split('ROI -100.0%').length-1,3)
console.log('60 losses per participant: zero balances verified')
const analysisTest=new Function('document','localStorage',js.slice(0,js.indexOf("$('round').addEventListener"))+';function readLocal(){return null}return v=>{db=v;return compute()}')(doc,store)
const trial=structuredClone(losingDay)
trial.s[1]='void';trial.p.forEach(p=>p.confidence=[80,90])
const player=analysisTest({start:reset.start,days:{0:trial}}).players[0]
assert.equal(player.n,1);assert.equal(player.lines['Match winner'].net,-100)
assert.equal(player.brier.toFixed(3),'0.640')
console.log('Market aggregation, void exclusion and probability scoring passed')
const timed={...structuredClone(rnd),done:false,revealAt:Date.parse('2026-12-24T20:15:00+08:00')}
Date.now=()=>timed.revealAt-1
app.set(timed)
assert.ok(!app.revealed(timed)&&!nodes.round.innerHTML.includes('secret1')&&!nodes.round.innerHTML.includes('Correct 1xBet odds'))
Date.now=()=>timed.revealAt
app.set(timed)
assert.ok(app.revealed(timed)&&nodes.round.innerHTML.includes('secret1'))
timed.p[2]=null
app.set(timed)
assert.ok(!app.revealed(timed)&&nodes.round.innerHTML.includes('Mark missed entry'))
console.log('20:15 UB reveal and missing-entry checks passed')

export function tickets(picks){
 const legs=picks.map(p=>{
 if(!p.score)return '?'
 if(p.score==='V')return 'V'
 const [h,a]=p.score.split('-').map(Number),m=p.market
 const win={'Home win':h>a,'Away win':a>h,Draw:h===a,'Home or draw':h>=a,'Away or draw':a>=h,'Both score':h*a>0,'Both score: No':h*a===0}[m]??(m.startsWith('Over')?h+a>+m.split(' ')[1]:h+a<+m.split(' ')[1])
 return win?'W':'L'
 })
 return [['1','2','3','4'],['12','34'],['123'],['1234']].map(group=>group.map(ids=>{
 const n=[...ids].map(x=>x-1),s=n.map(i=>legs[i]),stake=4/group.length
 const price=n.reduce((v,i)=>v*(legs[i]==='V'?1:picks[i].price),1)
 const status=s.includes('L')?'Lost':s.includes('?')?'Pending':s.every(x=>x==='V')?'Void':'Won'
 return {ids,stake,price,status,net:status==='Lost'?-stake:status==='Won'?Math.round(stake*(price-1)*100)/100:0}
 }))
}
function client(){
 const el=id=>document.getElementById(id),money=x=>'$'+x.toFixed(2),esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
 const ub=t=>new Date(Date.parse(t)+28800000).toISOString().slice(5,16).replace('T',' ')
 let data
 async function request(body){
 el('status').textContent=body?.action==='run'?'Claude is searching • allow 2 minutes…':'Syncing…'
 el('app').inert=true
 try{
 const r=await fetch('/api/four?state=1',body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...body,rev:data.rev})}:{})
 const x=await r.json()
 if(!r.ok)throw Error(x.error||'Reload to continue')
 if(body)return await request()
 data=x;render();el('status').textContent='Cloud saved · Ulaanbaatar time'
 }catch(e){el('status').textContent=e.message;window.scrollTo(0,0)}
 finally{el('app').inert=false}
 }
 function render(){
 const {state:s,day,today,ready}=data,days=Object.keys(s.days).sort().reverse(),names=['Singles','Doubles','Treble','Fourfold']
 const totals=names.map(()=>({net:0,stake:0,w:0,l:0}))
 let cost=0
 for(const date of days){
 const d=s.days[date];cost+=d.cost||0
 if(d.picks)tickets(d.picks).forEach((g,i)=>g.forEach(t=>{
 const a=totals[i];a.net+=t.net
 if(t.status==='Won'||t.status==='Lost'){a.stake+=t.stake;a[t.status==='Won'?'w':'l']++}
 }))
 }
 const current=s.days[today],can=day>=0&&day<=30&&!current?.picks&&Date.now()<Date.parse(today+'T21:00:00+08:00')&&!(s.start>today)
 el('app').innerHTML='<section><small>30 DAYS &nbsp; / &nbsp; PAPER FOOTBALL</small><h1>Claude Four</h1>'+(!s.start?'Ready to start':day>30?'Season complete':day<1?'Starts '+s.start:'Day '+day+' of 30 · '+today)+'<p>Open odds · Four fixtures · Eight tickets · $4 virtual per strategy each day</p><button id="toggle">'+(s.auto?'Pause daily search':'Enable daily search')+'</button> '+(can?'<button id="run">Search now</button>':'')+'<p>Daily search at 20:00 UB (may run by 20:59). Paid Claude API. Estimated usage '+money(cost)+'.</p>'+(ready?'':'Configure Claude key and CRON_SECRET for scheduling.')+'</section><div class="grid">'+totals.map((a,i)=>'<article>'+names[i]+'<h2>'+money(120+a.net)+'</h2>'+a.w+' W · '+a.l+' L<br>ROI '+(a.stake?(100*a.net/a.stake).toFixed(1)+'%':'—')+'</article>').join('')+'</div><p>Settled returns only · $120 each at start · 21:00 to 20:59 next day</p><select id="day">'+days.map(d=>'<option>'+d+'</option>').join('')+'</select><div id="detail"></div>'
 el('toggle').onclick=()=>{if(confirm(s.auto?'Pause daily calls? The calendar continues.':'Enable paid daily Claude searches for this 30-day season?'))request({action:'toggle'})}
 if(can)el('run').onclick=()=>{if(confirm('Run one paid Claude search now? This starts the season if needed.'))request({action:'run'})}
 el('day').onchange=show
 function show(){
 const date=el('day').value,d=s.days[date]
 if(!d?.picks){el('detail').textContent=d?.error||'No rounds yet. Enable daily search or start a search now.';return}
 el('detail').innerHTML='<h2>Locked selections</h2>Verify prices before kickoff. Enter 90-minute scores including stoppage, V for void or blank for pending.'+d.picks.map((p,i)=>'<article><small>'+ub(p.kickoff)+' · '+esc(p.league)+'</small><h3>'+(i+1)+'. '+esc(p.match)+'</h3><b>'+esc(p.market)+'</b> · <a target="_blank" rel="noopener noreferrer" href="'+esc(p.source)+'">'+esc(p.book)+' '+p.odds+'</a><p>'+esc(p.why)+'</p>Price <input id="p'+i+'" type="number" step="any" value="'+p.price+'" '+(Date.now()>=Date.parse(p.kickoff)?'disabled':'')+'> Score <input placeholder="2-1" id="s'+i+'" value="'+esc(p.score)+'"></article>').join('')+'<button id="save">Save prices & scores</button><h2>Virtual tickets</h2><table><tr><th>Format</th><th>Picks</th><th>Stake</th><th>Odds</th><th>Result</th></tr>'+tickets(d.picks).map((g,i)=>g.map(t=>'<tr><td>'+names[i]+'</td><td>'+[...t.ids].join('+')+'</td><td>$'+t.stake+'</td><td>'+t.price.toFixed(3)+'</td><td>'+t.status+' '+(t.status==='Pending'?'':money(t.net))+'</td></tr>').join('')).join('')+'</table>'
 el('save').onclick=()=>request({action:'score',date,values:d.picks.map((_,i)=>({price:+el('p'+i).value,score:el('s'+i).value.trim().toUpperCase()}))})
 }
 show()
 }
 request()
}
export const page=`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Pairform · Claude Four</title><style>
body{background:#f2f5ef;color:#123d34;font:15px/1.5 system-ui;margin:24px auto;padding:0 14px;max-width:880px}nav{display:flex;justify-content:space-between}section,article,table{background:white;padding:18px;border-radius:16px;margin:12px 0}section{background:linear-gradient(118deg,#09332f,#155846);color:white;padding:26px}section small{color:#d7fc81;letter-spacing:2px}h1{font-size:36px;margin:6px 0}h2,h3{margin:6px 0}button,select,input{font:inherit;padding:10px;border:1px solid #cedbd3;border-radius:9px}button{cursor:pointer;background:#dafa89;color:#15352c;font-weight:bold;margin:4px 0}input{width:65px}a{color:#126957}.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}.grid article{margin:0}table{width:100%;text-align:left;padding:8px}td{border-top:1px solid #ddd;padding:9px 1px}@media(max-width:600px){.grid{grid-template-columns:1fr 1fr}table{font-size:12px}nav{display:block}}
</style><nav><a href="/">← Pairform</a><span id="status" role="status"></span></nav><main id="app"></main><script>${tickets.toString()};(${client.toString()})();</script>`

let view='trend',focusDay=null,group='All markets',costDay=null
const groups=['Match winner','Double chance','Both teams score','Over goals','Under goals']
function category(m){const k=markets.indexOf(m);return groups[k<3?0:k<5?1:k<7?2:m.startsWith('Over')?3:4]}
const percent=x=>(100*x).toFixed(1)+'%',usd=x=>'$'+Number(x).toFixed(4)
function confidence(p,id){
 const pos=p.ids.indexOf(id),v=p.confidence?.[pos]??p.picks?.[pos]?.confidence
 return typeof v==='number'&&v>=0&&v<=100?v:null
}
function compute(){
 const empty=()=>({n:0,w:0,net:0,odds:0})
 const players=names.map((name,j)=>({name,j,...empty(),dd:0,peak:0,run:0,longest:0,brier:0,rated:0,lines:{}}))
 const snap=()=>players.map(x=>({net:x.net,n:x.n,rank:1+players.filter(y=>compare(y,x)<0).length}))
 const points=[{day:0,s:snap()}]
 for(let i=0;i<duration();i++){
 const r=db.days[i];if(!r?.done)continue
 for(const x of players){
 const p=r.p[x.j]
 for(const id of [...p.ids].sort((a,b)=>a-b)){
 const [t,m,o]=option(r,id),score=r.s[r.teams.indexOf(t)]
 if(score==='void')continue
 const won=+grade(m,score),c=confidence(p,id)
 for(const a of [x,x.lines[category(m)]??=empty(),x.lines['#'+m]??=empty()]){
 a.n++;a.w+=won;a.net+=won?Math.round(o*100)-100:-100;a.odds+=o
 }
 x.run=won?x.run+1:0;x.longest=Math.max(x.longest,x.run)
 if(c!==null){x.rated++;x.brier+=(won-c/100)**2}
 }
 x.peak=Math.max(x.peak,x.net);x.dd=Math.max(x.dd,x.peak-x.net)
 }
 points.push({day:i+1,s:snap()})
 }
 return {players,points}
}
function awards(players,final){
 const min=duration()===30?10:1
 const cards=[
 ['Champion','Final balance',x=>x.net,x=>money(6000+x.net),x=>players.some(y=>y.n),compare],
 ['Best predictor','Accuracy',x=>x.w/x.n,x=>percent(x.w/x.n)],
 ['Most efficient','Return on stakes',x=>x.net/x.n,x=>percent(x.net/(100*x.n))],
 ['Most consistent','Smallest drawdown',x=>-x.dd,x=>money(x.dd)],
 ['Best analyst','Lowest Brier score',x=>-x.brier/x.rated,x=>(x.brier/x.rated).toFixed(3),x=>x.rated>=min&&x.rated===x.n],
 ['Longest streak','Consecutive wins',x=>x.longest,x=>x.longest+' wins',x=>x.n>=min&&x.longest>0]]
 return '<h2>'+(final?'Final awards':'Current leaders')+'</h2><div class="trophies">'+cards.map(([title,label,metric,format,eligible=x=>x.n>=min,sort=(a,b)=>metric(b)-metric(a)])=>{
 const pool=players.filter(eligible).sort(sort),top=pool[0],winners=pool.filter(x=>Math.abs(sort(x,top))<1e-10)
 return '<div><small>'+title+'</small><h3>'+(top?winners.map(x=>x.name).join(' · '):'—')+'</h3>'+label+(top?' · '+format(top):'')+'</div>'
 }).join('')+'</div><small>Secondary awards require '+min+' settled pick'+(min>1?'s':'')+'. Ties share an award. Best analyst requires a confidence value for every settled pick. Brier score averages squared probability errors (0 is best). Streaks use match-list order.</small>'
}
function trend(points){
 const end=points.length-1
 let k=focusDay===null?end:Math.min(end,focusDay)
 const values=points.flatMap(p=>p.s.map(x=>x.net)),lo=Math.min(-100,...values),hi=Math.max(100,...values)
 const X=t=>85+555*t/Math.max(1,end),Y=v=>20+169*(hi-v)/(hi-lo)
 let svg='<svg viewBox="0 0 658 229" width="100%" role="img" aria-label="Virtual balances in dollars by completed day">'
 for(const v of [hi,0,lo])svg+='<path d="M80 '+Y(v)+'H642" stroke="#cddfd7"/><text x="0" y="'+(Y(v)+6)+'" fill="#56736a" font-size="17">'+money(6000+v)+'</text>'
 svg+='<path d="M'+X(k)+' 12V194" stroke="#879d94" stroke-dasharray="5 5"/>'
 playersLoop:for(let j=0;j<3;j++){
 svg+='<polyline points="'+points.map((p,t)=>X(t)+','+Y(p.s[j].net)).join(' ')+'" stroke-width="4" stroke="'+colors[j]+'" stroke-dasharray="'+['none','12 5','4 6'][j]+'" fill="none"/><circle cx="'+X(k)+'" cy="'+Y(points[k].s[j].net)+'" r="6" fill="'+colors[j]+'"/>'
 }
 svg+='<text x="80" y="218" font-size="16">Start</text>'+(end?'<text x="640" text-anchor="end" y="218" font-size="16">Day '+points[end].day+'</text>':'')+'</svg>'
 const selected=points[k]
 return '<h2>Balance history</h2>'+svg+'<input aria-label="Inspect settled day" type="range" min="0" max="'+end+'" value="'+k+'" '+(!end?'disabled':'')+' onchange="focusDay=+this.value;dashboard()"><small>'+(k?'Day '+selected.day+' · '+date(selected.day-1)+' · Rank change since previous settlement':'Opening balances · settle a day to compare')+'</small><div class="track">'+selected.s.map((x,j)=>{
 const delta=k?points[k-1].s[j].rank-x.rank:0
 return '<div style="border-color:'+colors[j]+'">'+names[j]+'<br><strong>'+money(6000+x.net)+'</strong><br>#'+x.rank+(delta>0?' ↑ '+delta:delta<0?' ↓ '+(-delta):' · —')+'</div>'}).join('')+'</div><h3>Results calendar</h3><small>Tap a day to open it. Each strip shows You / ChatGPT / Claude. Green + profit, red − loss, grey = even, · no stake.</small><div class="calendar">'+Array.from({length:duration()},(_,i)=>{
 const r=db.days[i]
 return '<button onclick="move('+(i-day)+');document.querySelector(\'nav\').scrollIntoView()" '+(day===i?'style="outline:2px solid #17634c"':'')+'>D'+(i+1)+'<div>'+(r?.done?names.map((_,j)=>{const a=tally(r,j);return '<span style="background:'+(a.net>0?'#bfefd4':a.net<0?'#ffcec7':'#ecf0ee')+'">'+(!a.n?'·':a.net>0?'+':a.net<0?'−':'=')+'</span>'}).join(''):r?.p?'…':'·')+'</div></button>'
 }).join('')+'</div>'
}
function breakdown(players){
 const fields=['All markets',...groups,...markets]
 return '<div class="row"><h2>Market performance</h2><select aria-label="Market filter" onchange="group=this.value;dashboard()">'+fields.map(g=>'<option '+(group===g?'selected':'')+'>'+g+'</option>').join('')+'</select></div><table><tr><th>Player</th><th>W / N</th><th>Hit rate</th><th>Net</th><th>ROI</th></tr>'+players.map(x=>{
 let a=group==='All markets'?x:x.lines[groups.includes(group)?group:'#'+group]
 return '<tr><td>'+x.name+'</td>'+(a?.n?'<td>'+a.w+' / '+a.n+'</td><td>'+percent(a.w/a.n)+'</td><td>'+money(a.net)+'</td><td>'+percent(a.net/(100*a.n))+'</td>':'<td colspan="4">No settled picks</td>')+'</tr>'}).join('')+'</table><h3>Net by market</h3><table><tr><th>Market</th>'+names.map(n=>'<th>'+n+'</th>').join('')+'</tr>'+groups.map(g=>'<tr><td>'+g+'</td>'+players.map(x=>'<td>'+(x.lines[g]?money(x.lines[g].net):'—')+'</td>').join('')+'</tr>').join('')+'</table><small>W / N = wins / settled picks. Voids and passes excluded. Each single uses a $1 virtual stake.</small>'
}
function costs(){
 let idx=Math.min(costDay??day,duration()-1)
 const daily=db.expenses||{},all=Object.values(daily)
 const totals=[0,1].map(j=>{
 const bills=all.map(x=>x.actual?.[j]).filter(Number.isFinite),calls=all.flatMap(x=>x.calls||[]).filter(x=>x.i===j)
 const sum=k=>calls.reduce((s,x)=>s+(Number(x[k])||0),0)
 return {billed:bills.reduce((s,x)=>s+x,0),n:bills.length,estimate:sum('estimate'),requests:calls.length,searches:sum('searches'),tokens:sum('input')+sum('output')}
 })
 const row=(title,fn)=>'<tr><td>'+title+'</td>'+totals.map(t=>'<td>'+fn(t)+'</td>').join('')+'</tr>'
 return '<h2>AI expenses · USD</h2><small>Actual charges are entered from billing statements. Virtual balances are unaffected.</small><table><tr><th>Current phase</th><th>OpenAI</th><th>Claude</th></tr>'+row('Recorded charges',t=>t.n?usd(t.billed):'—')+row('Days entered',t=>t.n)+row('Estimated cost',t=>t.requests?usd(t.estimate):'—')+row('Logged replies',t=>t.requests)+row('Tokens',t=>t.tokens)+row('Web searches',t=>t.searches)+'</table><h3>Recorded total · '+(totals.some(t=>t.n)?usd(totals[0].billed+totals[1].billed):'—')+'</h3><small>Enter daily Pairform charges from <a href="https://platform.openai.com/usage" target="_blank" rel="noopener">OpenAI</a> and <a href="https://console.anthropic.com/settings/usage" target="_blank" rel="noopener">Claude</a>. Leave unknown amounts blank. Include any billed retries. Use the same day boundary for both.</small><p><select aria-label="Expense day" onchange="costDay=+this.value;dashboard()">'+Array.from({length:duration()},(_,i)=>'<option value="'+i+'" '+(idx===i?'selected':'')+'>Day '+(i+1)+' · '+date(i)+'</option>').join('')+'</select></p><div class="row">'+['OpenAI','Claude'].map((n,j)=>'<label style="flex:1">'+n+' · USD<input type="number" step="any" min="0" id="charge'+j+'" placeholder="Unknown" value="'+esc(daily[idx]?.actual?.[j]??'')+'"></label>').join('')+'</div><p><button class="go" onclick="bill('+idx+')" '+(busy?'disabled':'')+'>Save charges</button> <button onclick="exportCosts()">Expense CSV</button></p><small>Estimates use reported tokens and searches, including replies that fail pick validation. Timeouts, earlier versions, provider discounts and unreported usage can cause differences. Estimates are never added to billed amounts.</small>'
}
function bill(i){
 let actual=[0,1].map(j=>{let e=$('charge'+j);return e.validity.badInput?NaN:e.value===''?null:e.valueAsNumber})
 if(actual.some(x=>x!==null&&(!Number.isFinite(x)||x<0)))return msg('Enter nonnegative amounts or leave blank.')
 db.expenses??={};db.expenses[i]??={};db.expenses[i].actual=actual;save();dashboard();msg('Charges recorded. Check the cloud save indicator.')
}
function exportCosts(){
 const rows=['Day,Date,Provider,Recorded USD,Estimated USD,Logged replies,Tokens,Searches']
 for(const [i,x] of Object.entries(db.expenses||{}))for(const j of [0,1]){
 const calls=(x.calls||[]).filter(c=>c.i===j)
 rows.push([+i+1,date(+i),names[j+1],x.actual?.[j]??'',calls.reduce((s,c)=>s+c.estimate,0).toFixed(6),calls.length,calls.reduce((s,c)=>s+c.input+c.output,0),calls.reduce((s,c)=>s+c.searches,0)].join(','))
 }
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([rows.join('\n')],{type:'text/csv'}));a.download='Expenses-'+db.start+'.csv';a.click()
}
function clock(){
 let now=Date.now(),end=Date.parse(date(day)+'T20:15:00+08:00'),remain=Math.max(0,Math.ceil((end-now)/1000))
 $('timer').textContent='Day '+(day+1)+' · '+(remain?Math.floor(remain/3600)+'h '+Math.floor(remain/60)%60+'m '+remain%60+'s to 20:15 reveal':'20:15 reveal time reached')
}
function dashboard(){
 let {players,points}=compute()
 $('dash').innerHTML='<div class="tabs">'+['trend','awards','markets','expenses'].map((t,i)=>'<button class="'+(view===t?'go':'')+'" onclick="view=\''+t+'\';dashboard()">'+['Trend','Awards','Markets','Costs'][i]+'</button>').join('')+'</div>'+(view==='trend'?trend(points):view==='awards'?awards(players,points.length-1===duration()):view==='markets'?breakdown(players):costs())
 clock()
}

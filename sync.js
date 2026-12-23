let version=0,ready=false,writing=false,stale=false,timer,last='',pending='',dirty=false
const arenaMode=key==='pairform-challenge1',endpoint='/records/'+(arenaMode?'challenge':'classic')
const indicator=document.getElementById('sync')
function report(s){indicator.textContent=s}
function readLocal(k){try{return localStorage.getItem(k)}catch{return null}}
function keep(k,v){try{localStorage.setItem(k,v)}catch{}}
function backup(){if(arenaMode&&Object.values(db.days).some(x=>x.p&&!revealed(x)))return msg('Complete blind entries before downloading a full backup.');let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([pending||JSON.stringify(arenaMode?db:data)],{type:'application/json'}));a.download=key+'-backup.json';a.click()}
function queueSync(value){
 if(!ready){keep(key,JSON.stringify(value));keep(key+'-unsent',JSON.stringify(value));return}
 pending=JSON.stringify(value)
 keep(key,pending)
 if(pending===last&&!writing)return
 dirty=true;keep(key+'-unsent',pending)
 if(stale)return
 report('Saving…');clearTimeout(timer);timer=setTimeout(flush,350)
}
async function flush(){
 if(!ready||writing||stale||!dirty)return
 writing=true
 let payload=pending
 try{
 let r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({rev:version,payload}),keepalive:payload.length<15000})
 if(r.status===409){stale=true;report('Newer or locked cloud entry. Download your draft, then reload.');return}
 if(!r.ok)throw Error()
 version=(await r.json()).rev;last=payload
 if(pending===last){dirty=false;keep(key+'-unsent','');keep(key+'-version',String(version));report('Cloud saved · v'+version)}
 }catch{report('Unsynced · retrying in 10s');clearTimeout(timer);timer=setTimeout(flush,10000);return}
 finally{writing=false}
 if(dirty)flush()
}
window.addEventListener('pagehide',()=>{if(dirty)flush()})
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}})
async function loadCloud(draw){
 document.querySelector('main').inert=true
 try{
 const r=await fetch(endpoint,{cache:'no-store'});if(!r.ok)throw Error()
 const remote=await r.json(),local=readLocal(key),unsent=readLocal(key+'-unsent')
 version=remote.rev;last=remote.payload||''
 let source=last,restore=false
 if(local&&!readLocal(key+'-backup'))keep(key+'-backup',local)
 if(last&&local&&local!==last&&(!readLocal(key+'-version')||unsent)){
 keep(key+'-conflict',unsent||local)
 document.getElementById('conflict').hidden=false
 }
 if(unsent&&Number(readLocal(key+'-version')||0)===version){source=unsent;restore=true}
 if(source){
 let obj=JSON.parse(source)
 if(arenaMode){db=obj;day=Math.max(0,Math.min(29,Math.floor((Date.now()+28800000-Date.parse(db.start))/86400000)))}else data=obj
 keep(key,source)
 }
 keep(key+'-version',String(version))
 if(!restore)keep(key+'-unsent','')
 report('Cloud connected · v'+version)
 draw();ready=true
 if((!version&&local)||restore)queueSync(arenaMode?db:data);else offerImport()
 }catch{report('Cloud unavailable · local view only. Reload to reconnect.');draw();document.getElementById('offline').hidden=false;return}
 finally{document.querySelector('main').inert=false}
}
function conflictCopy(){let orig=pending;pending=readLocal(key+'-conflict');backup();pending=orig}

function offerImport(){
 if(!ready||version||dirty||writing)return
 const button=document.createElement('button')
 button.textContent='Import backup'
 indicator.after(button)
 const input=document.createElement('input')
 input.type='file';input.accept='.json'
 button.onclick=()=>input.click()
 input.onchange=async()=>{
 try{
 if(!input.files[0])return
 const obj=JSON.parse(await input.files[0].text()),days=arenaMode?obj.days:obj
 if(!days||typeof days!=='object'||Array.isArray(days)||Object.keys(days).some(k=>!/^([0-9]|[12][0-9])$/.test(k))|| (arenaMode?(!Number.isFinite(Date.parse(obj.start))||Object.values(days).some(x=>!Array.isArray(x.board))):Object.values(days).some(x=>!Array.isArray(x))))throw Error()
 if(version||dirty||writing)return report('Tracker already in use. Reload to check cloud records.')
 if(!confirm('Import this trusted backup into the empty tracker?'))return
 const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({rev:0,payload:JSON.stringify(obj)})})
 if(!r.ok)return report('Import refused. Check cloud records and file size.')
 location.reload()
 }catch{report('Check the file and tracker type. Import requires a Pairform JSON backup.')}
 }
}

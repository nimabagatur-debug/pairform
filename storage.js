async function storage(req,env,path){
 const scope=path.split('/').pop(),reply=(value,status=200)=>Response.json(value,{status,headers:{'cache-control':'no-store'}})
 if(!['challenge','classic'].includes(scope))return reply({},404)
 const db=env.DB
 const read=()=>db.prepare('SELECT rev,payload,saved FROM snapshots WHERE scope=? ORDER BY rev DESC LIMIT 1').bind(scope).first()
 try{
 if(req.method==='GET')return reply(await read()||{rev:0})
 if(req.method!=='POST'||req.headers.get('origin')!==new URL(req.url).origin||req.headers.get('content-type')!=='application/json')return reply({},403)
 const {rev,payload}=await req.json()
 if(typeof payload!=='string'||payload.length>400000||!Number.isSafeInteger(rev))return reply({},400)
 const value=JSON.parse(payload),prior=await read()
 if(rev!==(prior?.rev||0))return reply({conflict:true},409)
 const challenge=scope==='challenge',days=challenge?value.days:value
 if(!days||typeof days!=='object'||Object.keys(days).some(k=>!/^([0-9]|[12][0-9])$/.test(k)))return reply({},400)
 if(challenge){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(value.start)||!Number.isFinite(Date.parse(value.start)))return reply({},400)
 if(prior){
 const old=JSON.parse(prior.payload)
 for(let [k,r] of Object.entries(old.days))if(r.p){
 const next=days[k],same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
 if(!next?.p||old.start!==value.start||!same(r.board,next.board)||r.notes!==next.notes||r.p.some((p,j)=>p&&!same(p,next.p[j])))return reply({locked:true},409)
 }
 }
 }
 const result=await db.prepare('INSERT OR IGNORE INTO snapshots(scope,rev,payload,saved) VALUES(?,?,?,?)').bind(scope,rev+1,payload,Date.now()).run()
 return result.meta.changes===1?reply({rev:rev+1}):reply({conflict:true},409)
 }catch{return reply({error:'Storage unavailable'},503)}
}

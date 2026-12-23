import core from './worker/index.js'
function db(e){
 return {prepare(sql){return {bind(...params){
 async function query(write){
 const [scope,rev,payload,saved]=params
 if(e.SUPABASE_URL){
 const base=new URL(e.SUPABASE_URL)
 if(base.protocol!=='https:'||!base.hostname.endsWith('.supabase.co')||!e.SUPABASE_SECRET_KEY)throw Error('Supabase configuration')
 const headers={apikey:e.SUPABASE_SECRET_KEY,'Content-Type':'application/json'}
 const url=base.origin+'/rest/v1/pairform_snapshots'
 let response=await fetch(url+(write?'':'?scope=eq.'+scope+'&select=rev,payload,saved&order=rev.desc&limit=1'),{method:write?'POST':'GET',headers,redirect:'error',cache:'no-store',body:write?JSON.stringify({scope,rev,payload,saved}):undefined})
 if(write&&response.status===409)return {meta:{changes:0}}
 if(!response.ok)throw Error('Supabase request')
 return write?{meta:{changes:1}}:(await response.json())[0]
 }
 if(!e.CF_ACCOUNT_ID||!e.CF_DATABASE_ID||!e.CF_D1_TOKEN)throw Error('Missing database configuration')
 const url='https://api.cloudflare.com/client/v4/accounts/'+encodeURIComponent(e.CF_ACCOUNT_ID)+'/d1/database/'+encodeURIComponent(e.CF_DATABASE_ID)+'/query'
 const r=await fetch(url,{method:'POST',headers:{Authorization:'Bearer '+e.CF_D1_TOKEN,'Content-Type':'application/json'},body:JSON.stringify({sql,params}),redirect:'error'})
 if(!r.ok)throw Error('D1 request')
 const result=await r.json()
 if(!result.success||!result.result[0]?.success)throw Error('D1 query')
 return write?result.result[0]:result.result[0].results[0]
 }
 return {first:()=>query(false),run:()=>query(true)}
 }}}}
}
export function endpoint(path){
 return {async fetch(req){
 const url=new URL(req.url)
 url.pathname=path
 const request=new Request(url,{method:req.method,headers:req.headers,body:req.method==='POST'?await req.arrayBuffer():undefined})
 return core.fetch(request,{...process.env,DB:db(process.env)})
 }}
}

import core from './worker/index.js'
export function db(e,diagnostic){
 const fail=code=>{diagnostic.code=code;throw Error('Storage unavailable')}
 const clean=v=>(v||'').trim().replace(/^"(.*)"$/,'$1').replace(/^'(.*)'$/,'$1').trim()
 e={...e,SUPABASE_URL:clean(e.SUPABASE_URL),SUPABASE_SECRET_KEY:clean(e.SUPABASE_SECRET_KEY)}

 return {prepare(sql){return {bind(...params){
 async function query(write){
 const [scope,rev,payload,saved]=params
 if(e.SUPABASE_URL){
 if(!e.SUPABASE_SECRET_KEY)fail('MISSING_SUPABASE_SECRET_KEY')
 let base
 try{base=new URL(e.SUPABASE_URL)}catch{fail('INVALID_SUPABASE_URL')}
 if(base.protocol!=='https:'||!base.hostname.endsWith('.supabase.co')||!e.SUPABASE_SECRET_KEY)fail('INVALID_SUPABASE_URL')
 const headers={apikey:e.SUPABASE_SECRET_KEY,'Content-Type':'application/json'}
 if(e.SUPABASE_SECRET_KEY.startsWith('sb_publishable_'))fail('PUBLISHABLE_KEY_INSTEAD_OF_SECRET')
 if(e.SUPABASE_SECRET_KEY.startsWith('eyJ'))headers.Authorization='Bearer '+e.SUPABASE_SECRET_KEY
 diagnostic.code='SUPABASE_UNREACHABLE'
 const url=base.origin+'/rest/v1/'+(scope==='four'?'pairform_four':'pairform_snapshots')
 let response=await fetch(url+(write?'':'?scope=eq.'+scope+'&select=rev,payload,saved&order=rev.desc&limit=1'),{method:write?'POST':'GET',headers,redirect:'error',cache:'no-store',body:write?JSON.stringify({scope,rev,payload,saved}):undefined})
 if(write&&response.status===409)return {meta:{changes:0}}
 if(!response.ok){
 const error=await response.json().catch(()=>({}))
 const code=['42501','PGRST205','PGRST106','PGRST301','42P01','42703','PGRST204'].includes(error?.code)?'_'+error.code:''
 fail('SUPABASE_HTTP_'+response.status+code)
 }
 diagnostic.code='INVALID_DATABASE_RESPONSE'
 return write?{meta:{changes:1}}:(await response.json())[0]
 }
 if(!e.CF_ACCOUNT_ID||!e.CF_DATABASE_ID||!e.CF_D1_TOKEN)fail('MISSING_SUPABASE_URL_OR_D1_CONFIG')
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
 const diagnostic={}
 const response=await core.fetch(request,{...process.env,DB:db(process.env,diagnostic)})
 if(path.startsWith('/records/')&&response.status===503&&diagnostic.code)
 return Response.json({error:'Storage unavailable',code:diagnostic.code},{status:503,headers:{'cache-control':'no-store'}})
 return response
 }}
}

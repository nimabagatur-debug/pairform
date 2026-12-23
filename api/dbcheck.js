import {endpoint} from '../adapter.js'
export default {async fetch(req){
 const auth=await endpoint('/status').fetch(req)
 if(!auth.ok)return auth
 const e=process.env, out=(code,extra={})=>Response.json({check:'pairform-1',code,...extra},{headers:{'Cache-Control':'private, no-store'}})
 if(!e.SUPABASE_URL)return out('MISSING_SUPABASE_URL')
 if(!e.SUPABASE_SECRET_KEY)return out('MISSING_SUPABASE_SECRET_KEY')
 const url=e.SUPABASE_URL,key=e.SUPABASE_SECRET_KEY
 if(!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(url)||url.trim()!==url)return out('CHECK_PROJECT_URL')
 if(/[\s"']/.test(key))return out('REMOVE_KEY_SPACES_OR_QUOTES')
 if(key.startsWith('sb_publishable_'))return out('PUBLISHABLE_KEY_USED')
 if(!key.startsWith('sb_secret_'))return out('USE_SB_SECRET_KEY')
 try{
 const r=await fetch(new URL('/rest/v1/pairform_snapshots?select=rev,payload,saved&scope=eq.challenge&order=rev.desc&limit=0',url),{headers:{apikey:key},redirect:'error',cache:'no-store',signal:AbortSignal.timeout(8000)})
 if(!r.ok){
 const err=await r.json().catch(()=>null)
 return out('SUPABASE_HTTP_'+r.status,{dbCode:/^(PGRST\d{3}|[0-9A-Z]{5})$/.test(err?.code)?err.code:null})
 }
 if(!Array.isArray(await r.json()))return out('UNEXPECTED_RESPONSE')
 const app=await endpoint('/records/challenge').fetch(req)
 return out(app.ok?'READ_OK':'SUPABASE_OK_APP_READ_FAILED')
 }catch(err){return out(err.name==='TimeoutError'?'TIMEOUT':err.cause?.code==='ENOTFOUND'?'PROJECT_HOST_NOT_FOUND':'NETWORK_OR_RESPONSE_ERROR')}
}}

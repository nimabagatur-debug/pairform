import assert from 'node:assert/strict'
import fs from 'node:fs'
const cfg=JSON.parse(fs.readFileSync('vercel.json'))
assert.ok(fs.existsSync('public/build.txt'))
const endpoints={}
for(const {source,destination} of cfg.rewrites) endpoints[source]=(await import('.'+destination+'.js')).default
const e=process.env;e.PAIRFORM_PASSWORD=crypto.randomUUID();e.SUPABASE_URL='https://example.supabase.co';e.SUPABASE_SECRET_KEY='dummy'
let rows=[]
global.fetch=async(url,o)=>{assert.equal(o.headers.apikey,'dummy');if(o.method==='POST')rows.unshift(JSON.parse(o.body));return Response.json(rows)}
const call=(path,data)=>endpoints[path].fetch(new Request('https://test/api/example',{method:data?'POST':'GET',headers:{authorization:'Basic '+btoa('pairform:'+e.PAIRFORM_PASSWORD),origin:'https://test','content-type':'application/json'},body:data?JSON.stringify(data):undefined}))
for(const path of ['/','/classic','/status','/records/challenge','/records/classic'])assert.equal((await call(path)).status,200)
const payload=JSON.stringify({start:'2026-12-24',days:{}})
assert.equal((await call('/records/challenge',{rev:0,payload})).status,200)
assert.equal((await (await call('/records/challenge')).json()).payload,payload)
assert.equal((await call('/records/challenge',{rev:0,payload})).status,409)
delete e.SUPABASE_URL;e.CF_ACCOUNT_ID='test';e.CF_DATABASE_ID='test';e.CF_D1_TOKEN='dummy'
global.fetch=async(url,o)=>{assert.ok(url.endsWith('/query'));return Response.json({success:true,result:[{success:true,results:rows,meta:{changes:1}}]})}
assert.equal((await (await call('/records/challenge')).json()).payload,payload)
assert.equal((await call('/records/challenge',{rev:1,payload})).status,200)
console.log('Vercel route tests and simulated Supabase and D1 requests passed')
delete e.CF_D1_TOKEN
for(const [url,key,code] of [['','','MISSING_SUPABASE_URL_OR_D1_CONFIG'],['https://test.supabase.co','','MISSING_SUPABASE_SECRET_KEY'],['bad','dummy','INVALID_SUPABASE_URL'],['https://test.supabase.co','dummy','SUPABASE_HTTP_404_PGRST205']]){
e.SUPABASE_URL=url;e.SUPABASE_SECRET_KEY=key
global.fetch=async()=>Response.json({code:'PGRST205',message:'sensitive'},{status:404})
assert.deepEqual(await(await call('/records/challenge')).json(),{error:'Storage unavailable',code})
}

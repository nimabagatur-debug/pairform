import {db,endpoint} from '../adapter.js'
import {findFour} from '../four-search.js'
import {page} from '../four-page.js'
const headers={'Cache-Control':'private,no-store'}
const reply=(value,status=200)=>Response.json(value,{status,headers})
export default {async fetch(req){
 const e=process.env,url=new URL(req.url),secret=e.CRON_SECRET
 const cron=req.method==='GET'&&secret?.length>=16&&req.headers.get('authorization')==='Bearer '+secret
 if(!cron){
 const auth=await endpoint('/status').fetch(new Request(url,{headers:req.headers}))
 if(!auth.ok)return auth
 if(req.method==='GET'&&!url.search)return new Response(page,{headers:{...headers,'Content-Type':'text/html;charset=utf-8'}})
 if(req.method!=='GET'&&(req.method!=='POST'||req.headers.get('origin')!==url.origin||req.headers.get('content-type')!=='application/json'))return reply({},403)
 }
 const diagnostic={}
 try{
 if(!e.SUPABASE_URL)return reply({error:'Supabase required'},503)
 const table=db(e,diagnostic).prepare('')
 const row=await table.bind('four').first()
 let rev=row?.rev||0,state=row?JSON.parse(row.payload):{days:{},auto:false}
 const now=Date.now(),today=new Date(now+28800000).toISOString().slice(0,10)
 const day=state.start?1+(Date.parse(today)-Date.parse(state.start))/86400000:0
 const info=()=>reply({state,rev,today,day,ready:!!(secret?.length>=16&&e.ANTHROPIC_API_KEY)})
 if(!cron&&req.method==='GET')return info()
 const body=cron?{action:'run'}:await req.json()
 if(!cron&&body.rev!==rev)return reply({error:'Newer record available. Reload.'},409)
 async function save(){
 const r=await table.bind('four',rev+1,JSON.stringify(state),Date.now()).run()
 if(!r.meta.changes)throw Error('conflict')
 rev++
 }
 if(cron&&(!state.auto||day<1||day>30))return reply({idle:true})
 if(state.busy>Date.now())return reply({error:'Search already running. Refresh in two minutes.'},409)
 if(body.action==='toggle'){
 if(!state.auto&&(!e.ANTHROPIC_API_KEY||!(secret?.length>=16)))return reply({error:'Set ANTHROPIC_API_KEY and CRON_SECRET (16+ characters).'},400)
 state.auto=!state.auto
 if(!state.start)state.start=now>=Date.parse(today+'T21:00:00+08:00')?new Date(now+115200000).toISOString().slice(0,10):today
 }else if(body.action==='score'){
 const d=state.days[body.date]
 if(!d?.picks||!Array.isArray(body.values)||body.values.length!==4)return reply({error:'Invalid day'},400)
 for(const [j,v] of body.values.entries()){
 const p=d.picks[j]
 if(!v||typeof v.score!=='string'||!/^($|V|\d{1,2}-\d{1,2})$/.test(v.score)||!Number.isFinite(v.price)||v.price<=1)return reply({error:'Use 2-1, V or blank and valid decimal prices.'},400)
 if(now>=Date.parse(p.kickoff)&&v.price!==p.price)return reply({error:'Prices lock at kickoff.'},400)
 if(v.score&&v.score!=='V'&&now<Date.parse(p.kickoff)+5400000)return reply({error:'Wait for full time.'},400)
 p.price=v.price;p.score=v.score
 }
 }else if(body.action==='run'){
 if(!e.ANTHROPIC_API_KEY||day>30||day<0||state.start>today||now>=Date.parse(today+'T21:00:00+08:00'))return reply({error:'Check Claude key and season dates. Search before 21:00 UB.'},400)
 const old=state.days[today]
 if(old?.picks||cron&&old)return reply({skipped:true})
 state.start ||= today
 state.busy=now+130000
 state.days[today]={attempts:(old?.attempts||0)+1,error:'Search interrupted or in progress. Refresh after 2 minutes.'}
 await save()
 let r
 try{r=await findFour(e.ANTHROPIC_API_KEY,today)}catch{r={error:'Claude search timed out or failed.'}}
 const d=state.days[today]
 d.cost=(old?.cost||0)+(r.usage?.estimate||0)
 state.busy=0
 if(r.picks?.length===4&&r.picks.every(p=>Date.parse(p.kickoff)>Date.now())){
 delete d.error
 d.picks=r.picks.map(p=>({...p,price:p.odds,score:''}))
 d.at=r.searchedAt
 }else d.error=r.error||'Fewer than four valid fixtures. No tickets created.'
 }else return reply({},400)
 await save()
 return cron?reply({saved:true}):reply({saved:true})
 }catch(err){return reply({error:err.message==='conflict'?'Another update won. Reload.':diagnostic.code||'Check four.sql and Supabase.'},503)}
}}

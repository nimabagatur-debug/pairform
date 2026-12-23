import fs from 'node:fs'
const [scope,file]=process.argv.slice(2)
if(!['challenge','classic'].includes(scope)||!file)throw Error('Use node transfer.mjs challenge|classic filename.json')
const value=JSON.parse(fs.readFileSync(file,'utf8'))
const days=scope==='challenge'?value.days:value
if(!days||typeof days!=='object'||Object.keys(days).some(k=>!/^([0-9]|[12][0-9])$/.test(k))|| (scope==='challenge'? !Number.isFinite(Date.parse(value.start)):!Object.values(days).every(Array.isArray)))throw Error('Wrong backup type')
const payload=JSON.stringify(value)
if(payload.length>400000)throw Error('Backup exceeds app limit')
const name='import-'+scope+'.sql'
fs.writeFileSync(name,"INSERT INTO snapshots(scope,rev,payload,saved) SELECT '"+scope+"',1,'"+payload.replaceAll("'","''")+"',"+Date.now()+" WHERE NOT EXISTS (SELECT 1 FROM snapshots WHERE scope='"+scope+"');",{flag:'wx'})
console.log('Created '+name+' for an empty tracker only.')

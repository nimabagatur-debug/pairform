import fs from 'node:fs'
const read=f=>fs.readFileSync(f,'utf8')
const api=read('api.js'), sync=read('sync.js')
const app=read('arena.html').replace('/*DASHBOARD*/',()=>read('dashboard.js')).replace('/*SHARED*/',()=>api.split('export default')[0]).replace('/*SYNC*/',()=>sync)
const classic=read('classic.html').replace('<header>','<a href="/">← Challenge</a><header>').replace('/*SYNC*/',()=>sync)
fs.mkdirSync('worker',{recursive:true})
fs.writeFileSync('worker/index.js',api+read('discover.js')+read('storage.js')+'\nconst app='+JSON.stringify(app)+',classic='+JSON.stringify(classic))

fs.mkdirSync('public',{recursive:true})
fs.writeFileSync('public/build.txt','Pairform Vercel build 8.2')

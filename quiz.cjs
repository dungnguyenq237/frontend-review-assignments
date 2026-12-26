// Quiz sets: quiz/<level>-<n>.json (3 levels x 5 sets x 20 questions). Served whole at /quiz; answers are checked in the browser.
const fs=require('node:fs'),path=require('node:path')
const dir=path.join(__dirname,'quiz')
const LEVELS=['beginner','intermediate','advanced']
const TOPICS=['frontend-essentials','javascript','typescript','react','nextjs','state-management','micro-frontend','performance','seo','build-tools','html','css']
const TYPES=['single','multi','tf','output','bug']
function load(){
 const files=fs.existsSync(dir)?fs.readdirSync(dir).filter(f=>/\.json$/.test(f)):[]
 const sets=files.map(f=>JSON.parse(fs.readFileSync(path.join(dir,f),'utf8').replace(/^\uFEFF/,'')))
 return sets.sort((a,b)=>LEVELS.indexOf(a.level)-LEVELS.indexOf(b.level)||a.number-b.number)
}
module.exports={load,dir,LEVELS,TOPICS,TYPES}

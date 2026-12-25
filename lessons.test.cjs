// Validates lessons-advanced/*.cjs: schema, levels, unique titles, and that every snippet parses.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {transformSync}=require('esbuild')
const dir=path.join(__dirname,'lessons-advanced')
const files=fs.existsSync(dir)?fs.readdirSync(dir).filter(f=>f.endsWith('.cjs')).sort():[]
const text=v=>typeof v==='string'&&v.trim().length>0
const seen=new Set(),problems=[]
let count=0
for(const file of files){
 const list=require(path.join(dir,file))
 assert(Array.isArray(list),file+' must export an array')
 list.forEach((x,i)=>{
  const where=`${file}#${i+1} ${x?.titleEn||''}`
  const fail=msg=>problems.push(where+': '+msg)
  count++
  for(const k of ['titleVi','titleEn','lang','topic','requirements','requirementsVi','code','criteria'])if(!text(x[k]))fail('missing '+k)
  if(!['Medium','Hard'].includes(x.level))fail('level must be Medium or Hard')
  if(seen.has(x.titleEn))fail('duplicate title');seen.add(x.titleEn)
  if(text(x.requirements)&&x.requirements.split(/(?<=\.) /).length<2)fail('requirements need 2+ sentences')
  if(text(x.code)&&!/^(HTML|CSS)$/.test(x.lang))try{transformSync(x.code,{loader:'tsx',logLevel:'silent'})}catch(e){fail('code does not parse: '+e.message.split('\n').slice(0,3).join(' '))}
 })
}
if(problems.length){console.error(problems.join('\n'));process.exit(1)}
console.log(`Lessons PASS (${count} advanced in ${files.length} files)`)

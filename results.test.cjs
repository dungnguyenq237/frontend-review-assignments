// Validates results/*.txt against the lessons. Usage: node results.test.cjs [results/file.txt ...]
// With file arguments only those files are checked (and missing lessons are not reported).
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {transformSync}=require('esbuild')
const {parse,load}=require('./results.cjs')
const items=require('./server.cjs').items
const MIN_ID=10
const parses=code=>{try{transformSync(code,{loader:'tsx',logLevel:'silent'});return true}catch{return false}}
const files=process.argv.slice(2)
let entries,problems
if(files.length){
 entries=new Map();problems=[]
 for(const f of files){const r=parse(fs.readFileSync(f,'utf8'),f);problems.push(...r.problems);r.entries.forEach((v,k)=>entries.set(k,v))}
}else({entries,problems}=load())
const byTitle=new Map(items.map(x=>[x.titleEn,x]))
for(const [title,e] of entries){
 const x=byTitle.get(title),fail=m=>problems.push(`"${title}": ${m}`)
 if(!x){fail('no lesson with this titleEn');continue}
 for(const k of ['code','short','notes'])if(!e[k])fail('empty '+k)
 if(e.code&&e.short&&e.short.length>=e.code.length)fail(`short (${e.short.length} chars) must be shorter than code (${e.code.length} chars)`)
 if(e.code&&e.code.replace(/\s+/g,'')===x.code.replace(/\s+/g,''))fail('code is identical to the buggy snippet')
 if(!/^(HTML|CSS)$/.test(x.lang)&&parses(x.code))for(const k of ['code','short'])if(e[k]&&!parses(e[k]))fail(k+' does not parse')
 if(e.notes&&e.notes.split('\n').filter(l=>/^\s*[-*•]\s+\S/.test(l)).length<2)fail('notes need 2+ "- " bullets (one per defect)')
 if(e.notes&&!/\[(High|Medium|Low|Critical)\]/.test(e.notes))fail('notes need severity tags like [High]')
 if(e.notes&&e.notes.length>2500)fail('notes too long (>2500 chars); keep it concise')
}
if(!files.length)for(const x of items)if(x.id>=MIN_ID&&!entries.has(x.titleEn))problems.push(`#${x.id} "${x.titleEn}": missing result`)
if(problems.length){console.error(problems.join('\n'));process.exit(1)}
console.log(`Results PASS (${entries.size} entries${files.length?'':`, lessons ${MIN_ID}-${items.length} covered`})`)

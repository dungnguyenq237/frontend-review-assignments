// Reference answers ("results") for exercises. Stored as plain text in results/*.txt so code needs no escaping.
//
//   @@@ <titleEn exactly as in the lesson>
//   --- code
//   <full corrected code: readable, complete>
//   --- short
//   <shorter corrected code: same behaviour, as compact as correctness allows>
//   --- notes
//   <exemplary English review notes>
//
// Section marker lines ("--- code" etc.) must start at column 0. Everything between markers is verbatim.
const fs=require('node:fs'),path=require('node:path')
const dir=path.join(__dirname,'results')
const trim=s=>s.replace(/^\n+|\s+$/g,'')
function parse(text,file='results'){
 const out=new Map(),problems=[]
 let cur,sec
 text.replace(/^\uFEFF/,'').replace(/\r\n/g,'\n').split('\n').forEach((line,n)=>{
  let m
  if(m=/^@@@ (.+?)\s*$/.exec(line)){
   const title=m[1]
   if(out.has(title))problems.push(`${file}:${n+1}: duplicate entry "${title}"`)
   cur={title,code:'',short:'',notes:''};out.set(title,cur);sec=null
  }else if(m=/^--- (code|short|notes)\s*$/.exec(line)){
   if(!cur)problems.push(`${file}:${n+1}: section before any @@@ entry`);else sec=m[1]
  }else if(cur&&sec)cur[sec]+=line+'\n'
  else if(line.trim()&&!cur)problems.push(`${file}:${n+1}: text before first @@@ entry`)
 })
 for(const e of out.values())for(const k of ['code','short','notes'])e[k]=trim(e[k])
 return {entries:out,problems}
}
function load(){
 const entries=new Map(),problems=[]
 const files=fs.existsSync(dir)?fs.readdirSync(dir).filter(f=>f.endsWith('.txt')).sort():[]
 for(const f of files){
  const r=parse(fs.readFileSync(path.join(dir,f),'utf8'),'results/'+f)
  problems.push(...r.problems)
  for(const [k,v] of r.entries){if(entries.has(k))problems.push(`results/${f}: "${k}" also defined in an earlier file`);entries.set(k,v)}
 }
 return {entries,problems}
}
module.exports={parse,load,dir}

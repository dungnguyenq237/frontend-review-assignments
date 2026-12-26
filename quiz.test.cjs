// Validates quiz/*.json. Usage: node quiz.test.cjs [quiz/file.json ...] (no args = all files, and all 15 sets must exist)
const fs=require('node:fs'),assert=require('node:assert/strict')
const {load,LEVELS,TOPICS,TYPES}=require('./quiz.cjs')
const args=process.argv.slice(2),problems=[]
const sets=args.length?args.map(f=>{try{return {...JSON.parse(fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'')),_file:f}}catch(e){problems.push(f+': invalid JSON: '+e.message);return null}}).filter(Boolean):load()
const text=(v,min=1)=>typeof v==='string'&&v.trim().length>=min
const bi=(v,min=1)=>v&&typeof v==='object'&&text(v.vi,min)&&text(v.en,min)
const COUNTS={single:7,multi:3,tf:3,output:4,bug:3}
const seenQ=new Map(),seenIds=new Set()
for(const s of sets){
 const at=s._file||s.id,fail=m=>problems.push(at+': '+m)
 if(!LEVELS.includes(s.level))fail('level must be one of '+LEVELS)
 if(!Number.isInteger(s.number)||s.number<1||s.number>5)fail('number must be 1..5')
 if(s.id!==`${s.level}-${s.number}`)fail('id must be "<level>-<number>"')
 if(seenIds.has(s.id))fail('duplicate set id');seenIds.add(s.id)
 if(!Array.isArray(s.questions)||s.questions.length!==20){fail('needs exactly 20 questions');continue}
 const counts={},topics=new Set(),positions=[0,0,0,0,0,0]
 s.questions.forEach((x,i)=>{
  const f=m=>fail(`Q${i+1}: ${m}`)
  if(!TYPES.includes(x.type))return f('bad type')
  counts[x.type]=(counts[x.type]||0)+1
  if(!TOPICS.includes(x.topic))f('bad topic');topics.add(x.topic)
  if(!bi(x.q,8))f('q needs vi+en')
  if(['output','bug'].includes(x.type)&&!text(x.code,5))f(x.type+' questions need code')
  if(x.code!==undefined&&!text(x.code))f('empty code')
  if(!Array.isArray(x.options)||!x.options.every(o=>bi(o)))return f('options need vi+en')
  const n=x.options.length
  if(x.type==='tf'){
   if(n!==2||x.options[0].en!=='True'||x.options[1].en!=='False'||x.options[0].vi!=='Đúng'||x.options[1].vi!=='Sai')f('tf options must be exactly Đúng/True and Sai/False')
  }else if(x.type==='multi'){if(n<4||n>6)f('multi needs 4-6 options')}
  else if(n<3||n>5)f('needs 3-5 options')
  if(!Array.isArray(x.answer)||!x.answer.length||!x.answer.every(a=>Number.isInteger(a)&&a>=0&&a<n)||new Set(x.answer).size!==x.answer.length)return f('bad answer indexes')
  if(x.type==='multi'){if(x.answer.length<2||x.answer.length>=n)f('multi needs 2+ answers but not all options');if(!/select all|chọn tất cả/i.test(x.q.en+x.q.vi))f('multi question must say "Select all that apply" / "Chọn tất cả…"')}
  else if(x.answer.length!==1)f('exactly one answer expected');else positions[x.answer[0]]++
  if(new Set(x.options.map(o=>o.en.trim().toLowerCase())).size!==n)f('duplicate options')
  if(!bi(x.explain,60))f('explain needs vi+en of 60+ chars each')
  const key=x.q.en.trim().toLowerCase().replace(/\s+/g,' ')+'|'+(x.code||'').replace(/\s+/g,'')
  if(seenQ.has(key))f('duplicate of '+seenQ.get(key));seenQ.set(key,at+' Q'+(i+1))
 })
 for(const [t,c] of Object.entries(COUNTS))if(counts[t]!==c)fail(`needs ${c} "${t}" questions, has ${counts[t]||0}`)
 for(const t of TOPICS)if(!topics.has(t))fail('missing topic '+t)
 const single=positions.reduce((a,b)=>a+b,0)
 if(Math.max(...positions)>Math.ceil(single*0.4))fail('correct answers too concentrated on one position: '+positions.slice(0,5))
}
if(!args.length)for(const l of LEVELS)for(let n=1;n<=5;n++)if(!seenIds.has(`${l}-${n}`))problems.push(`missing set ${l}-${n}`)
if(problems.length){console.error(problems.join('\n'));process.exit(1)}
console.log(`Quiz PASS (${sets.length} sets, ${sets.length*20} questions)`)

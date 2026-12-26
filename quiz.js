import {Check,X,ArrowLeft,ChevronRight,RotateCcw,Lightbulb,ListChecks,Target} from 'lucide'
// Quiz page: 3 levels x 5 sets x 20 mixed questions. Answers are checked in the browser; progress lives in localStorage.
const LEVEL={beginner:['Beginner','Easy'],intermediate:['Intermediate','Medium'],advanced:['Advanced','Hard']}
const TOPIC={'frontend-essentials':'Frontend essentials',javascript:'JavaScript',typescript:'TypeScript',react:'React',nextjs:'Next.js','state-management':'State management','micro-frontend':'Micro-frontend',performance:'Performance',seo:'SEO','build-tools':'Build tools',html:'HTML',css:'CSS'}
const TYPE={single:['Chọn 1 đáp án','Single choice'],multi:['Chọn nhiều đáp án','Multiple answers'],tf:['Đúng / Sai','True / False'],output:['Đoán output','Predict the output'],bug:['Tìm lỗi','Spot the bug']}
let sets
const loadSets=()=>sets?Promise.resolve(sets):fetch('/quiz').then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>sets=d)
const storeKey=id=>'reviewlab-quiz-'+id
const read=id=>{try{return JSON.parse(localStorage.getItem(storeKey(id)))||{}}catch{return{}}}
const write=(id,d)=>{try{localStorage.setItem(storeKey(id),JSON.stringify(d))}catch{}}
const same=(a,b)=>a.length===b.length&&a.every(v=>b.includes(v))
const score=(set,d)=>set.questions.reduce((n,q,i)=>n+(d.answers?.[i]&&same(d.answers[i],q.answer)?1:0),0)
const answered=(set,d)=>set.questions.filter((_,i)=>d.answers?.[i]).length
// Selections made on multi-answer questions before "Check" is pressed; survives language re-renders.
const drafts=new Map()
export function renderQuiz(ctx){
 const {root,hash}=ctx
 const paint=()=>{if(location.hash!==hash)return;const m=/^#quiz-(.+)$/.exec(hash),set=m&&sets.find(s=>s.id===m[1]);(set?setPage:indexPage)(ctx,set);if(document.activeElement===document.body)root.querySelector('h1')?.focus({preventScroll:true})}
 if(sets)return paint()
 root.innerHTML=ctx.header()+`<main id="main" tabindex="-1"><h1 tabindex="-1">${ctx.tr('Trắc nghiệm','Quiz')}</h1><p role="status">${ctx.tr('Đang tải…','Loading…')}</p></main>`
 loadSets().then(paint,()=>{if(location.hash===hash)root.querySelector('p').textContent=ctx.tr('Không tải được bộ đề. Hãy chạy server local rồi tải lại trang.','Could not load the quizzes. Start the local server and reload.')})
}
function indexPage({root,header,tr,icon},_){
 const level=l=>`<span class="badge ${LEVEL[l][1]}">${LEVEL[l][0]}</span>`
 root.innerHTML=header()+`<main id="main" tabindex="-1" class="quiz"><div class="bar"><a href="#">${icon(ArrowLeft)} ${tr('Danh sách bài tập','Exercises')}</a></div>
 <h1 tabindex="-1">${tr('Trắc nghiệm','Quiz')}</h1>
 <p class="quiz-intro">${tr('15 bộ đề, mỗi bộ 20 câu trộn đủ 12 chủ đề và nhiều dạng câu hỏi. Chọn đáp án là thấy đúng/sai và giải thích ngay.','15 sets of 20 questions each, mixing all 12 topics and several question types. Pick an answer to see right or wrong plus an explanation straight away.')}</p>
 ${Object.keys(LEVEL).map(l=>`<section class="quiz-level"><h2>${level(l)} <small>${tr('5 bộ đề','5 sets')}</small></h2><div class="quiz-grid">${sets.filter(s=>s.level===l).map(s=>{
  const d=read(s.id),n=answered(s,d),done=n===s.questions.length
  return `<a class="qcard${done?' done':''}" href="#quiz-${s.id}"><strong>${tr('Bộ đề','Set')} ${s.number}</strong><span>${done?tr('Điểm','Score')+' '+score(s,d)+'/'+s.questions.length:n?tr('Đã làm','Answered')+' '+n+'/'+s.questions.length:tr('Chưa làm','Not started')}</span>${d.best!==undefined?`<small>${tr('Tốt nhất','Best')} ${d.best}/${s.questions.length}</small>`:'<small>&nbsp;</small>'}${icon(ChevronRight)}</a>`}).join('')}</div></section>`).join('')}</main>`
 document.title='Quiz · ReviewLab'
}
function setPage(ctx,set){
 const {root,header,tr,icon,esc,inline,lang}=ctx
 const total=set.questions.length,lv=LEVEL[set.level]
 document.title=`${lv[0]} ${set.number} · Quiz · ReviewLab`
 root.innerHTML=header()+`<main id="main" tabindex="-1" class="quiz"><div class="bar"><a href="#quiz">${icon(ArrowLeft)} ${tr('Các bộ đề','All sets')}</a><span><span class="badge ${lv[1]}">${lv[0]}</span> ${tr('Bộ đề','Set')} ${set.number}</span><button id="quiz-reset">${icon(RotateCcw)} ${tr('Làm lại','Restart')}</button></div>
 <h1 tabindex="-1">${lv[0]} · ${tr('Bộ đề','Set')} ${set.number}</h1>
 <div class="quiz-summary" id="quiz-summary" role="status"></div>
 <ol class="qlist">${set.questions.map((q,i)=>`<li class="qitem" id="q${i+1}" data-i="${i}"></li>`).join('')}</ol></main>`
 const summary=root.querySelector('#quiz-summary')
 const pickText=v=>v[lang]||v.en
 function paintSummary(){
  const d=read(set.id),n=answered(set,d),s=score(set,d)
  summary.innerHTML=n===total
   ?`${icon(Target)}<div><strong>${tr('Hoàn thành','Completed')}: ${s}/${total} (${Math.round(s/total*100)}%)</strong><span>${tr('Điểm tốt nhất','Best score')}: ${d.best}/${total}. ${tr('Xem lại giải thích bên dưới hoặc làm lại bộ đề.','Review the explanations below or restart the set.')}</span></div>`
   :`${icon(ListChecks)}<div><strong>${tr('Đã làm','Answered')} ${n}/${total}</strong><span>${tr('Đúng','Correct')} ${s}</span></div>`
  summary.className='quiz-summary'+(n===total?' complete':'')
 }
 function paintQuestion(i,keepFocus){
  const q=set.questions[i],li=root.querySelector('#q'+(i+1)),d=read(set.id),locked=d.answers?.[i],multi=q.type==='multi'
  const sel=locked||drafts.get(set.id+':'+i)||[]
  const opts=q.options.map((o,k)=>{
   const on=sel.includes(k),right=q.answer.includes(k)
   const state=!locked?'':on&&right?'ok':on?'bad':right?'missed':''
   const mark=state==='ok'?icon(Check):state==='bad'?icon(X):state==='missed'?icon(Check):''
   const sr=state==='ok'?tr('Đúng','Correct'):state==='bad'?tr('Sai','Wrong'):state==='missed'?tr('Đáp án đúng','Correct answer'):''
   return `<button type="button" class="opt ${state}${on&&!locked?' picked':''}" data-k="${k}" aria-pressed="${on}"${locked?' aria-disabled="true"':''}><span class="letter">${q.type==='tf'?'':'ABCDEF'[k]}</span><span class="otext">${inline(pickText(o))}</span><span class="mark">${mark}</span>${sr?`<span class="sr">${sr}</span>`:''}</button>`}).join('')
  const ok=locked&&same(locked,q.answer)
  li.innerHTML=`<div class="qmeta"><span class="qno">${i+1}</span><span class="tag">${TOPIC[q.topic]}</span><span class="tag type">${tr(...TYPE[q.type])}</span></div>
  <p class="qtext">${inline(pickText(q.q))}</p>${q.code?'<pre class="qcode"></pre>':''}
  <div class="opts" role="group" aria-label="${tr('Đáp án','Answers')}">${opts}</div>
  ${multi&&!locked?`<button type="button" class="btn qcheck" ${sel.length?'':'disabled'}>${icon(Check)} ${tr('Kiểm tra','Check answer')}</button>`:''}
  ${locked?`<div class="explain ${ok?'ok':'bad'}" role="status"><h3>${icon(ok?Check:X)} ${ok?tr('Chính xác','Correct'):tr('Chưa đúng','Not quite')}</h3><div class="md">${icon(Lightbulb)}<p>${inline(pickText(q.explain))}</p></div></div>`:''}`
  if(q.code)li.querySelector('.qcode').textContent=q.code
  const lock=sel=>{
   const cur=read(set.id),answers={...cur.answers,[i]:[...sel].sort((a,b)=>a-b)}
   const next={...cur,answers},n=answered(set,next)
   if(n===total)next.best=Math.max(cur.best??0,score(set,next))
   write(set.id,next);drafts.delete(set.id+':'+i)
   paintQuestion(i,true);paintSummary()
  }
  li.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{
   if(read(set.id).answers?.[i])return
   const k=Number(b.dataset.k)
   if(!multi)return lock([k])
   const cur=new Set(drafts.get(set.id+':'+i)||[]);cur.has(k)?cur.delete(k):cur.add(k)
   drafts.set(set.id+':'+i,[...cur]);paintQuestion(i,true)
   li.querySelector(`.opt[data-k="${k}"]`).focus({preventScroll:true})
  })
  const check=li.querySelector('.qcheck');if(check)check.onclick=()=>lock(drafts.get(set.id+':'+i)||[])
  // Keep keyboard focus on the same option after the question re-renders.
  if(keepFocus&&locked&&!multi){const last=locked[0];li.querySelector(`.opt[data-k="${last}"]`)?.focus({preventScroll:true})}
 }
 set.questions.forEach((_,i)=>paintQuestion(i))
 paintSummary()
 root.querySelector('#quiz-reset').onclick=()=>{
  const d=read(set.id)
  if(answered(set,d)&&!confirm(tr('Làm lại bộ đề này? Câu trả lời hiện tại sẽ bị xóa (điểm tốt nhất được giữ).','Restart this set? Current answers will be cleared (your best score is kept).')))return
  write(set.id,{best:d.best});[...drafts.keys()].filter(k=>k.startsWith(set.id+':')).forEach(k=>drafts.delete(k))
  set.questions.forEach((_,i)=>paintQuestion(i));paintSummary();window.scrollTo(0,0)
 }
}

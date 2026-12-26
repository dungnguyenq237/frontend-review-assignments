import {createEditor} from './editor.js'
import {renderQuiz} from './quiz.js'
import {createElement,CodeXml,ArrowRight,ArrowLeft,ChevronRight,Check,BookOpen,History,RotateCcw,Search,Send,Layers,ChartNoAxesColumn,Target,Copy,SkipForward,Lightbulb,ListChecks,MessageSquareQuote,Bot,FileCode,Bug,Eye,EyeOff} from 'lucide'
const icon=i=>createElement(i).outerHTML.replace('<svg','<svg aria-hidden="true"')
const english={
  "Tất cả": "All",
  "Không thể lưu. Hãy sao chép bài làm trước khi rời trang.": "Could not save. Copy your work before leaving.",
  "Đã hoàn thành lộ trình": "Course complete",
  "Tiếp tục luyện tập": "Continue practicing",
  "Luyện tập code review": "Code review practice",
  "Vào bài": "Resume",
  "Bắt đầu": "Start practicing",
  "Hoàn thành": "Completed",
  "Đang làm": "In progress",
  "Chưa làm": "Not started",
  "Khôi phục code ban đầu? Các thay đổi trong code sẽ mất; ghi chú và lịch sử nộp vẫn được giữ.": "Reset to the original code? Your code changes will be lost. Notes and submission history are kept.",
  "Đang chấm bài…": "Grading submission…",
  "Đã lưu trên máy": "Saved locally",
  "Hãy viết ghi chú review hoặc chỉnh sửa code trước khi nộp.": "Add review notes or edit the code before submitting.",
  "Tìm theo tên, chủ đề, công nghệ…": "Search by name, topic or technology…",
  "Độ khó": "Difficulty",
  "Không có bài nào khớp với bộ lọc hiện tại.": "No exercises match the current filters.",
  "Xóa tìm kiếm và bộ lọc": "Clear search and filters",
  "Tab: nhận gợi ý / thụt lề · Ctrl+Space: mở gợi ý · Esc rồi Tab: rời khỏi editor": "Tab: accept suggestion / indent · Ctrl+Space: suggestions · Esc then Tab: leave the editor",
  "Ghi chú review (tiếng Anh)": "Review notes (English)",
  "Bỏ qua đến nội dung chính": "Skip to main content",
  "Trình soạn code": "Code editor",
  "Chấm thất bại. Bài làm vẫn được lưu, hãy nộp lại.": "Grading failed. Your work is saved, so submit again.",

  "Đã chấm": "Graded",

  "Phát hiện lỗi": "Issue identification",
  "Nguyên nhân": "Root causes",
  "Giải pháp": "Solutions",
  "Tác động": "Production impact",
  "Diễn đạt": "Communication",
  "Lời giải gợi ý": "Recommended solution",
  "Lịch sử nộp": "Submission history",
  "Bản đã nộp": "Submitted code and notes",
  "Tổng số bài": "Total exercises",
  "Điểm gần nhất": "Latest score",
  "Danh sách bài tập": "Exercises",
  "Tìm bài tập": "Search exercises",
  "Danh sách": "Exercises",
  "Bài sau": "Next exercise",
  "Tổng quan": "Dashboard",
  "Thang điểm": "Scoring",
  "Khôi phục": "Reset",
  "Bài": "Exercise",
  "Công nghệ": "Technology",
  "Chủ đề": "Topic",
  "Khớp tất cả thẻ đã chọn": "Match all selected tags",
  "Xóa bộ lọc": "Clear filters",
  "Yêu cầu nghiệp vụ": "Business requirements",
  "Cách làm bài": "What to do",
  "Nộp bài": "Submit",
  "Chỉ cần ghi chú review bằng tiếng Anh là có thể đạt 100 điểm. Nêu lỗi quan trọng trước, giải thích nguyên nhân, tác động và đề xuất cách xử lý. Bạn có thể sửa code nếu muốn.": "Review notes in English can earn 100 points. Start with the most serious issues. Explain the cause, impact and suggested fix. Code changes are optional."
}
let lang=localStorage.reviewLabLanguage==='en'?'en':'vi'
const t=key=>lang==='en'?english[key]||key:key
// Multi-select tag filters (exercise tags come from tags.cjs on the server). Persisted locally.
const tagGroups=[["Công nghệ",['React','Next.js','TypeScript','JavaScript','Node.js','HTML','CSS']],["Chủ đề",['Security','Auth','Realtime','State & Data','Performance','Accessibility','Testing']]]
let picked=new Set(JSON.parse(localStorage.reviewLabTags||'[]')),matchAll=localStorage.reviewLabMatch==='all'
const saveTags=()=>{localStorage.reviewLabTags=JSON.stringify([...picked]);localStorage.reviewLabMatch=matchAll?'all':'any'}
const tagMatch=x=>!picked.size||(matchAll?[...picked].every(t=>x.tags.includes(t)):x.tags.some(t=>picked.has(t)))
const root=document.querySelector('#root'),levels=["Tất cả",'Easy','Medium','Hard'],num=n=>String(n).padStart(2,'0')
let list,filter=0,query='',view,pending=new Set(),errors={}
const key=id=>'reviewlab-'+id
const get=id=>JSON.parse(localStorage.getItem(key(id))||'{"history":[]}')
function save(id,patch){try{localStorage.setItem(key(id),JSON.stringify({...get(id),...patch}))}catch{alert(t("Không thể lưu. Hãy sao chép bài làm trước khi rời trang."));throw Error()}}
const completed=({skipped,history})=>Boolean(skipped||history.length)
const doneLesson=id=>completed(get(id))
function tier(score){
 const level=score<=25?25:score<=50?50:score<=75?75:100
 const range=(level===25?0:level-24)+'–'+level
 return `<span class="tier tier-${level}" title="${range}/100">${tr('Mức','Tier')} ${level}%</span>`
}
const badge=x=>'<span class="badge '+x.level+'">'+x.level+'</span>'
const header=()=>'<a class="skip" href="#main" onclick="event.preventDefault();document.getElementById(\'main\')?.focus()">'+t("Bỏ qua đến nội dung chính")+'</a><header><nav><a href="#" class="brand"><i>'+icon(CodeXml)+'</i>ReviewLab</a><span class="divider" aria-hidden="true">/</span> Frontend <a href="#quiz" class="navlink"'+(/^#quiz/.test(location.hash)?' aria-current="page"':'')+'>'+tr('Trắc nghiệm','Quiz')+'</a><small><b></b> Local</small><button id="language" lang="'+(lang==='vi'?'en':'vi')+'">'+(lang==='vi'?'English':'Tiếng Việt')+'</button></nav></header>'
// Re-rendering replaces the DOM; put focus back on the equivalent control so keyboard users keep their place.
const focusKey=el=>!el||el===document.body?null:el.id?'#'+el.id:el.dataset.tag?`[data-tag="${el.dataset.tag}"]`:el.dataset.level?`[data-level="${el.dataset.level}"]`:null
function keepFocus(fn,fallback){const k=focusKey(document.activeElement);fn();(k&&root.querySelector(k)||fallback&&root.querySelector(fallback))?.focus({preventScroll:true})}
const link=x=>'#bai-'+x.id
function dashboard(){
 const done=list.filter(x=>doneLesson(x.id)).length,percent=Math.round(done/list.length*100)
 const last=list.find(x=>x.id===Number(localStorage.lastLesson))
 const x=last&&!doneLesson(last.id)?last:list.find(x=>!doneLesson(x.id))||last||list[0]
 const grades=list.flatMap(x=>get(x.id).history)
 root.innerHTML=header()+`<main id="main" tabindex="-1"><div class="overview"><section class="hero">
 <p class="eyebrow">FRONTEND &nbsp; / &nbsp; CODE REVIEW</p>
 <h1>${done===list.length?t("Đã hoàn thành lộ trình"):last?t("Tiếp tục luyện tập"):t("Luyện tập code review")}</h1>
 <p>${t("Bài")} ${num(x.id)} &nbsp;·&nbsp; ${x.title}</p>
 <a class="btn" href="${link(x)}">${last?t("Vào bài"):t("Bắt đầu")} ${icon(ArrowRight)}</a></section>
 <section class="stats"><div class="track${list.length>30?' dense':''}" aria-hidden="true">${list.map(item=>`<span class="${doneLesson(item.id)?"complete":item.id===x.id?"current":get(item.id).started?"started":""}">${num(item.id)}</span>`).join("")}</div><article>${icon(Layers)}<div>${t("Tổng số bài")}<strong>${list.length}</strong></div></article>
 <article>${icon(Target)}<div>${t("Hoàn thành")}<strong>${done} <small>/ ${list.length}</small></strong></div><div class="progress">${percent}%<meter min="0" max="100" value="${percent}"></meter></div></article>
 <article>${icon(ChartNoAxesColumn)}<div>${t("Điểm gần nhất")}<strong>${grades.sort((a,b)=>b.time-a.time)[0]?.total??'—'} <small>/ 100</small></strong></div></article>
 <div class="levels">${levels.slice(1).map(l=>{const all=list.filter(x=>x.level===l),ok=all.filter(x=>doneLesson(x.id)).length
  return `<div class="lv"><span>${l}</span><div class="lv-bar" role="progressbar" aria-label="${l}" aria-valuemin="0" aria-valuemax="${all.length}" aria-valuenow="${ok}"><i style="width:${all.length?ok/all.length*100:0}%"></i></div><b>${ok}/${all.length}</b></div>`}).join('')}</div></section></div>
 <div class="bar"><h2>${t("Danh sách bài tập")}</h2><div class="search">${icon(Search)}<input type="search" placeholder="${t("Tìm theo tên, chủ đề, công nghệ…")}" aria-label="${t("Tìm bài tập")}"></div></div>
 <div class="filters level" role="group" aria-label="${t("Độ khó")}">${levels.map((l,i)=>'<button data-level="'+i+'" class="'+(i===filter?'active':'')+'" aria-pressed="'+(i===filter)+'">'+t(l)+'</button>').join('')}</div>
 <div class="tag-filters">${tagGroups.map(([name,tags])=>`<div class="chips-row" role="group" aria-label="${t(name)}"><span class="group-label">${t(name)}</span>${tags.map(c=>`<button data-tag="${c}" class="${picked.has(c)?'active':''}" aria-pressed="${picked.has(c)}">${c} <small>${list.filter(x=>x.tags.includes(c)).length}</small></button>`).join('')}</div>`).join('')}
 <div class="tag-tools">${picked.size>1?`<label><input type="checkbox" id="match-all" ${matchAll?'checked':''}> ${t("Khớp tất cả thẻ đã chọn")}</label>`:''}${picked.size?`<button id="clear-tags">${t("Xóa bộ lọc")} (${picked.size})</button>`:''}</div></div>
 <p id="count" class="count" role="status"></p>
 <section id="rows"></section></main>`
 const input=root.querySelector('input');input.value=query;input.oninput=()=>{query=input.value;rows()}
 root.querySelectorAll('.filters.level button').forEach((b,i)=>b.onclick=()=>{filter=i;keepFocus(dashboard)})
 root.querySelectorAll('.chips-row button').forEach(b=>b.onclick=()=>{const c=b.dataset.tag;picked.has(c)?picked.delete(c):picked.add(c);saveTags();keepFocus(dashboard)})
 const all=root.querySelector('#match-all');if(all)all.onchange=()=>{matchAll=all.checked;saveTags();rows()}
 const clear=root.querySelector('#clear-tags');if(clear)clear.onclick=()=>{picked.clear();saveTags();keepFocus(dashboard,'.chips-row button')}
 rows()
}
// Same predicate as the dashboard list, so "next" follows the active filters.
const inFilter=x=>(!filter||x.level===levels[filter])&&tagMatch(x)&&[num(x.id),x.title,x.lang,x.topic,...x.tags].join(' ').toLowerCase().includes(query.trim().toLowerCase())
function rows(){
 const shown=list.filter(inFilter)
 const box=root.querySelector('#rows')
 root.querySelector('#count').textContent=tr(`Hiển thị ${shown.length} / ${list.length} bài`,`Showing ${shown.length} of ${list.length} exercises`)
 box.innerHTML=shown.map(x=>{
 const d=get(x.id),ok=completed(d)
 return `<a class="row" href="${link(x)}"><span class="no ${ok?'ok':''}">${ok?icon(Check)+'<span class="sr">'+num(x.id)+'</span>':num(x.id)}</span><div><strong>${x.title}</strong><small>${x.topic}</small><span class="row-tags">${x.tags.map(c=>`<i class="${picked.has(c)?'on':''}">${c}</i>`).join('')}</span></div>${badge(x)}<span class="${ok?'success':d.started?'info':''}">${ok?t("Hoàn thành"):d.started?t("Đang làm"):t("Chưa làm")}${d.history.length?tier(d.history[0].total):""}</span><b>${d.history[0]?'<span class="sr">'+t('Điểm gần nhất')+': </span>'+d.history[0].total+'/100':'<span aria-hidden="true">—</span>'}</b>${icon(ChevronRight)}</a>`}).join('')||'<div class="empty"><p>'+(query.trim()?tr(`Không có bài nào khớp với “${esc(query.trim())}” và bộ lọc hiện tại.`,`No exercises match “${esc(query.trim())}” with the current filters.`):t("Không có bài nào khớp với bộ lọc hiện tại."))+'</p><button id="reset-filters" class="btn">'+t("Xóa tìm kiếm và bộ lọc")+'</button></div>'
 const reset=box.querySelector('#reset-filters');if(reset)reset.onclick=()=>{query='';filter=0;picked.clear();saveTags();dashboard();root.querySelector('input[type=search]').focus()}
}
function editor(x){
 const {id}=x;localStorage.lastLesson=id;save(id,{started:true})
 const d=get(id)
 root.innerHTML=header()+`<section class="work" id="main" tabindex="-1"><div class="bar"><a href="#">${icon(ArrowLeft)} ${t("Danh sách")}</a><span>${t("Bài")} ${num(id)} / ${list.length}</span>${id<list.length?'<a href="'+link(list[id])+'">'+t("Bài sau")+' '+icon(ChevronRight)+'</a>':'<a href="#">'+t("Tổng quan")+'</a>'}</div>
 <div class="split"><aside>${badge(x)}<h1 class="ex-title" tabindex="-1">${x.title}</h1><small>${x.lang} · ${x.topic}</small>
 <h2 class="sec">${icon(BookOpen)} ${t("Yêu cầu nghiệp vụ")}</h2><ul>${(lang==='vi'&&x.requirementsVi||x.requirements).split(/(?<=\.) /).map(t=>'<li>'+t+'</li>').join('')}</ul>
 <h2 class="sec">${t("Cách làm bài")}</h2><p>${t("Chỉ cần ghi chú review bằng tiếng Anh là có thể đạt 100 điểm. Nêu lỗi quan trọng trước, giải thích nguyên nhân, tác động và đề xuất cách xử lý. Bạn có thể sửa code nếu muốn.")}</p>
 <details><summary>${t("Thang điểm")} · 100</summary><p>${t("Phát hiện lỗi")} 30 · ${t("Nguyên nhân")} 20 · ${t("Giải pháp")} 25 · ${t("Tác động")} 15 · ${t("Diễn đạt")} 10</p></details>
 <div id="results"></div></aside>
 <section class="panel"><div class="bar"><b>${icon(CodeXml)} exercise-${num(id)}.tsx</b><button id="reset">${icon(RotateCcw)} ${t("Khôi phục")}</button></div><div id="code"></div>
 <p id="editor-hint" class="editor-hint">${t("Tab: nhận gợi ý / thụt lề · Ctrl+Space: mở gợi ý · Esc rồi Tab: rời khỏi editor")}</p>
 <label for="notes" class="notes-label">${t("Ghi chú review (tiếng Anh)")}</label><textarea id="notes" placeholder="[High] Issue — root cause · production impact · suggested fix…"></textarea>
 <div class="bar"><span id="status" role="status"></span><div class="actions">${x.hasRef?'<button id="reveal"></button>':''}<button id="advance"></button><button class="btn" id="submit">${icon(Send)} ${t("Nộp bài")}</button></div></div></section></div></section>`
 const notes=root.querySelector('textarea');notes.value=d.notes||''
 const status=root.querySelector('#status'),submit=root.querySelector('#submit')
 const advance=root.querySelector('#advance'),reveal=root.querySelector('#reveal')
 // Reference answer on demand, no submission needed; useful for studying.
 const revealLabel=()=>{if(!reveal)return;const on=revealed.has(id);reveal.innerHTML=icon(on?EyeOff:Eye)+' '+(on?tr('Ẩn đáp án','Hide answer'):tr('Xem đáp án','Show answer'));reveal.setAttribute('aria-pressed',on)}
 if(reveal)reveal.onclick=async()=>{
  if(revealed.has(id))revealed.delete(id)
  else{try{await loadReferences();revealed.add(id)}catch{status.textContent=tr('Không tải được đáp án.','Could not load the answer.');return}}
  revealLabel();results(id,revealed.has(id))
 }
 revealLabel()
 const next=list.slice(id).find(inFilter)
 advance.onclick=()=>{
  if(!doneLesson(id))save(id,{skipped:true})
  location.hash=next?link(next):'#'
 }
 const update=()=>{
  const current=get(id),g=current.history[0],done=completed(current)
  status.textContent=pending.has(id)?t("Đang chấm bài…"):errors[id]&&t(errors[id])||
   (done?t("Hoàn thành")+(g?' · '+g.total+'/100':''):t("Đã lưu trên máy"))
  advance.innerHTML=done?(next?t("Bài sau"):t("Tổng quan"))+icon(ArrowRight):icon(SkipForward)+tr('Bỏ qua','Skip')
  advance.disabled=pending.has(id)&&!done
  submit.setAttribute("aria-disabled",pending.has(id))
 }
 notes.oninput=()=>save(id,{notes:notes.value})
 view=createEditor({parent:root.querySelector('#code'),doc:d.code??x.code,label:t("Trình soạn code")+' — exercise-'+num(id),describedBy:'editor-hint',onChange:code=>save(id,{code})})
 root.querySelector('#reset').onclick=()=>{if(confirm(t("Khôi phục code ban đầu? Các thay đổi trong code sẽ mất; ghi chú và lịch sử nộp vẫn được giữ.")))view.dispatch({changes:{from:0,to:view.state.doc.length,insert:x.code}})}
 submit.onclick=async()=>{
 if(pending.has(id))return
 const data={id,lang,code:view.state.doc.toString(),notes:notes.value}
 if(!data.notes.trim()&&(!data.code.trim()||data.code.trim()===x.code.replace(/\r\n/g,'\n').trim())){status.textContent=t("Hãy viết ghi chú review hoặc chỉnh sửa code trước khi nộp.");return}
 pending.add(id);delete errors[id];update()
 try{
 const r=await fetch('/grade',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 if(!r.ok)throw Object.assign(Error(),await r.json())
 const g=await r.json()
 save(id,{history:[{...g,...data,time:Date.now()},...get(id).history]})
 }catch(e){errors[id]=e.provider?e.provider+" · "+t("Chấm thất bại. Bài làm vẫn được lưu, hãy nộp lại."):"Chấm thất bại. Bài làm vẫn được lưu, hãy nộp lại."}
 finally{pending.delete(id);if(reloadQueued&&!pending.size)return location.reload();if(location.hash===link(x)){if(submit.isConnected){update();results(id,true)}else editorRefresh()}else if(!view)dashboard()}
 }
 update();results(id,false)
}
function editorRefresh(){render();root.querySelector('#results').scrollIntoView()}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const inline=s=>esc(s).replace(/`([^`\n]+)`/g,'<code>$1</code>').replace(/\*\*([^*\n]+)\*\*/g,'<strong>$1</strong>')
// Minimal, escape-first markdown: paragraphs, "- " / "1. " lists, "#" headings, **bold**, `code`.
function md(text){
 let html='',list=null
 const close=()=>{if(list){html+='</'+list+'>';list=null}}
 const open=tag=>{if(list!==tag){close();html+='<'+tag+'>';list=tag}}
 for(const raw of String(text??'').replace(/\r/g,'').split('\n')){
  const line=raw.trim();let m
  if(!line)close()
  else if(m=/^[-*•]\s+(.*)/.exec(line)){open('ul');html+='<li>'+inline(m[1])+'</li>'}
  else if(m=/^\d+[.)]\s+(.*)/.exec(line)){open('ol');html+='<li>'+inline(m[1])+'</li>'}
  else if(m=/^#{1,4}\s+(.*)/.exec(line)){close();html+='<h4>'+inline(m[1])+'</h4>'}
  else{close();html+='<p>'+inline(line)+'</p>'}
 }
 close();return html
}
const limits=[30,20,25,15,10],criteria=["Phát hiện lỗi","Nguyên nhân","Giải pháp","Tác động","Diễn đạt"]
const tr=(vi,en)=>lang==='en'?en:vi
// Prose fields are {vi,en} for new grades; older history entries hold a single-language string.
const pick=v=>typeof v==='string'?v:v?.[lang]||v?.en||v?.vi||''
const tone=pct=>pct>=85?'good':pct>=60?'mid':'low'
const meter=scores=>'<div class="rubric">'+criteria.map((c,i)=>{const pct=Math.round(scores[i]/limits[i]*100)
 return `<div class="crit"><span>${t(c)}</span><div class="meter ${tone(pct)}"><i style="width:${pct}%"></i></div><b>${scores[i]}<small>/${limits[i]}</small></b></div>`}).join('')+'</div>'
const chips=scores=>'<div class="chips">'+criteria.map((c,i)=>`<span class="${tone(scores[i]/limits[i]*100)}">${t(c)} <b>${scores[i]}/${limits[i]}</b></span>`).join('')+'</div>'
const section=(ic,title,body,cls='')=>`<section class="rs ${cls}"><h3>${icon(ic)} ${title}</h3>${body}</section>`
// Code (normal + short when available) and review notes: shared by graded attempts and the reference-answer panel.
const codeSection=(g,title)=>section(FileCode,title,`<div class="codeblock"><div class="code-tools">${g.solutionShort?`<div class="seg" role="group" aria-label="${tr('Phiên bản code','Code version')}"><button type="button" data-v="full" aria-pressed="true">${tr('Bình thường','Normal')}</button><button type="button" data-v="short" aria-pressed="false">${tr('Rút gọn','Short')}</button></div>`:''}<button class="copy" type="button">${icon(Copy)} ${tr('Sao chép','Copy')}</button></div><pre class="example"></pre></div>`)
const notesSection=g=>g.interview?section(MessageSquareQuote,tr('Ghi chú review mẫu','Sample review notes'),`<blockquote class="md">${md(g.interview)}</blockquote>`):''
// Reference answers load on demand (/references) so they are not in the page until asked for.
let refData,refPending,revealed=new Set()
const loadReferences=()=>refData?Promise.resolve(refData):refPending??=fetch('/references').then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>refData=d).finally(()=>refPending=null)
function attempt(g){
 const issues=(g.issues||[]).map(x=>{const total=x.scores.reduce((a,b)=>a+b,0)
  return `<div class="issue-card"><div class="issue-head"><span class="score-chip ${tone(total)}">${total}</span><strong>${inline(pick(x.title))}</strong></div>${chips(x.scores)}
  <div class="md">${md(pick(x.evidence))}</div><div class="advice md">${icon(Lightbulb)}<div>${md(pick(x.improve))}</div></div></div>`}).join('')
 const legacy=typeof g.feedback==='string'&&g.lang&&g.lang!==lang
 return `<summary><span class="score ${tone(g.total)}">${g.total}<small>/100</small></span>
  ${tier(g.total)}
  <span class="meta">${esc(new Date(g.time).toLocaleString(lang==='en'?'en-US':'vi-VN'))}${g.provider?` · ${icon(Bot)} ${esc(g.provider)}`:''}</span></summary>
 <div class="attempt-body">${meter(g.scores)}
  ${legacy?`<p class="hint">${tr('Lần nộp này được chấm trước khi hỗ trợ song ngữ nên chỉ có bản '+(g.lang==='en'?'tiếng Anh':'tiếng Việt')+'.','This attempt was graded before bilingual results and is only available in '+(g.lang==='en'?'English':'Vietnamese')+'.')}</p>`:''}
  ${section(MessageSquareQuote,tr('Nhận xét tổng quan','Overall feedback'),`<div class="md">${md(pick(g.feedback))}</div>`,'fb')}
  ${issues?section(Bug,tr('Điểm từng vấn đề','Issue scores'),`<p class="note">${tr('Các vấn đề có trọng số bằng nhau. Điểm từng tiêu chí được tính trung bình rồi làm tròn.','Issues have equal weight. Each category is averaged and rounded.')}</p>${issues}`):''}
  ${g.plan?section(ListChecks,tr('Cách đạt 100 điểm','How to reach 100'),`<div class="md plan">${md(pick(g.plan))}</div>`):''}
  ${codeSection(g,g.plan?tr('Code đề xuất','Recommended code'):t('Lời giải gợi ý'))}
  ${notesSection(g)}
  <details class="submitted"><summary>${t("Bản đã nộp")}</summary><pre></pre></details></div>`
}
// Normal/short toggle and copy button; copy always follows the version on screen.
function wireCode(el,g,box){
 let shown=g.solution
 const code=el.querySelector('.example'),copy=el.querySelector('.copy')
 const showVersion=v=>{shown=v==='short'?g.solutionShort:g.solution;code.textContent=shown;el.querySelectorAll('.seg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v))}
 el.querySelectorAll('.seg button').forEach(b=>b.onclick=()=>showVersion(b.dataset.v))
 showVersion('full')
 copy.onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(shown)}catch{ok=false}
  const msg=ok?tr('Đã chép','Copied'):tr('Không chép được','Copy failed');copy.lastChild.textContent=' '+msg;box.querySelector('#copy-status').textContent=ok?tr('Đã chép code đề xuất','Recommended code copied'):tr('Không chép được. Hãy chọn và chép thủ công.','Copy failed. Select the code and copy it manually.')
  setTimeout(()=>copy.lastChild.textContent=' '+tr('Sao chép','Copy'),1500)}
}
function results(id,show){
 const box=root.querySelector('#results'),history=get(id).history
 box.innerHTML='<h2 class="sec">'+icon(History)+' '+t("Lịch sử nộp")+' ('+history.length+')</h2><p class="sr" role="status" id="copy-status"></p>'
 history.forEach((g,i)=>{
  const el=document.createElement('details');el.className='attempt';el.open=!i
  el.innerHTML=attempt(g)
  el.querySelector('.submitted pre').textContent=g.code+(g.notes?.trim()?'\n\n'+g.notes:'')
  wireCode(el,g,box)
  box.append(el)
 })

 if(revealed.has(id)&&refData?.[id]){
  const el=document.createElement('details');el.className='attempt reference';el.open=true
  const r=refData[id]
  el.innerHTML='<summary><strong>'+tr('Đáp án tham khảo','Reference answer')+'</strong></summary><div class="attempt-body">'+codeSection(r,tr('Code đáp án','Answer code'))+notesSection(r)+'</div>'
  wireCode(el,r,box);box.querySelector('h2').after(el)
 }
 if(show)box.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})
}
root.addEventListener('click',e=>{
 if(!e.target.closest('#language'))return
 const state=view?.state, scroll=view?.scrollDOM.scrollTop, y=window.scrollY
 const side=root.querySelector('aside')?.scrollTop
 lang=lang==='vi'?'en':'vi'
 localStorage.reviewLabLanguage=lang
 render()
 if(view){view.setState(state);view.scrollDOM.scrollTop=scroll;root.querySelector('aside').scrollTop=side}
 window.scrollTo(0,y)
 root.querySelector('#language').focus({preventScroll:true})
})
function render(){
 document.documentElement.lang=lang
 list.forEach(x=>{x.title=lang==='en'?x.titleEn:x.titleVi})
 view?.destroy();view=null
 if(/^#quiz(-|$)/.test(location.hash)){renderQuiz({root,hash:location.hash,header,tr,icon,esc,inline,lang});window.scrollTo(0,0);return}
 const x=list.find(x=>link(x)===location.hash)
 document.title=x?num(x.id)+' · '+x.title+' · ReviewLab':'ReviewLab · Frontend'
 x?editor(x):dashboard();window.scrollTo(0,0)
}
let sessionStream
// Live reload from the local server. Reloads wait for any in-flight grading so results aren't lost.
let buildVersion,reloadQueued=false
const reload=()=>pending.size?reloadQueued=true:location.reload()
window.addEventListener('pageshow',()=>{
 sessionStream=new EventSource('/session')
 sessionStream.addEventListener('hello',e=>{if(buildVersion&&buildVersion!==e.data)reload();buildVersion=e.data})
 sessionStream.addEventListener('reload',e=>{buildVersion=e.data;reload()})
 sessionStream.addEventListener('css',e=>{document.querySelector('link[rel=stylesheet]').href='/style.css?v='+e.data})
})
window.addEventListener('pagehide',()=>sessionStream?.close())
fetch('/lessons').then(r=>r.json()).then(data=>{list=data;window.onhashchange=()=>{render();root.querySelector('h1')?.focus({preventScroll:true})};render()})

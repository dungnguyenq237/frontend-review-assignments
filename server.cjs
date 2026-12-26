const http=require('node:http'), fs=require('node:fs'), path=require('node:path')
const lessons=require('./lessons.cjs')
const quiz=require('./quiz.cjs')
const dir=__dirname,read=f=>fs.readFileSync(path.join(dir,f),'utf8').replace(/^\uFEFF/,'')
// Original lessons are positional arrays; advanced lessons (lessons-advanced/*.cjs) are self-describing objects.
const i18n=require('./lessons-i18n.cjs')
const langTrack=lang=>/Next/.test(lang)?'Next.js':/React/.test(lang)?'React':/TypeScript/.test(lang)?'TypeScript':/JavaScript/.test(lang)?'JavaScript':'Web'
const legacy=lessons.map(([titleVi,lang,topic,requirements,code,criteria],i)=>({titleVi,titleEn:i18n[i].titleEn,lang,topic,requirements,requirementsVi:i18n[i].requirementsVi,code,criteria,track:langTrack(lang),level:i<6?'Easy':i<14?'Medium':'Hard'}))
const advancedDir=path.join(dir,'lessons-advanced'),resultsDir=path.join(dir,'results'),quizDir=path.join(dir,'quiz')
const fileTrack={'01-react.cjs':'React','02-nextjs.cjs':'Next.js','04-web-platform.cjs':'Web'}
const advanced=fs.existsSync(advancedDir)?fs.readdirSync(advancedDir).filter(f=>f.endsWith('.cjs')).sort().flatMap(f=>require(path.join(advancedDir,f)).map(x=>({...x,track:fileTrack[f]||langTrack(x.lang)}))):[]
const {tagsFor}=require('./tags.cjs')
const items=[...legacy,...advanced].map((x,i)=>({...x,title:x.titleVi,id:i+1,tags:tagsFor(x)}))
// Reference answers (results/*.txt, keyed by titleEn). Kept server-side so they never ship to the browser before grading.
const refs=new Map();{const r=require('./results.cjs').load();for(const x of items){const e=r.entries.get(x.titleEn);if(e){refs.set(x.id,e);x.hasRef=true}}}
// Served on demand ("Show answer" button), never bundled into /lessons.
const references=()=>JSON.stringify(Object.fromEntries([...refs].map(([id,e])=>[id,{solution:e.code,solutionShort:e.short,interview:e.notes}])))
const frontend=new Set(['app.js','editor.js','quiz.js','style.css','index.html']),backend=new Set(['server.cjs','grader.cjs','results.cjs','quiz.cjs','lessons.cjs','lessons-i18n.cjs','tags.cjs','basalt.cjs'])
let files,version=Date.now().toString(36),cssVersion=0
// Rebuilds the frontend bundle; on a syntax error mid-edit, keeps serving the last good build.
function build(){
 try{
  const bundle=require('esbuild').buildSync({entryPoints:[path.join(dir,'app.js')],bundle:true,write:false,minify:true,logLevel:'silent'}).outputFiles[0].contents
  files={'/':['text/html',read('index.html')],'/app.js':['text/javascript',bundle],'/style.css':['text/css',read('style.css')],'/lessons':['application/json',JSON.stringify(items)],'/references':['application/json',references()],'/quiz':['application/json',JSON.stringify(quiz.load())]}
  return true
 }catch(e){if(!files)throw e;console.error(new Date().toISOString(),'ReviewLab build failed:',e.message.split('\n').slice(0,4).join(' | '));return false}
}
build()
function validate(g){
 if(!Array.isArray(g.scores)||g.scores.length!==5||![30,20,25,15,10].every((n,i)=>Number.isInteger(g.scores[i])&&g.scores[i]>=0&&g.scores[i]<=n)||typeof g.solved!=='boolean'||!['solution','interview'].every(k=>typeof g[k]==='string'&&g[k].trim())||!(typeof g.feedback==='string'&&g.feedback.trim()||g.feedback?.vi?.trim?.()&&g.feedback?.en?.trim?.()))throw Error()
 return {...g,total:g.scores.reduce((a,b)=>a+b,0)}
}
async function localGrade(data,engine,system){
 const p=JSON.parse(read(path.join(require('os').homedir(),'.config/opencode/opencode.json'))).provider.basalt
 const {baseURL,apiKey}=p.options
 const url=new URL(baseURL.replace(/\/$/,'')+'/chat/completions')
 if(!['127.0.0.1','localhost'].includes(url.hostname))throw Error()
 await engine.ensure(url,apiKey)
 const r=await fetch(url,{method:'POST',redirect:'error',signal:AbortSignal.any([engine.signal,AbortSignal.timeout(180000)]),headers:{'Content-Type':'application/json',Authorization:'Bearer '+apiKey},body:JSON.stringify({
 model:p.models['qwen4-basalt-256k'].id||'qwen4-basalt-256k',messages:[{role:'system',content:system},{role:'user',content:JSON.stringify(data)}]})})
 if(!r.ok)throw Error('Basalt HTTP '+r.status)
 const s=(await r.json()).choices[0].message.content.replace(/<think>[\s\S]*?<\/think>/g,'')
 return JSON.parse(s.slice(s.indexOf('{'),s.lastIndexOf('}')+1))
}
function start(port,review,autoClose=false){
 const engine=require('./basalt.cjs')()
 review??=data=>require('./grader.cjs').grade(data,engine,localGrade)
 const shutdown=()=>{engine.stop();server.close()}
 let tabs=0,timer,grading=0,restartQueued=false
 // Exit code 75 asks launch.cjs to respawn us; wait for in-flight grading so results aren't lost.
 const maybeRestart=()=>{if(!restartQueued||grading)return;console.error(new Date().toISOString(),'ReviewLab: backend changed, restarting');shutdown();setTimeout(()=>process.exit(75),100)}
 const clients=new Set(),broadcast=(event,data)=>{for(const c of clients)c.write('event: '+event+'\ndata: '+data+'\n\n')}
 const server=http.createServer(async(req,res)=>{
 const send=(status,data,type='application/json')=>{res.writeHead(status,{'Content-Type':type+'; charset=utf-8','X-Content-Type-Options':'nosniff','Cache-Control':'no-store'});res.end(data)}
 const host='127.0.0.1:'+req.socket.localPort
 if(req.headers.host!==host)return send(403)
 const url=new URL(req.url,'http://'+host).pathname
 if(req.method==='GET'&&url==='/session'){
   if(!autoClose)return send(204)
   clearTimeout(timer)
   tabs++
   res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-store'})
   res.write('event: hello\ndata: '+version+'\n\n')
   clients.add(res)
   res.once('close',()=>{
     clients.delete(res)
     if(--tabs===0)timer=setTimeout(shutdown,5000)
   })
   return
 }
 if(req.method==='GET'&&Object.hasOwn(files,url)){const [type,data]=files[url];return send(200,data,type)}
 if(req.method!=='POST'||req.url!=='/grade'||req.headers.origin!=='http://'+host||req.headers['content-type']!=='application/json')return send(404)
 try{
 let body=''
 req.setEncoding('utf8')
 for await(const chunk of req){body+=chunk;if(body.length>80000)return send(413)}
 const {id,code='',notes='',lang}=JSON.parse(body),exercise=items[id-1]
 if(!exercise||typeof code!=='string'||typeof notes!=='string')return send(400)
 const edited=code.trim()&&code.replace(/\r\n/g,'\n').trim()!==exercise.code.replace(/\r\n/g,'\n').trim()
 if(!edited&&!notes.trim())return send(400)
 const ref=refs.get(exercise.id)
 grading++
 try{
  const graded=await review({lang:lang==="en"?"en":"vi",exercise:{title:exercise.titleEn,level:exercise.level,lang:exercise.lang,topic:exercise.topic,requirements:exercise.requirements,code:exercise.code},criteria:exercise.criteria,...(ref?{reference:{code:ref.code,notes:ref.notes}}:{}),...(edited?{code}:{}),notes})
  // With a reference answer the AI only scores; the stored code (normal + short) and review notes replace anything it returned.
  send(200,JSON.stringify(validate(ref?{...graded,solution:ref.code,solutionShort:ref.short,interview:ref.notes}:graded)))
 }
 finally{grading--;setImmediate(maybeRestart)}
 }catch(e){console.error('ReviewLab grade:',e.name,e.cause?.code||e.message.slice(0,80));send(502,JSON.stringify({provider:e.provider}))}
 }).listen(port,'127.0.0.1')
 server.on('error',e=>{console.error(new Date().toISOString(),'ReviewLab server:',e.message);process.exit(1)})
 let watcher
 if(autoClose){
  timer=setTimeout(shutdown,60000)
  // Live reload: rebundle frontend changes and tell open tabs; restart the process for backend changes.
  const changed=new Set();let debounce
  const onChange=prefix=>(_,name)=>{
   if(!name)return
   name=prefix+name
   if(!(frontend.has(name)||backend.has(name)||name.startsWith('lessons-advanced/')&&name.endsWith('.cjs')||name.startsWith('results/')&&name.endsWith('.txt')||name.startsWith('quiz/')&&name.endsWith('.json')))return
   changed.add(name);clearTimeout(debounce)
   debounce=setTimeout(()=>{
    const names=[...changed];changed.clear()
    if(names.some(n=>!frontend.has(n))){
     if(process.env.REVIEWLAB_SUPERVISED){restartQueued=true;maybeRestart()}
     else console.error('ReviewLab: backend changed; restart the server to apply')
     return
    }
    if(!build())return
    if(names.every(n=>n==='style.css'))broadcast('css',++cssVersion)
    else{version=Date.now().toString(36);broadcast('reload',version)}
   },150)
  }
  watcher=[fs.watch(dir,onChange('')),fs.existsSync(advancedDir)&&fs.watch(advancedDir,onChange('lessons-advanced/')),fs.existsSync(resultsDir)&&fs.watch(resultsDir,onChange('results/')),fs.existsSync(quizDir)&&fs.watch(quizDir,onChange('quiz/'))].filter(Boolean)
 }
 const cleanup=()=>{clearTimeout(timer);watcher?.forEach(w=>w.close());engine.stop();process.off('exit',cleanup);process.off('SIGINT',shutdown);process.off('SIGTERM',shutdown)}
 process.once('exit',cleanup)
 process.once('SIGINT',shutdown)
 process.once('SIGTERM',shutdown)
 server.once('close',cleanup)
 return server
}
start.items=items
start.refs=refs
start.references=references
module.exports=start
if(require.main===module)start(Number(process.env.REVIEWLAB_PORT)||3210,undefined,true)

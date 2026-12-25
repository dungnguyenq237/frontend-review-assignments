const {spawn,spawnSync}=require('node:child_process')
const {join}=require('node:path')
const {setTimeout:wait}=require('node:timers/promises')
const cwd=join(require('node:os').homedir(),'Documents/AI/Runtime/Basalt-Bundle')
const exe=join(cwd,'Basalt/basalt-v0.8.0-windows-x64/bin/basalt.exe')
const args=['serve','Basalt/Qwen4-35B-A3B-STQ-2.750bpw-12GB.basalt',
 '--alias','qwen4-basalt-256k','--host','127.0.0.1','--port','8081',
 '--kv','nvfp4','--max-context','262144','--ple-io','direct','--vision','off','--reasoning-effort','none']

module.exports=function basalt(){
 const controller=new AbortController()
 const {signal}=controller
 let child,pending
 function stopTree(){
  if(!child?.pid||child.exitCode!==null)return
  // The CLI starts a Python API server and a separate GPU worker.
  const result=spawnSync(join(process.env.SystemRoot,'System32/taskkill.exe'),
   ['/PID',String(child.pid),'/T','/F'],{windowsHide:true,timeout:10000})
  if(result.status!==0)console.error('Basalt shutdown failed',result.stderr?.toString())
 }
 async function ready(url,key){
  const deadline=Date.now()+600000
  let failure
  while(Date.now()<deadline){
   signal.throwIfAborted()
   try{
    const r=await fetch(new URL('/v1/models',url),{
     headers:{Authorization:'Bearer '+key},redirect:'error',
     signal:AbortSignal.any([signal,AbortSignal.timeout(3000)])})
    if(r.ok){
     const models=(await r.json()).data
     if(models.some(m=>m.id===args[3]&&!["loading","starting"].includes(m.status?.value)))return
    }else await r.body?.cancel()
    if(!r.ok&&r.status<500)throw Error('Basalt models HTTP '+r.status)
   }catch(e){
    signal.throwIfAborted()
    if(e.cause?.code==='ECONNREFUSED'&&!child&&!failure){
     if(url.origin!=='http://127.0.0.1:8081')throw e
     const env={...process.env}
     const name=Object.keys(env).find(k=>k.toLowerCase()==='path')||'Path'
     env[name]=[join(cwd,'Strata'),join(cwd,'Basalt/venv/Scripts'),env[name]].join(';')
     const proc=child=spawn(exe,args,{cwd,env,windowsHide:true,stdio:'ignore'})
     proc.once('error',err=>{failure=err;child=null})
     proc.once('exit',code=>{failure=Error('Basalt exited '+code);child=null})
    }else if(!e.cause&&e.name!=='TimeoutError')throw e
   }
   if(failure)throw failure
   await wait(500,undefined,{signal})
  }
  stopTree()
  throw Error('Basalt startup timed out')
 }
 return {signal,ensure(url,key){
  return pending??=ready(url,key).finally(()=>{pending=null})
 },stop(){if(!signal.aborted){controller.abort();stopTree()}}}
}

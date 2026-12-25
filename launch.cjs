// Starts ReviewLab without a console window (run via launch.vbs) and opens it in the browser.
// Supervises server.cjs: exit code 75 = backend code changed, respawn; any other exit = done
// (the server shuts itself down a few seconds after the last tab closes).
const {spawn}=require('node:child_process')
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const port=Number(process.env.REVIEWLAB_PORT)||3210,url=`http://127.0.0.1:${port}/`
const chrome='C:/Program Files/Google/Chrome/Application/chrome.exe'
process.chdir(__dirname)
const logDir=path.join(process.env.LOCALAPPDATA||os.tmpdir(),'ReviewLab'),logFile=path.join(logDir,'server.log')
fs.mkdirSync(logDir,{recursive:true})
try{if(fs.statSync(logFile).size>1e6)fs.truncateSync(logFile)}catch{}
const log=fs.openSync(logFile,'a')
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
async function running(){
  const response=await fetch(url).catch(()=>null)
  if(!response)return false
  if(!(await response.text()).includes('<title>ReviewLab'))throw Error(`Port ${port} is busy`)
  return true
}
function open(){
  if(process.env.REVIEWLAB_NO_BROWSER)return
  const [file,args]=fs.existsSync(chrome)?[chrome,[url]]:['explorer.exe',[url]]
  spawn(file,args,{detached:true,stdio:'ignore',windowsHide:false}).unref()
}
function serve(){
  const child=spawn(process.execPath,[path.join(__dirname,'server.cjs')],{stdio:['ignore',log,log],windowsHide:true,env:{...process.env,REVIEWLAB_SUPERVISED:'1'}})
  return new Promise(resolve=>{child.on('exit',code=>resolve(code));child.on('error',()=>resolve(1))})
}
async function main(){
  if(await running())return open()
  for(let first=true;;first=false){
    let exited=false
    const done=serve().then(code=>(exited=true,code))
    if(first){
      for(let i=0;i<150&&!exited&&!(await running());i++)await sleep(100)
      if(!exited)open()
    }
    const code=await done
    if(code!==75)return
    await sleep(200)
  }
}
main().catch(error=>{fs.writeSync(log,new Date().toISOString()+' ReviewLab launch: '+error.message+'\n');process.exitCode=1})

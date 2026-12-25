const assert=require('node:assert/strict')
const start=require('./server.cjs')
const {grade}=require('./grader.cjs')
const notes=`For this one , I dont really now the syntax , So I'll write the issues instead of write actual code to fix this 
- save function have no typed
- create an internal handleSubmit 
- create loading internal state , or if we using tanstack we can using useMutate will also have loading state there
- Inside handleSubmit we will have 
+ control loading state ( if using useState )
+ handle success/error cases from save function
+ adding noti/alert when success/error 
- when mutating should control the button Save with disabled prop to prevent concurrent submit`

// Capture the grading input without launching a provider.
let prompt
const server=start(0,data=>grade(data,{},null,async(_,input)=>{
 prompt=input
 return JSON.stringify({solved:false,feedback:'partial',plan:'check handlers',solution:'example',interview:'review',
  issues:[{title:'Concurrency',evidence:'disabled',improve:'guard',scores:[30,15,20,15,10]},
          {title:'Duplicate handlers',evidence:'missed',improve:'single handler',scores:[0,0,0,0,0]}]})
}))
server.once('listening',async()=>{
 try{
  const origin='http://127.0.0.1:'+server.address().port
  const {code}= (await (await fetch(origin+'/lessons')).json())[1]
  const submit=body=>fetch(origin+'/grade',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify({id:2,...body})})
  for(const input of [{code,notes},{notes},{code:'',notes}]){
   const r=await submit(input)
   assert.equal(r.status,200)
   const data=JSON.parse(prompt.split('\n').at(-1))
   assert.equal(data.exercise.code,code)
   assert.equal(data.notes,notes)
   assert.equal(Object.hasOwn(data,'code'),false)
   assert.match(prompt,/Notes alone can earn 100/)
   assert.match(data.criteria,/independently of duplicate handlers/)
  }
  assert.equal((await submit({code,notes:' '})).status,400)
  const edit=code.replace(' onClick={save}','')
  assert.equal((await submit({code:edit})).status,200)
  assert.equal(JSON.parse(prompt.split('\n').at(-1)).code,edit)
  console.log('Review submissions PASS')
 }finally{server.close()}
})

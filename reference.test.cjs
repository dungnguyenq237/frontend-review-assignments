// Lessons with a reference result are graded against it: the AI only scores, the stored answer is attached verbatim.
const assert=require('node:assert/strict')
const start=require('./server.cjs'),{grade}=require('./grader.cjs')
let prompt
const issue={title:'t',evidence:'e',improve:'i',scores:[30,20,25,15,10]}
const server=start(0,data=>grade(data,{},null,async(_,input)=>{
 prompt=input
 return JSON.stringify({solved:true,feedback:'ok',plan:'p',issues:[issue],solution:'AI SOLUTION',interview:'AI NOTES'})
}))
server.once('listening',async()=>{
 try{
  const origin='http://127.0.0.1:'+server.address().port
  const submit=id=>fetch(origin+'/grade',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify({id,notes:'review'})}).then(r=>r.json())
  const withRef=[...start.refs.keys()][0]
  assert(withRef,'no reference results loaded')
  assert.equal(start.refs.has(1),false)
  const ref=start.refs.get(withRef),g=await submit(withRef)
  const system=prompt.slice(0,prompt.lastIndexOf('\n{'))
  assert.equal(JSON.parse(prompt.split('\n').at(-1)).reference.code,ref.code)
  assert.match(system,/A reference answer is provided/)
  assert.doesNotMatch(system,/"solution":/)
  assert.equal(g.solution,ref.code)
  assert.equal(g.solutionShort,ref.short)
  assert.equal(g.interview,ref.notes)
  assert.equal(g.total,100)
  const plain=await submit(1)
  assert.equal(Object.hasOwn(JSON.parse(prompt.split('\n').at(-1)),'reference'),false)
  assert.match(prompt,/"solution":"concise corrected source code"/)
  assert.equal(plain.solution,'AI SOLUTION')
  assert.equal(Object.hasOwn(plain,'solutionShort'),false)
  // Reference answers must not leak to the browser before grading.
  assert.doesNotMatch(JSON.stringify(start.items),/solutionShort/)
  const all=await (await fetch(origin+'/references')).json()
  assert.equal(all[withRef].solution,ref.code)
  assert.equal(all[withRef].solutionShort,ref.short)
  assert.equal(all[withRef].interview,ref.notes)
  assert.equal(start.items[withRef-1].hasRef,true)
  assert.equal(Object.keys(all).length,start.refs.size)
  console.log('Reference PASS')
 }finally{server.close()}
})

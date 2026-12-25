const {grade,normalize}=require('./grader.cjs')
const assert=require('node:assert/strict')
const issue={title:'Boundary',evidence:'missing',improve:'add test',scores:[30,20,25,15,10]}
const report={feedback:'ok',issues:[issue,{...issue,scores:[10,10,5,5,0]}],plan:'check zero'}
assert.deepEqual(normalize(report).scores,[20,15,15,10,5])
assert.throws(()=>normalize({...report,issues:[{...issue,scores:[31,20,25,15,10]}]}))
;(async()=>{
 const order=['Astra 6.3 Low','Sonnet 5.5 Low','Basalt']
 for(let i=0;i<3;i++){
  const calls=[]
  const result=await grade({}, {},async()=>{calls.push('Basalt');return report},async provider=>{
   calls.push(provider)
   if(calls.length<=i)throw Object.assign(Error(),{quota:true})
   return JSON.stringify(report)
  })
  assert.equal(result.provider,order[i])
  assert.deepEqual(calls,order.slice(0,i+1))
 }
 await assert.rejects(grade({}, {},()=>report,async()=>{throw Error('login')}),/login/)
 console.log('Grader PASS')
})()

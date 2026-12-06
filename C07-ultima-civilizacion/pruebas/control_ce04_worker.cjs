'use strict';
(function protocolTest(){
 const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{Worker}=require('node:worker_threads');
 const dist=path.join(__dirname,'../dist'),src=fs.readFileSync(path.join(dist,'worker.js'),'utf8'),m=require('./motor.cjs');
 const html=fs.readFileSync(path.join(dist,'autonomo.html'),'utf8'),standalone=vm.runInNewContext(html.match(/const WORKER_SOURCE=(.*?);\/\/ R10/s)[1]);assert.equal(standalone,src);
 const json=JSON.stringify,eq=(a,b,msg)=>assert.equal(json(a),json(b),msg);
 function local(){
  let messages=[];const ctx=vm.createContext({self:{postMessage:x=>messages.push(structuredClone(x))}});
  vm.runInContext(src,ctx);
  return {send(data){messages=[];ctx.self.onmessage({data:structuredClone(data)});assert.equal(messages.length,1,'one response per message');return messages[0];},snapshot(){return vm.runInContext('JSON.stringify({state,ratings})',ctx);}};
 }
 function remote(source){
  const w=new Worker("const {parentPort}=require('node:worker_threads');globalThis.self={postMessage:m=>parentPort.postMessage(m)};\n"+source+"\nparentPort.on('message',data=>self.onmessage({data}));",{eval:true});
  return {w,send(data){return new Promise((resolve,reject)=>{const cleanup=()=>{clearTimeout(timer);w.off('message',onMessage);w.off('error',onError);};const onMessage=x=>{cleanup();resolve(x);},onError=x=>{cleanup();reject(x);};const timer=setTimeout(()=>{cleanup();reject(Error('Worker response timeout'));},10000);w.once('message',onMessage);w.once('error',onError);w.postMessage(data);});}};
 }
 return (async()=>{
 let commands=0,rejected=0,queries=0,cycles=0,resets=0,cloneChecks=0;
 for(const seed of [42,43,44]){
  const a=local(),b=remote(standalone),c=remote(src);
  try{
   async function send(data,expected,preserve=false){
    const before=a.snapshot(),x=a.send(data),y=await b.send(data),z=await c.send(data);eq(x,y,'standalone vs local');eq(y,z,'standalone vs web');assert.equal(x.type,expected,json(x));commands++;
    if(expected==='error')rejected++;
    if(preserve){assert.equal(a.snapshot(),before,'message cannot mutate state or ratings');queries++;}
    return x;
   }
   for(const data of [null,[],{}, {type:'unknown'},{type:'tick'},{type:'action',action:'farm',id:0},{type:'forecast',id:0,action:'farm'},{type:'export'},{type:'rate',values:{Claridad:5}}])await send(data,'error',true);
   const init={type:'init',seed,settlementMode:true,completeMode:true,expansionPolicy:'off',mortalityProfile:'standard',difficulty:'normal'};
   let x=await send(init,'state');const direct=m.newWorld(seed,'settlement','off','standard','normal',true,true,true,true);eq(x.view,m.view(direct),'same engine initial view');
   const owner=x.view.controlledOwnerId,own=x.view.cells.find(z=>z.ownerId===owner&&z.pop>0),foreign=x.view.cells.find(z=>z.ownerId!==owner&&z.pop>0);
   for(const data of [{type:'unknown'},{type:'init',seed:'42'},{type:'init',seed:-1},{type:'init',seed:4294967296},{type:'init',seed:1.5},{type:'init',seed:42,completeMode:'false'},{type:'init',seed:42,completeMode:true},{type:'action',action:'__proto__',id:own.id},{type:'action',action:'constructor',id:own.id},{type:'action',action:null,id:own.id},{type:'action',action:'farm',id:foreign.id,actorId:foreign.ownerId},{type:'action',action:'finishGame',id:null},{type:'rate',values:{Claridad:6}},{type:'rate',values:[]},{type:'rate',values:{Claridad:4},comment:123}])await send(data,'error',true);
   x=await send({type:'action',action:'chooseOrientation',id:'agricultural.intensive'},'state');m.action(direct,'chooseOrientation','agricultural.intensive');eq(x.view,m.view(direct));
   const before=a.snapshot();x.view.cells[0].pop=999999;assert.equal(a.snapshot(),before,'outbound view is cloned');cloneChecks++;
   const q=await send({type:'forecast',id:own.id,action:'farm',sizeTier:'small'},'forecast',true);eq(q.data,m.forecast(direct,own.id,'farm','small'));
   const out=await send({type:'export'},'export',true);assert.equal(out.data.seed,seed);assert.equal(out.data.ratings.length,0);
   await send({type:'rate',values:{Claridad:5,Justicia:null},comment:'fixture'},'state');assert.equal(JSON.parse(a.snapshot()).ratings.length,1);eq(JSON.parse(a.snapshot()).state,direct,'rating does not change physical state');
   for(let t=0;t<12;t++){x=await send({type:'tick'},'state');m.cycle(direct);eq(x.view,m.view(direct),'worker vs direct tick');eq(JSON.parse(a.snapshot()).state,direct,'full state parity');cycles++;}
   const exported=await send({type:'export'},'export',true);assert.equal(exported.data.ratings.length,1);assert.equal(exported.data.history.at(-1).turn,12);
   await send(init,'state');assert.equal(JSON.parse(a.snapshot()).ratings.length,0);eq(JSON.parse(a.snapshot()).state,m.newWorld(seed,'settlement','off','standard','normal',true,true,true,true),'explicit init resets exact state');resets++;
  }finally{await Promise.all([b.w.terminate(),c.w.terminate()]);}
 }
 assert.equal(cycles,36);assert.equal(rejected,72);assert.equal(resets,3);
 const result={commands,rejected,nonMutatingQueriesAndRejections:queries,cycles,resets,cloneChecks,scope:'actual Node worker_threads adapter and VM state inspection, not a real browser'};
 fs.writeFileSync(path.join(dist,'ce04_worker_evidence.json'),JSON.stringify(result,null,2));console.log(JSON.stringify({ce04WorkerProtocol:result}));
 })().catch(e=>{console.error(e);process.exitCode=1;});
})();

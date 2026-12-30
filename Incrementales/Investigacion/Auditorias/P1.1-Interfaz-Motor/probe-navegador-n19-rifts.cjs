// C6C.5 real N19 class and actual provider; disposable states, no tick/drain or save.
module.exports=async function n19(browser,scenario){
 const cases=[
 ["I51","N19 exhaustive actual five-rift toggle matrix and notification DOM","matrix"],
 ["I52","N19 normal toggle sequence, direct authority vs display guards","sequence"],
 ["I53","N19 repeated rejection, deferred provider and unchanged rejection decision","repeated"],
 ["I54","N19 exception propagation and missing container with committed state unchanged","fault"]];
 for(const [id,title,kind] of cases)await scenario(browser,id,title,async page=>page.evaluate(kind=>{
  GameIntervals.stop();player.auto.autobuyersOn=false;player.options.offlineProgress=false;
  const ok=(v,m)=>{if(!v)throw Error(m);};
  const same=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),m+": "+JSON.stringify(a)+" != "+JSON.stringify(b));
  const keys=["vacuum","decay","chaos","recursion","paradox"],all=PelleRifts.all;
  same(all.map(r=>r.config.key),keys,"actual rift keys/order");
  const states=player.celestials.pelle.rifts,notify=GameUI.notify,container=document.getElementById("notification-container");
  ok(container instanceof HTMLElement,"actual DOM");container.replaceChildren();
  const message="You can only have 2 rifts active at the same time!";
  const flags=()=>keys.map(k=>states[k].active);
  const maskOf=()=>flags().reduce((m,v,i)=>m|(v?1<<i:0),0);
  const count=m=>keys.filter((_,i)=>m&(1<<i)).length;
  const serial=()=>JSON.stringify(player,GameSaveSerializer.jsonConverter);
  const snap=()=>({mask:maskOf(),flags:flags(),fills:keys.map(k=>states[k].fill.toString()),reduced:keys.map(k=>states[k].reducedTo),
   spent:states.decay.percentageSpent,resources:{ip:Currency.infinityPoints.value.toString(),replicanti:Currency.replicanti.value.toString(),ep:Currency.eternityPoints.value.toString(),dt:Currency.dilatedTime.value.toString(),decay:PelleRifts.decay.percentage}});
  const dom=()=>Array.from(container.children).map(n=>({text:n.textContent,classes:Array.from(n.classList),tag:n.tagName,children:n.childElementCount}));
  const errorDOM={text:message,classes:["o-notification","o-notification--error","a-notification--enter"],tag:"DIV",children:0};
  const timer=window.setTimeout,update=GameUI.update,dispatch=GameUI.dispatch,oldError=notify.error,oldAppend=container.appendChild,oldId=container.id,initial=GameUI.initialized;
  const trace=[],notices=[],queue=[];let now=0,seq=0,uiCalls=0,fail=null,stubReturn=null;
  window.setTimeout=(fn,delay,...args)=>{ok(typeof fn==="function","timer");trace.push({at:now,delay});queue.push({fn,args,at:now+Number(delay),seq:seq++});return seq;};
  const advance=to=>{ok(to>=now,"time");while(true){queue.sort((a,b)=>a.at-b.at||a.seq-b.seq);if(!queue.length||queue[0].at>to)break;const t=queue.shift();now=t.at;t.fn(...t.args);}now=to;};
  GameUI.update=function(){uiCalls++;return update.call(this);};GameUI.dispatch=function(...args){uiCalls++;return dispatch.apply(this,args);};
  notify.error=function(...args){ok(this===notify,"live notify receiver");notices.push({args,mask:maskOf(),at:now});if(fail)throw fail;const result=oldError.apply(this,args);return stubReturn===null?result:stubReturn;};
  const setMask=m=>{for(let i=0;i<5;i++)states[keys[i]].active=Boolean(m&(1<<i));};
  const fixture=m=>{
   ok(queue.length===0,"fixture pending timer");container.replaceChildren();trace.length=0;notices.length=0;now=0;uiCalls=0;
   GameUI.initialized=true;player.celestials.pelle.doomed=true;player.celestials.pelle.progressBits=62;
   player.celestials.pelle.galaxyGenerator.unlocked=false;
   keys.forEach((k,i)=>{states[k].fill=k==="chaos"?0.5:new Decimal(i+2);states[k].reducedTo=0.8;});
   states.decay.fill=new Decimal("1e1000");states.decay.percentageSpent=0.125;
   player.infinityPoints=new Decimal("1e120");player.replicanti.amount=new Decimal("1e250");player.eternityPoints=new Decimal("1e80");player.dilation.dilatedTime=new Decimal("1e60");
   setMask(m);ok(all.every(r=>r.canBeApplied),"strike fixture");
   const f=snap();ok(f.resources.ip==="1e+120"&&f.resources.replicanti==="1e+250"&&f.resources.ep==="1e+80"&&f.resources.dt==="1e+60"&&f.spent===0.125,"nonzero resource fixture");
  };
  const evaluate=(i)=>{
   const before=snap(),beforeSerial=serial(),expected=JSON.parse(beforeSerial),old=before.flags[i],blocked=!old&&count(before.mask)===2;
   const beforeNotices=notices.length,beforeTrace=trace.length,beforeDOM=dom().length,at=now;
   const result=all[i].toggle();ok(result===undefined,"toggle return");
   if(!blocked)expected.celestials.pelle.rifts[keys[i]].active=!old;
   ok(serial()===JSON.stringify(expected),"serialized state differs beyond allowed flag");
   const after=snap(),added=notices.slice(beforeNotices),scheduled=trace.slice(beforeTrace),nodes=dom().slice(beforeDOM);
   if(blocked){
    same(added,[{args:[message],mask:before.mask,at}],"notice argument/order/receiver");if(GameUI.initialized){same(nodes,[errorDOM],"actual DOM");same(scheduled,[{at,delay:500},{at,delay:2000}],"provider schedule");}else{same(nodes,[],"deferred DOM");same(scheduled,[{at,delay:500}],"retry timer");}
   }else{same(added,[],"permitted branch notify");same(nodes,[],"permitted branch DOM");same(scheduled,[],"permitted branch timers");}
   ok(uiCalls===0,"unexpected UI update/dispatch");return {target:keys[i],before,after,blocked,notice:added,dom:nodes,timers:scheduled,stateExact:true,returned:"undefined"};
  };
  try{
   if(kind==="matrix"){
    const observed=[],counts={rejected:0,activated:0,deactivated:0,aboveLimit:0};
    for(let m=0;m<32;m++)for(let i=0;i<5;i++){
     fixture(m);const v=evaluate(i);observed.push(v);
     if(v.blocked){counts.rejected++;advance(500);same(dom()[0].classes,["o-notification","o-notification--error"],"enter finished");advance(2000);same(dom()[0].classes,["o-notification","o-notification--error","a-notification--leave"],"leave");advance(2500);same(dom(),[],"removed");}
     else if(v.before.flags[i])counts.deactivated++;else{counts.activated++;if(count(m)>2)counts.aboveLimit++;}
    }
    same(counts,{rejected:30,activated:50,deactivated:80,aboveLimit:25},"matrix counts");
    return {counts,cases:observed,uiCalls:0};
   }
   if(kind==="sequence"){
    fixture(0);const sequence=[];
    for(const i of [0,1,2,0,2,2,1]){sequence.push(evaluate(i));if(queue.length){advance(now+2500);same(dom(),[],"removal");}}
    fixture(0);player.celestials.pelle.progressBits=0;player.celestials.pelle.doomed=false;states.chaos.fill=10;states.chaos.reducedTo=1;
    ok(!all[2].canBeApplied&&all[2].isMaxed,"direct max/locked fixture");
    const direct=evaluate(2);ok(direct.after.flags[2],"direct toggle ignores UI guard");
    return {sequence,directMaxedLocked:direct,uiCalls:0};
   }
   if(kind==="repeated"){
    fixture(3);stubReturn={sentinel:true};const first=evaluate(2),second=evaluate(2);
    same(dom(),[errorDOM,errorDOM],"duplicate rejection distinct nodes");
    ok(container.children[0]!==container.children[1],"nodes distinct");advance(2500);same(dom(),[],"duplicate removal");
    fixture(3);stubReturn=null;GameUI.initialized=false;const deferred=evaluate(2);
    advance(500);same(dom(),[],"retry while uninitialized");
    // A later permitted state must not re-evaluate an earlier rejected action.
    setMask(1);const changedState=serial();GameUI.initialized=true;advance(1000);
    same(dom(),[errorDOM],"old notification delivered");ok(serial()===changedState&&notices.length===1,"no later engine re-evaluation");
    const delivered=dom();advance(3500);same(dom(),[],"delayed removal");
    return {first,second,deferred,delivered,trace,flagsAfterRetry:flags(),unchangedAfterRetry:serial()===changedState,uiCalls:0};
   }
   fixture(3);const before=snap(),serialBefore=serial(),err=Error("N19 sentinel");
   fail=err;let sync=false;try{all[2].toggle();}catch(e){sync=e===err;}
   ok(sync&&serial()===serialBefore&&notices.length===1&&!queue.length,"same exception/state");
   const thrown=notices.slice();fail=null;notices.length=0;
   const appendErr=Error("append sentinel");container.appendChild=function(){throw appendErr;};let append=false;
   try{all[2].toggle();}catch(e){append=e===appendErr;}
   ok(append&&serial()===serialBefore&&notices.length===1&&!queue.length,"append exception/state");container.appendChild=oldAppend;notices.length=0;
   container.id="notification-container-removed-n19";let missing=false;try{all[2].toggle();}catch(e){missing=e instanceof TypeError;}
   ok(missing&&serial()===serialBefore&&notices.length===1&&!queue.length,"missing exception/state");
   const allowed=evaluate(0);ok(!allowed.blocked&&!allowed.after.flags[0],"permitted no provider access");
   return {before,thrown,sync,append,missing,allowed,uiCalls:0};
  }finally{notify.error=oldError;container.id=oldId;container.appendChild=oldAppend;container.replaceChildren();window.setTimeout=timer;GameUI.update=update;GameUI.dispatch=dispatch;GameUI.initialized=initial;}
 },kind));
};

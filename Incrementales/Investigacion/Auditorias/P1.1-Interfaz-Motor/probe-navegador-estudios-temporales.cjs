// Package A: actual planner, purchases, cache, currency and DOM on disposable browser.
module.exports=async function studies(browser,scenario){
 for(const [id,title,kind] of [
  ["I59","N10 N11 early partial plans and actual purchase facade","early"],
  ["I60","N09 early second-path warning and deduplication","earlySecond"],
  ["I61","N09 late warning after real study 201 commits","lateSecond"],
  ["I62","N09 N10 N11 synchronous exception and partial commitment","fault"],
  ["I63","Time study path choices, affordability and EC11/12 guards","paths"]
 ])await scenario(browser,id,title,async page=>page.evaluate(kind=>{
  GameIntervals.stop();player.auto.autobuyersOn=false;player.options.offlineProgress=false;
  const ok=(x,m)=>{if(!x)throw Error(m);},same=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),m+": "+JSON.stringify(a)+" != "+JSON.stringify(b));
  ok(typeof buyStudiesUntil==="function","actual planner exported");
  const dim="You haven't selected a preferred Dimension path.",second="You haven't selected a second preferred Dimension path.",pace="You haven't selected a preferred Pace path.";
  const range=(a,b)=>Array.from({length:Math.max(0,b-a+1)},(_,i)=>a+i);
  const head=id=>[id,...range(11,Math.min(Math.floor(id/10)*10-1,70)),id];
  const notice=GameUI.notify,container=document.getElementById("notification-container");
  ok(container instanceof HTMLElement,"real DOM");
  const old={error:notice.error,timer:window.setTimeout,commit:TimeStudyTree.commitToGameState,purchase:NormalTimeStudyState.prototype.purchase,initialized:GameUI.initialized};
  let trace=[],timers=[],queue=[],now=0,seq=0,depth=0,fail=false,observe=false;
  const sentinel=Error("study notice sentinel");
  const serial=()=>JSON.stringify(player,GameSaveSerializer.jsonConverter);
  const snap=()=>{const t=GameCache.currentStudyTree.value;return {studies:[...player.timestudy.studies],tt:Currency.timeTheorems.value.toString(),maxTT:player.timestudy.maxTheorem.toString(),st:player.celestials.v.STSpent,maxStudies:player.requirementChecks.reality.maxStudies,dimension:[...TimeStudy.preferredPaths.dimension.path],pace:TimeStudy.preferredPaths.pace.path,tree:{allowed:t.allowedDimPathCount,current:t.currDimPathCount,pace:[...t.pacePaths]}};};
  const dom=()=>Array.from(container.children).map(x=>({text:x.textContent,classes:Array.from(x.classList)}));
  const domOf=(m)=>({text:m,classes:["o-notification","o-notification--error","a-notification--enter"]});
  const advance=to=>{while(true){queue.sort((a,b)=>a.at-b.at||a.seq-b.seq);if(!queue.length||queue[0].at>to)break;let t=queue.shift();now=t.at;t.fn(...t.args);}now=to;};
  window.setTimeout=function(fn,delay,...args){if(!observe)return old.timer.call(window,fn,delay,...args);timers.push({at:now,delay});queue.push({fn,args,at:now+Number(delay),seq:seq++});return seq;};
  notice.error=function(...args){ok(this===notice,"provider receiver");trace.push({type:"notice",args,state:snap()});if(fail)throw sentinel;return old.error.apply(this,args);};
  TimeStudyTree.commitToGameState=function(...args){
   const root=observe&&depth===0;
   const list=args[0].map(x=>typeof x==="number"?x:x.id);
   if(root)trace.push({type:"commitStart",list,state:snap()});
   depth++;try{return old.commit.apply(this,args);}finally{depth--;if(root)trace.push({type:"commitEnd",state:snap()});}
  };
  NormalTimeStudyState.prototype.purchase=function(...args){let before,stCost;if(observe){before=Currency.timeTheorems.value.toString();stCost=this.costsST()?this.STCost:0;}
   const result=old.purchase.apply(this,args);if(observe&&result){trace.push({type:"purchase",id:this.id,cost:this.cost,stCost,before,after:Currency.timeTheorems.value.toString()});}return result;};
  const fixture=({stage="empty",dp=[],pp=0,funds=100000,vFull=false}={})=>{
   ok(queue.length===0,"pending notification timers");observe=false;trace=[];timers=[];now=0;fail=false;container.replaceChildren();GameUI.initialized=true;
   player.celestials.pelle.doomed=false;player.celestials.enslaved.run=false;
   player.challenge.eternity.unlocked=0;player.challenge.eternity.current=0;
   player.eternityChalls={eterc1:1,eterc2:1,eterc3:1,eterc5:1,eterc10:1};
   player.celestials.v.runUnlocks=vFull?[6,6,6,6,6,6,5,5,5]:[0,0,0,0,0,0,0,0,0];V.updateTotalRunUnlocks();ok(V.isFullyCompleted===vFull,"V completion fixture");
   player.timestudy.studies=[];player.celestials.v.STSpent=0;player.requirementChecks.reality.maxStudies=0;
   TimeStudy.preferredPaths.dimension.path=dp;TimeStudy.preferredPaths.pace.path=pp;
   GameCache.timeStudies.invalidate();GameCache.currentStudyTree.invalidate();Currency.timeTheorems.value=new Decimal(100000);
   const pre=range(11,70),d=[71,81,91,101,111],p=[121,131,141],late=[151,161,162,171,181,191,192,193];
   if(stage!=="empty"){const ids=[...pre,...d,...(["pace","pre201","201"].includes(stage)?p:[]),...(["pre201","201"].includes(stage)?late:[]),...(stage==="201"?[201]:[])];TimeStudyTree.commitToGameState(ids);}
   if(stage!=="empty")ok(TimeStudy(111).isBought&&GameCache.currentStudyTree.value.currDimPathCount===1,"fixture dimension actual");
   if(["pace","pre201","201"].includes(stage))ok(TimeStudy(141).isBought,"fixture pace actual");
   if(["pre201","201"].includes(stage))ok(TimeStudy(192).isBought,"fixture pre-201 actual");
   if(stage==="201")ok(TimeStudy(201).isBought&&GameCache.currentStudyTree.value.allowedDimPathCount===2,"fixture actual second slot");
   Currency.timeTheorems.value=new Decimal(funds);trace=[];timers=[];observe=true;
  };
  const action=(id,{ec=-1,outer=false,messages=[],commits=0,throws=false,list,need201=false,needSecond=false}={})=>{
   const before=snap(),oldState=JSON.parse(serial()),start=trace.length,tstart=timers.length,domStart=dom().length;
   let result,thrown=false;
   try{result=outer?TimeStudy(id).purchaseUntil():buyStudiesUntil(id,ec);}catch(e){if(e!==sentinel)throw e;thrown=true;}
   ok(thrown===throws,"same synchronous exception");if(list!==undefined&&!thrown)same(result,list,"exact partial list");
   if(outer&&!thrown)ok(result===undefined,"purchaseUntil return");
   const after=snap(),steps=trace.slice(start),seen=steps.filter(x=>x.type==="notice"),purchases=steps.filter(x=>x.type==="purchase"),starts=steps.filter(x=>x.type==="commitStart");
   same(seen.map(x=>x.args),messages.map(m=>[m]),"notice order/arguments");
   ok(starts.length===commits,"root commits "+starts.length+" != "+commits);
   same(after.studies,[...before.studies,...purchases.map(p=>p.id)],"purchased IDs/order");
   ok(new Set(after.studies).size===after.studies.length,"no duplicate purchases");
   let funds=new Decimal(before.tt),st=before.st;
   for(const p of purchases){ok(funds.eq(p.before),"debit before");funds=funds.minus(TimeStudy(p.id).cost);ok(funds.eq(p.after)&&p.cost===TimeStudy(p.id).cost,"exact theorem cost");st+=p.stCost;}
   ok(funds.eq(after.tt)&&st===after.st,"total TT/ST");ok(after.maxStudies===Math.max(before.maxStudies,after.studies.length),"max studies");
   same(after.maxTT,before.maxTT,"max theorem unchanged");
   const newState=JSON.parse(serial());
   oldState.timestudy.studies=[...after.studies];oldState.timestudy.theorem=newState.timestudy.theorem;oldState.celestials.v.STSpent=st;oldState.requirementChecks.reality.maxStudies=after.maxStudies;
   same(newState,oldState,"full serialized player allowed changes only");
   if(need201)ok(after.studies.includes(201)&&after.tree.allowed===2,"actual 201 acquired");
   if(needSecond)ok(after.tree.current===2,"actual second dimension path acquired");
   if(seen.length&&need201&&!before.studies.includes(201))ok(seen.at(-1).state.studies.includes(201),"late notice after 201 debit");
   const nodes=dom().slice(domStart),scheduled=timers.slice(tstart);
   same(nodes,throws?[]:messages.map(domOf),"actual notification DOM");
   same(scheduled,throws?[]:messages.flatMap(()=>[{at:now,delay:500},{at:now,delay:2000}]),"provider timers");
   return {before,after,steps,nodes,scheduled,returned:thrown?"threw":result===undefined?"undefined":result,thrown,playerExact:true};
  };
  const finish=()=>{if(queue.length)advance(now+2500);same(dom(),[],"notifications removed");};
  try{
   if(kind==="early"){
    fixture();const noDim=action(111,{messages:[dim],list:head(111)});
    finish();fixture({stage:"dim"});const noPace=action(151,{messages:[pace],list:[...head(151),...range(71,103),111]});
    finish();fixture();const actualPurchase=action(111,{outer:true,messages:[dim],commits:1});ok(actualPurchase.after.studies.length>0&&!actualPurchase.after.studies.includes(111),"outer purchases only partial prefix");
    finish();return {noDim,noPace,actualPurchase};
   }
   if(kind==="earlySecond"){
    fixture({stage:"201",dp:[1],pp:4});const early=action(111,{messages:[second]});
    finish();fixture({stage:"201",dp:[1],pp:4});const dedup=action(211,{messages:[second],commits:2,need201:true});
    finish();fixture({stage:"201",dp:[1,2],pp:4});const both=action(211,{commits:2,need201:true,needSecond:true});
    finish();return {early,dedup,both};
   }
   if(kind==="lateSecond"){
    fixture({stage:"pre201",dp:[1],pp:4});const late=action(211,{messages:[second],commits:2,need201:true});
    ok(late.steps.filter(x=>x.type==="purchase").some(x=>x.id===201),"late purchase");
    finish();fixture({stage:"pre201",dp:[],pp:4});const noPref=action(211,{messages:[second],commits:1,need201:true});
    finish();fixture({stage:"pre201",dp:[1,2],pp:4});const acquired=action(211,{commits:2,need201:true,needSecond:true});
    finish();return {late,noPref,acquired};
   }
   if(kind==="fault"){
    fixture();fail=true;const noDim=action(111,{messages:[dim],throws:true});
    fixture({stage:"dim"});fail=true;const noPace=action(151,{messages:[pace],throws:true});
    fixture({stage:"201",dp:[1],pp:4});fail=true;const early=action(211,{messages:[second],throws:true});
    fixture({stage:"pre201",dp:[1],pp:4});fail=true;const late=action(211,{messages:[second],throws:true,commits:2,need201:true});
    ok(late.after.studies.includes(201)&&Number(late.after.tt)<Number(late.before.tt),"late fault leaves committed debit");
    return {noDim,noPace,early,late};
   }
   fixture({dp:[1],pp:4,funds:3});const poor=action(111,{outer:true,commits:1});ok(Number(poor.after.tt)>=0&&poor.after.studies.length>0&&!poor.after.studies.includes(111),"no overspend");
   fixture({dp:[],pp:0});const directDim=action(81,{list:[...head(81),71,81]});
   fixture({stage:"dim",pp:5});const chosenPace=action(151,{list:[...head(151),...range(71,103),111,122,132,142,151]});
   fixture({stage:"pre201",dp:[],pp:4});const ec11=action(201,{ec:11});
   fixture({stage:"pre201",dp:[],pp:4});const ec12=action(201,{ec:12});
   ok(!ec11.after.studies.includes(201)&&!ec12.after.studies.includes(201),"EC guard prevents internal commit");
   fixture({stage:"dim",vFull:true});const multiplePace=action(151,{outer:true,commits:1});
   ok(multiplePace.after.tree.pace.length===3&&multiplePace.after.st===24,"three actual pace paths / 24 space theorem debit");
   return {poor,directDim,chosenPace,ec11,ec12,multiplePace};
  }finally{observe=false;notice.error=old.error;window.setTimeout=old.timer;TimeStudyTree.commitToGameState=old.commit;NormalTimeStudyState.prototype.purchase=old.purchase;GameUI.initialized=old.initialized;container.replaceChildren();}
 },kind));
};

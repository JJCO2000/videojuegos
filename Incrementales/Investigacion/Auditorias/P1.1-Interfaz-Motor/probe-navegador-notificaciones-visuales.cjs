// C6C.4 real loaded provider, actual DOM; deterministic timing for baseline snapshots.
module.exports=async function visualNotify(browser,scenario){
 const cases=[
  ["I46","Visual notification categories, text safety, default duration and presentation-only state","categories"],
  ["I47","Visual notification explicit durations, click and idempotence","duration"],
  ["I48","Visual notification initialization retries, duplicate order and duration origin","retry"],
  ["I49","Visual notification synchronous and delayed exception propagation","fault"]];
 for(const [id,title,kind] of cases)await scenario(browser,id,title,async page=>page.evaluate(kind=>{
  GameIntervals.stop();player.auto.autobuyersOn=false;player.options.offlineProgress=false;
  const ok=(v,m)=>{if(!v)throw Error(m);};
  const notify=GameUI.notify,container=document.getElementById("notification-container");
  ok(container instanceof HTMLElement,"actual container");container.replaceChildren();
  const methods={success:"success",error:"error",info:"info",infinity:"infinity",eternity:"eternity",reality:"reality",automator:"automator",blackHole:"black-hole",strike:"strike"};
  const snapshot=()=>Array.from(container.children).map(n=>({text:n.textContent,classes:Array.from(n.classList),tag:n.tagName,children:n.childElementCount}));
  const same=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),m+": "+JSON.stringify(a)+" != "+JSON.stringify(b));
  const cls=(name,...extra)=>["o-notification","o-notification--"+methods[name],...extra];
  const state=()=>JSON.stringify(player);
  const before=state(),oldTimer=window.setTimeout,oldUpdate=GameUI.update,oldDispatch=GameUI.dispatch,init=GameUI.initialized,black=notify.showBlackHoles;
  const oldAppend=container.appendChild,oldId=container.id;
  let now=0,seq=0,uiCalls=0;const queue=[],trace=[];
  window.setTimeout=(fn,delay,...args)=>{ok(typeof fn==="function","timer function");trace.push({at:now,delay});queue.push({fn,args,at:now+Number(delay),seq:seq++});return seq;};
  GameUI.update=function(){uiCalls++;return oldUpdate.call(this);};
  GameUI.dispatch=function(...args){uiCalls++;return oldDispatch.apply(this,args);};
  const advance=to=>{ok(to>=now,"clock order");while(true){queue.sort((a,b)=>a.at-b.at||a.seq-b.seq);if(!queue.length||queue[0].at>to)break;const t=queue.shift();now=t.at;t.fn(...t.args);}now=to;};
  const finish=(detail)=>{ok(state()===before,"provider modified player");ok(uiCalls===0,"provider called update/dispatch");return {...detail,unchangedPlayer:true,uiCalls};};
  try{
   if(kind==="categories"){
    const results=[],text="C6C4 <b>literal</b> &";
    for(const name of Object.keys(methods)){
     const start=now;ok(typeof notify[name]==="function","method "+name);
     if(name==="blackHole")notify.showBlackHoles=false;
     const index=trace.length;ok(notify[name](text)===undefined,"return");const added=snapshot();
     same(added,[{text,classes:cls(name,"a-notification--enter"),tag:"DIV",children:0}],name+" initial");
     same(trace.slice(index).map(t=>t.delay),[500,2000],name+" schedule");
     advance(start+500);const entered=snapshot();same(entered[0].classes,cls(name),name+" entered");
     advance(start+2000);const leaving=snapshot();same(leaving[0].classes,cls(name,"a-notification--leave"),name+" leaving");
     advance(start+2499);ok(container.children.length===1,"removal pending");advance(start+2500);same(snapshot(),[],name+" removed");
     results.push({name,added,entered,leaving,removed:true,timers:trace.slice(index).map(t=>({at:t.at-start,delay:t.delay}))});
    }
    return finish({results,blackHoleFlagInitially:black,blackHoleFalseStillDisplays:true});
   }
   if(kind==="duration"){
    const results=[];
    for(const duration of [0,25,500,7000,10000]){
     const start=now,index=trace.length;notify.success("explicit",duration);
     same(snapshot()[0].classes,cls("success","a-notification--enter"),"enter");
     if(duration>500){advance(start+500);same(snapshot()[0].classes,cls("success"),"entry end");}
     advance(start+duration);same(snapshot()[0].classes,cls("success","a-notification--leave"),"duration expiry");
     advance(start+duration+499);ok(container.children.length===1,"pending removal");advance(start+duration+500);same(snapshot(),[],"removed");
     advance(start+duration+1000);results.push({duration,timers:trace.slice(index).map(t=>({at:t.at-start,delay:t.delay}))});
    }
    const start=now,index=trace.length;notify.error("early click",10000);const el=container.firstElementChild;
    advance(start+100);el.click();el.click();same(snapshot()[0].classes,cls("error","a-notification--leave"),"clicked");
    advance(start+599);ok(container.children.length===1,"early removal pending");advance(start+600);same(snapshot(),[],"click removed");
    advance(start+11000);same(snapshot(),[],"no reappearance");same(trace.slice(index).map(t=>t.delay),[500,10000,500],"one removal timer");
    return finish({results,click:{at:100,removedAt:600,timers:trace.slice(index).map(t=>({at:t.at-start,delay:t.delay}))}});
   }
   if(kind==="retry"){
    GameUI.initialized=false;
    ok(notify.error("same",7000)===undefined,"retry return");notify.error("same",7000);notify.success("third",10000);
    same(snapshot(),[],"initial");advance(500);same(snapshot(),[],"first retry");advance(1000);same(snapshot(),[],"second retry");
    GameUI.initialized=true;advance(1500);const appended=snapshot();
    same(appended.map(x=>x.text),["same","same","third"],"duplicate order");ok(container.children[0]!==container.children[1],"distinct DOM");
    same(appended.map(x=>x.classes),[cls("error","a-notification--enter"),cls("error","a-notification--enter"),cls("success","a-notification--enter")],"append classes");
    advance(2000);const entered=snapshot();same(entered.map(x=>x.classes),[cls("error"),cls("error"),cls("success")],"entered");
    advance(8500);const firstLeave=snapshot();same(firstLeave.map(x=>x.classes),[cls("error","a-notification--leave"),cls("error","a-notification--leave"),cls("success")],"first timeout from append");
    advance(9000);same(snapshot().map(x=>x.text),["third"],"first removals");advance(11500);
    same(snapshot()[0].classes,cls("success","a-notification--leave"),"third duration from append");
    advance(12000);same(snapshot(),[],"all removed");return finish({appended,entered,firstLeave,trace,appendedAt:1500,removedAt:[9000,9000,12000]});
   }
   const err=Error("notify append sentinel");let sync=false,missing=false,delayed=false;
   container.appendChild=function(){throw err;};try{notify.error("fault");}catch(e){sync=e===err;}
   ok(sync&&queue.length===0&&container.children.length===0,"sync append exception");container.appendChild=oldAppend;
   container.id="notification-container-removed-fixture";try{notify.success("missing");}catch(e){missing=e instanceof TypeError;}
   ok(missing&&queue.length===0,"missing container sync exception");
   GameUI.initialized=false;ok(notify.error("delayed fault")===undefined,"delayed call");GameUI.initialized=true;
   try{advance(500);}catch(e){delayed=e instanceof TypeError;}
   ok(delayed&&queue.length===0&&container.children.length===0,"delayed propagation no retry after initialized");
   return finish({sync,missing,delayed,trace});
  }finally{container.id=oldId;container.appendChild=oldAppend;container.replaceChildren();notify.showBlackHoles=black;GameUI.initialized=init;window.setTimeout=oldTimer;GameUI.update=oldUpdate;GameUI.dispatch=oldDispatch;}
 },kind));
 // Separate native timer smoke test; no claims about exact wall-clock scheduling.
 await scenario(browser,"I50","Visual notification lifecycle with actual browser timers",async page=>{
  const initial=await page.evaluate(()=>{
   GameIntervals.stop();const container=document.getElementById("notification-container");container.replaceChildren();
   GameUI.notify.info("C6C4-native-timer",1500);
   const n=container.lastElementChild;window.__c6c4Node=n;
   if(!n||!n.classList.contains("a-notification--enter"))throw Error("native append");
   return {text:n.textContent,enter:n.classList.contains("a-notification--enter")};
  });
  await page.waitForFunction(()=>window.__c6c4Node.isConnected&&!window.__c6c4Node.classList.contains("a-notification--enter")&&!window.__c6c4Node.classList.contains("a-notification--leave"),undefined,{timeout:5000});
  await page.waitForFunction(()=>window.__c6c4Node.isConnected&&window.__c6c4Node.classList.contains("a-notification--leave"),undefined,{timeout:5000});
  await page.waitForFunction(()=>!window.__c6c4Node.isConnected,undefined,{timeout:5000});
  return {initial,entered:true,leaving:true,removed:true,clock:"native; wall-clock milliseconds not compared"};
 });
};

// P1.1n C6C.7. Real Glyphs / generator / inventory / EventHub / notification provider in disposable browser.
module.exports=async function glyphNotifications(browser,scenario){
 for(const [id,title,kind] of [
 ["I55","N01 N02 real glyph inventory, protected slots, count and exact creation","matrix"],
 ["I56","N01 N02 notification DOM and timers, repeated calls","repeat"],
 ["I57","N01 N02 synchronous failures and already-committed inventory","failure"],
 ["I58","N01 N02 no-space modal precedence and unchanged RNG","modal"]
 ])await scenario(browser,id,title,async page=>page.evaluate(kind=>{
  GameIntervals.stop();player.auto.autobuyersOn=false;player.options.offlineProgress=false;
  const ok=(x,m)=>{if(!x)throw Error(m);},same=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),m+": "+JSON.stringify(a)+" != "+JSON.stringify(b));
  const state=player.reality.glyphs, notify=GameUI.notify, container=document.getElementById("notification-container");
  ok(container instanceof HTMLElement,"notification container");
  const old={notify:notify.error,success:notify.success,dispatch:EventHub.dispatch,generator:GlyphGenerator.cursedGlyph,add:Glyphs.addToInventory,timer:window.setTimeout,modal:Modal.message.show,initial:GameUI.initialized,random:Math.random};
  const trace=[],queue=[];let now=0,seq=0,fail=null,randomCalls=0,observe=false;
  const copy=x=>JSON.parse(JSON.stringify(x));
  const serial=()=>JSON.stringify(player,GameSaveSerializer.jsonConverter);
  const seeds=()=>[player.reality.seed,player.reality.secondGaussian,player.reality.musicSeed,player.reality.musicSecondGaussian];
  // Music seed is initialized nondeterministically by the game; fix the synthetic fixture only.
  const snap=()=>({inventory:copy(state.inventory),active:copy(state.active),unseen:[...Glyphs.unseen],unequipped:[...Glyphs.unequipped],free:GameCache.glyphInventorySpace.value,records:player.records.bestReality.glyphStrength,seeds:seeds()});
  const dom=()=>Array.from(container.children).map(n=>({text:n.textContent,classes:Array.from(n.classList),tag:n.tagName}));
  const noticeDOM=text=>({text,classes:["o-notification","o-notification--error","a-notification--enter"],tag:"DIV"});
  const advance=to=>{while(true){queue.sort((a,b)=>a.at-b.at||a.seq-b.seq);if(!queue.length||queue[0].at>to)break;const t=queue.shift();now=t.at;t.fn(...t.args);}now=to;};
  const fixture=({inv=0,active=0,rows=0,full=false,last=false,best=0,freshAchievement=false,freshCapacityAchievement=false}={})=>{
   ok(queue.length===0,"pending timer");observe=false;container.replaceChildren();trace.length=0;now=0;randomCalls=0;fail=null;
   GameUI.initialized=true;player.celestials.pelle.doomed=false;state.protectedRows=rows;
   player.reality.seed=123456;player.reality.secondGaussian=1e6;player.reality.musicSeed=789;player.reality.musicSecondGaussian=1e6;
   player.records.bestReality.glyphStrength=best;
   const make=(type,id,idx)=>({...old.generator.call(GlyphGenerator),type,id,idx,...(type==="power"?{effects:1,level:10,rawLevel:10,strength:1}: {})});
   state.active=Array.from({length:active},(_,i)=>make("cursed",200+i,i));
   state.inventory=Array.from({length:inv},(_,i)=>make("cursed",10+i,i+rows*10));
   if(full||last){for(let i=rows*10+inv;i<Glyphs.totalSlots-Number(last);i++)state.inventory.push(make("power",300+i,i));}
   ok(Achievement(157).name==="It's super effective!","achievement identity");
   if(freshAchievement)player.achievementBits[14]&=~64;else player.achievementBits[14]|=64;
   ok(Achievement(152).name==="Y'all got any more of them Glyphs?","capacity achievement identity");
   if(freshCapacityAchievement)player.achievementBits[14]&=~2;else player.achievementBits[14]|=2;
   Glyphs.unseen=[];Glyphs.unequipped=[];Glyphs.refresh();GameCache.glyphInventorySpace.invalidate();Glyphs.validate();
   observe=true;trace.length=0;randomCalls=0;
  };
  Math.random=function(){if(observe)randomCalls++;return old.random.call(this);};
  window.setTimeout=(fn,delay,...args)=>{if(observe){trace.push(["timer",now,delay]);queue.push({fn,args,at:now+Number(delay),seq:seq++});return seq;}return old.timer.call(window,fn,delay,...args);};
  GlyphGenerator.cursedGlyph=function(...args){if(observe){trace.push(["generate"]);if(fail==="generate")throw sentinel;}return old.generator.apply(this,args);};
  Glyphs.addToInventory=function(...args){if(observe){trace.push(["add",args.length]);if(fail==="add")throw sentinel;}return old.add.apply(this,args);};
  EventHub.dispatch=function(...args){if(observe)trace.push(["event",args[0],state.inventory.length]);return old.dispatch.apply(this,args);};
  notify.error=function(...args){ok(this===notify,"receiver");trace.push(["notify",args,state.inventory.length]);if(fail==="notify")throw sentinel;return old.notify.apply(this,args);};
  notify.success=function(...args){if(observe)trace.push(["achievementNotice",args,state.inventory.length,(args[0]==="Achievement: "+Achievement(152).name?Achievement(152):Achievement(157)).isUnlocked]);return old.success.apply(this,args);};
  // Isolate only the modal display; verify exact real call and close-event identity without opening an unrelated overlay.
  Modal.message.show=function(...args){trace.push(["modal",args[0],args[1].closeEvent]);if(fail==="modal")throw sentinel;return 123;};
  const sentinel=Error("glyph sentinel");
  const action=()=>{
   const before=snap(),beforeSerial=serial(),expected=JSON.parse(beforeSerial),n=before.inventory.length,wasAchievement=Achievement(157).isUnlocked,wasCapacity=Achievement(152).isUnlocked;
   const cursed=before.inventory.concat(before.active).filter(g=>g.type==="cursed").length;
   const branch=before.free===0?"modal":cursed>=5?"limit":"create", expectedText=branch==="limit"?"You don't need more than "+format(5)+" Cursed Glyphs!":"Created a Cursed Glyph";
   const start=trace.length,oldDOM=dom().length,randomBefore=randomCalls;
   let result,thrown=false;try{result=Glyphs.giveCursedGlyph();}catch(e){if(e!==sentinel)throw e;thrown=true;}
   const after=snap(),steps=trace.slice(start),added=branch==="create"&&fail!=="generate"&&fail!=="add";
   same(after.seeds,before.seeds,"RNG seeds");ok(randomCalls===randomBefore,"no Math.random calls");
   ok(result===undefined,"return");same(after.active,before.active,"active");
   if(added){
    const g=after.inventory[n],id=Math.max(0,...before.inventory.concat(before.active).map(g=>g.id))+1;
    const occupied=new Set(before.inventory.map(g=>g.idx));let idx=state.protectedRows*10;while(occupied.has(idx))idx++;
    same(g,{id,idx,type:"cursed",strength:3.5,level:6666,rawLevel:6666,effects:old.generator.call(GlyphGenerator).effects},"generated glyph");
    same(after.inventory.slice(0,n),before.inventory,"existing inventory");same(after.unseen,[...before.unseen,id],"unseen");same(after.unequipped,before.unequipped,"unequipped");
    ok(after.free===before.free-1&&after.records===Math.max(before.records,3.5),"capacity / best record");
    expected.reality.glyphs.inventory.push(g);expected.records.bestReality.glyphStrength=after.records;
   }else same(after,before,"no inventory change");
   const unlocked=added&&!wasAchievement,capacityUnlocked=added&&!wasCapacity&&after.inventory.length>=100;
   if(unlocked)expected.achievementBits[14]|=64;
   if(capacityUnlocked)expected.achievementBits[14]|=2;
   ok(Achievement(152).isUnlocked===(wasCapacity||capacityUnlocked),"capacity achievement state");
   ok(Achievement(157).isUnlocked===(wasAchievement||unlocked),"achievement state");
   const actualState=JSON.parse(serial()),diff=[];
   const walk=(a,b,p)=>{if(JSON.stringify(a)===JSON.stringify(b))return;if(a&&b&&typeof a==="object"&&typeof b==="object"){for(const k of new Set([...Object.keys(a),...Object.keys(b)]))walk(a[k],b[k],p+"."+k);}else diff.push({path:p,before:a,after:b});};
   walk(expected,actualState,"player");
   ok(!diff.length&&serial()===JSON.stringify(expected),"serialized player changed outside expected inventory, record and achievement: "+JSON.stringify(diff));
   const notified=branch!=="modal"&&!(branch==="create"&&!added);
   const relevant=steps.filter(x=>["generate","add","notify","modal","achievementNotice"].includes(x[0])||(x[0]==="event"&&[GAME_EVENT.GLYPHS_CHANGED,GAME_EVENT.ACHIEVEMENT_UNLOCKED].includes(x[1])));
   const exp=branch==="modal"?[["modal","No available inventory space; Sacrifice some Glyphs to free up space.",GAME_EVENT.GLYPHS_CHANGED]]:branch==="limit"?[["notify",[expectedText],n]]:[["generate"],...(fail==="generate"?[]:[["add",1],...(fail==="add"?[]:[["event",GAME_EVENT.GLYPHS_CHANGED,n+1],...(capacityUnlocked?[["achievementNotice",["Achievement: Y'all got any more of them Glyphs?"],n+1,true],["event",GAME_EVENT.ACHIEVEMENT_UNLOCKED,n+1]]:[]),...(unlocked?[["achievementNotice",["Achievement: It's super effective!"],n+1,true],["event",GAME_EVENT.ACHIEVEMENT_UNLOCKED,n+1]]:[]),["notify",[expectedText],n+1]])])];
   same(relevant,exp,"generate/add/event/notify ordering");
   ok(thrown===(branch==="modal"?fail==="modal":branch==="limit"?fail==="notify":["generate","add","notify"].includes(fail)),"exception identity");
   const nodes=dom().slice(oldDOM);
   same(nodes,[...(capacityUnlocked?[{text:"Achievement: Y'all got any more of them Glyphs?",classes:["o-notification","o-notification--success","a-notification--enter"],tag:"DIV"}]:[]),...(unlocked?[{text:"Achievement: It's super effective!",classes:["o-notification","o-notification--success","a-notification--enter"],tag:"DIV"}]:[]),...(notified&&!thrown?[noticeDOM(expectedText)]:[])],"actual provider DOM");
   const compact=s=>{if(s.inventory.length<=10)return s;const raw=JSON.stringify(s.inventory);let hash=2166136261;for(let i=0;i<raw.length;i++){hash=Math.imul(hash^raw.charCodeAt(i),16777619)>>>0;}return {...s,inventory:{count:s.inventory.length,fnv1a:hash,first:s.inventory[0],last:s.inventory.at(-1)}};};
   return {branch,before:compact(before),after:compact(after),steps,nodes,achievement:{before:wasAchievement,after:Achievement(157).isUnlocked,unlocked},capacityAchievement:{before:wasCapacity,after:Achievement(152).isUnlocked,unlocked:capacityUnlocked},thrown,returned:"undefined",playerExact:true,randomCalls:0};
  };
  try{
   if(kind==="matrix"){
    const cases=[];
    for(const f of [{freshAchievement:true},{},{inv:4},{inv:5},{inv:6},{inv:2,active:3},{inv:1,active:3},{rows:2,inv:1},{rows:2,inv:4,last:true,best:4,freshCapacityAchievement:true}]){
     fixture(f);cases.push(action());if(queue.length)advance(now+2500);same(dom(),[],"notification removed");
    }
    return {cases};
   }
   if(kind==="repeat"){
    fixture({inv:4});const first=action(),second=action();same(dom(),[noticeDOM("Created a Cursed Glyph"),noticeDOM("You don't need more than "+format(5)+" Cursed Glyphs!")],"separate nodes");
    advance(500);const entered=dom();ok(entered.every(n=>!n.classes.includes("a-notification--enter")),"entered");
    advance(2000);const leaving=dom();ok(leaving.every(n=>n.classes.includes("a-notification--leave")),"leaving");advance(2500);same(dom(),[],"removed");
    return {first,second,entered,leaving};
   }
   if(kind==="failure"){
    const cases=[];for(const [f,mode] of [[{},"generate"],[{},"add"],[{},"notify"],[{inv:5},"notify"],[{full:true,inv:5},"modal"]]){fixture(f);fail=mode;cases.push({mode,result:action()});ok(queue.length===0,"no timers on failure");}
    // A retry after failed notification must use the already committed glyph.
    fixture({inv:4});fail="notify";const failed=action();fail=null;const retry=action();advance(2500);same(dom(),[],"removed");
    fixture({freshAchievement:true});fail="notify";const firstAchievementFailure=action();advance(2500);same(dom(),[],"achievement notice removed");
    return {cases,failed,retry,firstAchievementFailure};
   }
   const cases=[];for(const f of [{full:true},{full:true,inv:5},{rows:11,full:true},{rows:2,full:true,inv:4,active:1}]){fixture(f);cases.push(action());ok(queue.length===0,"no notification timers");}
   return {cases};
  }finally{observe=false;notify.error=old.notify;notify.success=old.success;EventHub.dispatch=old.dispatch;GlyphGenerator.cursedGlyph=old.generator;Glyphs.addToInventory=old.add;window.setTimeout=old.timer;Modal.message.show=old.modal;GameUI.initialized=old.initial;Math.random=old.random;container.replaceChildren();}
 },kind));
};

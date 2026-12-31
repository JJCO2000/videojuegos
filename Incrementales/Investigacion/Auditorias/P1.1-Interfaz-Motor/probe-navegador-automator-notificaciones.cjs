// K1 focal real browser scenarios. All scripts and saved player states are synthetic.
module.exports=async function k1(browser,scenario,ready){
 await scenario(browser,"I95","K1 script import, selection, event and notification order",async page=>page.evaluate(async()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;
  const B=AutomatorBackend,D=AutomatorData,A=player.reality.automator,n=GameUI.notify,container=document.getElementById("notification-container");
  const ok=(x,m)=>{if(!x)throw Error(m)},same=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),m+" "+JSON.stringify(a)+" != "+JSON.stringify(b));
  const old={notice:n.automator,select:D.selectEditorScript,clear:D.clearUndoData,dispatch:EventHub.dispatch,init:B.initializeFromSave,timer:window.setTimeout};
  let trace=[],timers=[],watch=false,inside=false,fault="";const sentinel=Error("K1 import sentinel");
  const snap=()=>({scripts:JSON.parse(JSON.stringify(A.scripts)),editor:D.scriptIndex(),top:A.state.topLevelScript,undo:[...D.undoBuffer],redo:[...D.redoBuffer],chars:D.charsSinceLastUndoState,constants:{...A.constants},order:[...A.constantSortOrder],preset:{...player.timestudy.presets[0]}});
  const mark=(stage,args=[])=>{if(watch){trace.push({stage,args,state:snap()});if(stage===fault)throw sentinel;}};
  n.automator=function(...a){ok(this===n,"receiver");mark("automator",a);inside=true;try{return old.notice.apply(this,a)}finally{inside=false;}};
  D.selectEditorScript=function(...a){mark("select",a);return old.select.apply(this,a)};
  D.clearUndoData=function(...a){mark("clear");return old.clear.apply(this,a)};
  EventHub.dispatch=function(event,...a){if(event===GAME_EVENT.AUTOMATOR_SAVE_CHANGED)mark("event");return old.dispatch.call(this,event,...a)};
  B.initializeFromSave=function(...a){mark("init");return old.init.apply(this,a)};
  window.setTimeout=function(fn,delay,...a){if(watch&&inside){timers.push(Number(delay));return 123;}return old.timer.call(window,fn,delay,...a)};
  const cases=[];
  async function run(label,name,content,action,{failure="",init=false,invalidFull=false}={}){
   watch=false;fault=failure;await GameUI.flushPromise;D.undoBuffer=["old"];D.redoBuffer=["redo"];D.charsSinceLastUndoState=12;
   container.replaceChildren();trace=[];timers=[];const before=snap();watch=true;let error=null,result;
   try{result=action();}catch(e){if(e!==sentinel)throw e;error=e.message;}finally{watch=false;}
   const after=snap(),stages=trace.map(t=>t.stage);
   if(invalidFull){same(result,false,"malformed rejected");same(after,before,"malformed no change");same(stages,[],"malformed no effects");}
   else{
    const keys=Object.keys(after.scripts).filter(x=>!Object.prototype.hasOwnProperty.call(before.scripts,x));same(keys.length,1,label+" one new script");
    const id=Number(keys[0]);same(after.scripts[id],{id,name,content},label+" exact script");
    for(const k of Object.keys(before.scripts))same(after.scripts[k],before.scripts[k],label+" old scripts");
    const ideal=["automator","select","clear","event",...(init?["init"]:[])],cut=ideal.indexOf(failure);
    same(stages,cut>=0?ideal.slice(0,cut+1):ideal,label+" order");
    same(trace[0].args,['Imported Script "'+name+'"'],label+" message");same(trace[0].state.editor,before.editor,label+" prior editor at notice");
    same(trace[0].state.scripts[id],after.scripts[id],label+" saved before notice");
    same(after.editor,cut>=0&&cut<=1?before.editor:id,label+" editor");
    same(after.undo,cut>=0&&cut<=2?["old"]:[],label+" undo");
    same(after.redo,cut>=0&&cut<=2?["redo"]:[],label+" redo");
    if(init&&!failure)ok(B.findScript(id),"compiled script registered");
    same(error,cut>=0?sentinel.message:null,label+" exception");
   }
   const dom=[...container.querySelectorAll(".o-notification--automator")].map(x=>x.textContent);
   same(dom,invalidFull||failure==="automator"?[]:['Imported Script "'+name+'"'],label+" DOM");
   same(timers,dom.length?[500,2000]:[],label+" duration");
   cases.push({label,before,after,trace:[...trace],timers:[...timers],dom,error,result:result===undefined?"undefined":result});
   await GameUI.flushPromise;
  }
  try{
   const encode=(parts,type)=>GameSaveSerializer.encodeText(B.serializeAutomatorData(parts),type);
   await run("direct import","Duplicate",'notify "one"',()=>D.createNewScript('notify "one"',"Duplicate"));
   await run("simple encoded import","Duplicate","notify 'two'",()=>B.importScriptContents(encode(["Duplicate","notify 'two'"],"automator script")),{init:true});
   await run("invalid script text remains saved","Invalid","not a command",()=>B.importScriptContents(encode(["Invalid","not a command"],"automator script")),{init:true});
   const full=encode(["Full","0:K1 preset:11","KOne:17",'notify "full"'],"automator data");
   await run("full import with data","Full",'notify "full"',()=>B.importFullScriptData(full,{presets:false,constants:false}),{init:true});
   same(A.constants.KOne,"17","constant import");same(player.timestudy.presets[0].name,"K1 preset","preset import");
   const ignored=encode(["Ignored","0:Ignored:21","KOne:99",'notify "ignored"'],"automator data");
   await run("full import ignores data","Ignored",'notify "ignored"',()=>B.importFullScriptData(ignored,{presets:true,constants:true}),{init:true});
   same(A.constants.KOne,"17","constant unchanged");same(player.timestudy.presets[0].name,"K1 preset","preset unchanged");
   await run("malformed full",null,null,()=>B.importFullScriptData("invalid encoding",{presets:false,constants:false}),{invalidFull:true});
   for(const stage of ["automator","select","clear","event"])await run("fault "+stage,"Fault", 'notify "fault"',()=>D.createNewScript('notify "fault"',"Fault"),{failure:stage});
   return {cases};
  }finally{watch=false;n.automator=old.notice;D.selectEditorScript=old.select;D.clearUndoData=old.clear;EventHub.dispatch=old.dispatch;B.initializeFromSave=old.init;window.setTimeout=old.timer;GameIntervals.stop();await GameUI.flushPromise;}
 }));
 await scenario(browser,"I96","K1 real compiled no-op threshold, halt and failure propagation",async page=>page.evaluate(async()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;
  const B=AutomatorBackend,D=AutomatorData,A=player.reality.automator,n=GameUI.notify,container=document.getElementById("notification-container");
  A.forceUnlock=true;A.type=AUTOMATOR_TYPE.TEXT;A.state.repeat=false;A.state.followExecution=false;player.options.automatorEvents.clearOnRestart=false;player.options.automatorEvents.maxEntries=20;player.records.thisReality.realTime=12500;
  const ok=(x,m)=>{if(!x)throw Error(m)},same=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),m+" "+JSON.stringify(a)+" != "+JSON.stringify(b));
  const old={error:n.error,automator:n.automator,log:D.logCommandEvent,stop:B.stop,run:B.runCurrentCommand,timer:window.setTimeout,now:Date.now};
  let watch=false,inside=false,trace=[],timers=[],executed=0,fault="";const sentinel=Error("K1 step sentinel");
  const snap=()=>({mode:B.mode,running:B.isRunning,completed:B.hasJustCompleted,line:B.currentLineNumber,stack:JSON.parse(JSON.stringify(A.state.stack)),log:D.eventLog.map(x=>({...x})),last:D.lastEvent,ip:Currency.infinityPoints.value.toString()});
  const mark=(stage,args=[])=>{if(watch){trace.push({stage,args,state:snap()});if(stage===fault)throw sentinel;}};
  for(const k of ["error","automator"])n[k]=function(...a){ok(this===n,"receiver");mark(k,a);inside=true;try{return old[k].apply(this,a)}finally{inside=false;}};
  D.logCommandEvent=function(...a){mark("log",a);return old.log.apply(this,a)};
  B.stop=function(...a){mark("stop");return old.stop.apply(this,a)};
  B.runCurrentCommand=function(...a){if(watch)executed++;return old.run.apply(this,a)};
  window.setTimeout=function(fn,d,...a){if(watch&&inside){timers.push(Number(d));return 123;}return old.timer.call(window,fn,d,...a)};
  const cases=[];
  try{
   for(const [count,tail,fail] of [[1,false,""],[99,false,""],[100,false,""],[101,false,""],[0,true,""],[99,true,""],[100,true,""],[101,true,""],[100,true,"error"],[100,true,"log"],[100,true,"stop"]]){
    watch=false;fault=fail;B.stop();const script=B.newScript(),source=Array.from({length:count},(_,i)=>"# no-op "+i).concat(tail?['notify "tail"']:[]).join("\n");
    B.saveScript(script.id,source);B.start(script.id,AUTOMATOR_MODE.RUN);ok(B.isRunning,"compiled fixture "+count);
    D.clearEventLog();await GameUI.flushPromise;container.replaceChildren();trace=[];timers=[];executed=0;
    const before=snap();watch=true;Date.now=()=>10000;let error=null,result;
    try{result=B.step();}catch(e){ok(e===sentinel,"same step exception");error=e.message;}finally{watch=false;Date.now=old.now;}
    const after=snap(),excess=count>=100&&(tail||count>100),normalTail=tail&&count<100,ideal=excess?["error","log","stop"]:normalTail?["automator","log","stop"]:["stop","stop"];
    const cut=ideal.indexOf(fail);
    same(trace.map(t=>t.stage),cut>=0?ideal.slice(0,cut+1):ideal,"step order "+count);
    same(executed,Math.min(count+(tail?1:0),100),"step boundary");
    same(error,cut>=0?sentinel.message:null,"step exception");same(after.ip,before.ip,"economy unchanged");
    if(!fail)same(result,normalTail,"step result");
    same(after.running,Boolean(fail),"stop or partial failure");
    if(excess){same(trace[0].state.line,101,"line on excessive noops");same(trace[0].args,["Automator halted - too many consecutive no-ops detected"],"error message");}
    if(normalTail)same(trace[0].args,['Automator: "tail"'],"tail message");
    const dom=[...container.children].map(x=>({text:x.textContent,category:x.classList.contains("o-notification--error")?"error":x.classList.contains("o-notification--automator")?"automator":"other"}));
    same(dom,excess&&fail!=="error"?[{text:"Automator halted - too many consecutive no-ops detected",category:"error"}]:normalTail?[{text:'Automator: "tail"',category:"automator"}]:[],"step DOM");
    same(timers,dom.length?[500,2000]:[],"step duration");
    if(after.log.length){same(after.log[0].line,excess?101:count+1,"log line");same(after.log[0].timestamp,10000,"log timestamp");}
    cases.push({label:"noops "+count+" tail "+tail+" fault "+fail,before,after,trace:[...trace],timers:[...timers],dom,executed,error,result:result===undefined?"undefined":result});
   }
   return {cases};
  }finally{watch=false;Date.now=old.now;n.error=old.error;n.automator=old.automator;D.logCommandEvent=old.log;B.stop=old.stop;B.runCurrentCommand=old.run;window.setTimeout=old.timer;B.stop();GameIntervals.stop();await GameUI.flushPromise;}
 }));
 await scenario(browser,"I97","K1 NOTIFY quotes, log capacity and execution continuation",async page=>page.evaluate(async()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;
  const B=AutomatorBackend,D=AutomatorData,A=player.reality.automator,n=GameUI.notify,container=document.getElementById("notification-container");
  A.forceUnlock=true;A.type=AUTOMATOR_TYPE.TEXT;A.state.repeat=false;A.state.followExecution=false;player.options.automatorEvents.clearOnRestart=false;player.options.automatorEvents.maxEntries=2;player.records.thisReality.realTime=12500;
  const ok=(x,m)=>{if(!x)throw Error(m)},same=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),m+" "+JSON.stringify(a)+" != "+JSON.stringify(b));
  const old={notice:n.automator,log:D.logCommandEvent,timer:window.setTimeout,now:Date.now};let trace=[],timers=[],watch=false,inside=false,fault="",clock=10000;const sentinel=Error("K1 notify sentinel");
  const snap=()=>({mode:B.mode,line:B.currentLineNumber,running:B.isRunning,stack:JSON.parse(JSON.stringify(A.state.stack)),log:D.eventLog.map(x=>({...x})),last:D.lastEvent,ip:Currency.infinityPoints.value.toString()});
  const mark=(stage,args=[])=>{if(watch){trace.push({stage,args,state:snap()});if(stage===fault)throw sentinel;}};
  n.automator=function(...a){ok(this===n,"receiver");mark("notice",a);inside=true;try{return old.notice.apply(this,a)}finally{inside=false;}};
  D.logCommandEvent=function(...a){mark("log",a);return old.log.apply(this,a)};
  window.setTimeout=function(fn,d,...a){if(watch&&inside){timers.push(Number(d));return 123;}return old.timer.call(window,fn,d,...a)};
  const cases=[];
  const prepare=async()=>{watch=false;B.stop();const script=B.newScript();B.saveScript(script.id,'notify "one"\nnotify \'Ω two\'\nnotify ""');B.start(script.id,AUTOMATOR_MODE.RUN);ok(B.isRunning,"real compiled script");D.clearEventLog();await GameUI.flushPromise;};
  const act=(label,token,line,fail="",update=false)=>{
   fault=fail;container.replaceChildren();trace=[];timers=[];const before=snap();watch=true;Date.now=()=>clock;
   let error=null,result;try{result=update?B.update(B.currentInterval):B.step();}catch(e){ok(e===sentinel,"same exception");error=e.message;}finally{watch=false;Date.now=old.now;}
   const after=snap();same(trace.map(t=>t.stage),fail==="notice"?["notice"]:["notice","log"],label+" order");
   same(trace[0].args,["Automator: "+token],label+" message");same(trace[0].state.line,line,label+" notice line");same(trace[0].state.log,before.log,label+" notice before log");
   same(error,fail?sentinel.message:null,label+" error");same(after.ip,before.ip,label+" IP");
   if(fail){same(after.line,line,label+" no advancement");same(after.log,before.log,label+" no log");}
   else{same(after.line,line===3?-1:line+1,label+" advances");same(after.log.at(-1).message,"NOTIFY call: "+token,label+" log");same(after.log.at(-1).line,line,label+" log line");same(after.log.at(-1).timestamp,clock,label+" timestamp");same(after.log.at(-1).timegap,clock-before.last,label+" gap");same(after.log.length,Math.min(before.log.length+1,2),label+" log capacity");}
   const dom=[...container.querySelectorAll(".o-notification--automator")].map(x=>x.textContent);
   same(dom,fail==="notice"?[]:["Automator: "+token],label+" DOM");same(timers,dom.length?[500,2000]:[],label+" timers");
   cases.push({label,before,after,trace:[...trace],timers:[...timers],dom,error,result:result===undefined?"undefined":result});
   clock+=1000;
  };
  try{
   await prepare();act("first double quote",'"one"',1);act("second single quote via update","'Ω two'",2,"",true);act("empty string evicts oldest",'""',3);same(D.eventLog.map(x=>x.line),[2,3],"bounded log");
   await prepare();act("notice exception",'"one"',1,"notice");act("retry after notice exception",'"one"',1);act("log exception","'Ω two'",2,"log");act("retry after log exception","'Ω two'",2);
   return {cases};
  }finally{watch=false;Date.now=old.now;n.automator=old.notice;D.logCommandEvent=old.log;window.setTimeout=old.timer;B.stop();GameIntervals.stop();await GameUI.flushPromise;}
 }));
 await scenario(browser,"I98","K1 script and paused command position survive save/reload",async page=>{
  const before=await page.evaluate(()=>{
   GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;
   const B=AutomatorBackend,D=AutomatorData,A=player.reality.automator;A.forceUnlock=true;A.type=AUTOMATOR_TYPE.TEXT;A.state.repeat=false;A.state.followExecution=false;
   const source='notify "persist one"\nnotify "persist two"';D.createNewScript(source,"K1 persistence");B.initializeFromSave();
   const id=D.scriptIndex();B.start(id,AUTOMATOR_MODE.RUN);if(!B.step())throw Error("initial step");B.pause();GameStorage.save(true);GameIntervals.stop();
   return {id,script:{...A.scripts[id]},editor:D.scriptIndex(),line:B.currentLineNumber,mode:B.mode,stack:JSON.parse(JSON.stringify(A.state.stack))};
  });
  await ready(page);
  const after=await page.evaluate(()=>{const B=AutomatorBackend,D=AutomatorData,A=player.reality.automator,id=D.scriptIndex();return {id,script:{...A.scripts[id]},editor:id,line:B.currentLineNumber,mode:B.mode,stack:JSON.parse(JSON.stringify(A.state.stack))};});
  if(JSON.stringify(before)!==JSON.stringify(after)||after.line!==2)throw Error("saved script/position "+JSON.stringify({before,after}));
  const resumed=await page.evaluate(()=>{const B=AutomatorBackend,D=AutomatorData,container=document.getElementById("notification-container");container.replaceChildren();D.clearEventLog();B.mode=AUTOMATOR_MODE.RUN;const old=Date.now;Date.now=()=>10000;try{B.step();}finally{Date.now=old;}
   return {running:B.isRunning,mode:B.mode,line:B.currentLineNumber,log:D.eventLog.map(x=>({message:x.message,line:x.line,timestamp:x.timestamp})),dom:[...container.querySelectorAll(".o-notification--automator")].map(x=>x.textContent)};});
  if(resumed.running||resumed.line!==-1||resumed.log.length!==1||resumed.log[0].line!==2||resumed.dom[0]!=='Automator: "persist two"')throw Error("resume "+JSON.stringify(resumed));
  return {cases:[{label:"actual save/reload and continuation",before,after,resumed}]};
 });
};

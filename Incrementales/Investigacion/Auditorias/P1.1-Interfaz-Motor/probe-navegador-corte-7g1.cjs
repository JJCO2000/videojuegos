// Characterization of the existing disposable laboratory runtime, not modifications.
module.exports=async function(browser,scenario){
 const run=(id,title,fn)=>scenario(browser,id,title,page=>page.evaluate(fn));
 await run("G701","Block catalogue: actual parser, distinct blockify routes and shared UI identity",()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;
  const cases=[
   [215,"AUTO","auto infinity off"],[250,"BLACK HOLE","black hole off"],[265,"BLOB","blob"],[280,"COMMENT","// fixture"],
   [329,"IF","if AM > 1 {\n stop\n}"],[358,"NOTIFY",'notify "fixture"'],[424,"PAUSE","pause 1 s"],
   [485,"INFINITY","infinity"],[514,"START","start dilation"],[550,"START","start EC 1"],
   [593,"STORE GAME TIME","store game time off"],[680,"STUDIES PURCHASE","studies purchase 11"],
   [766,"STUDIES LOAD","studies load id 1"],[784,"STUDIES RESPEC","studies respec"],
   [820,"UNLOCK","unlock dilation"],[858,"UNLOCK","unlock EC 1"],
   [925,"UNTIL","until AM > 1 {\n stop\n}"],[934,"UNTIL","until infinity {\n stop\n}"],
   [976,"WAIT","wait AM > 1"],[1018,"WAIT","wait infinity"],[1060,"WAIT","wait black hole off"],
   [1084,"WHILE","while AM < 1 {\n stop\n}"],[1105,"STOP","stop"]
  ];
  const original=window.automatorBlocksMap,ids=window.UIID,keys=[],allocations=[];
  window.automatorBlocksMap=new Proxy(original,{get(t,k,r){keys.push(String(k));return Reflect.get(t,k,r)}});
  const next=ids.next;ids.next=function(){const id=next.call(this);allocations.push(id);return id};
  const results=[];
  try{for(const [line,key,input] of cases){keys.length=0;allocations.length=0;let converted=null,roundtrip=null,error=null;
   try{converted=blockifyTextAutomator(input+"\n");roundtrip=BlockAutomator.parseLines(converted.blocks).join("\n")}
   catch(e){error=e.name+": "+e.message}
   const flatten=bs=>bs.flatMap(b=>[b,...flatten(b.nest||[])]);
   const blocks=converted?flatten(converted.blocks):[];
   results.push({line,key,input,observed:keys.includes(key),keys:[...keys],counts:converted?[converted.validatedBlocks,converted.visitedBlocks]:null,cmds:blocks.map(b=>b.cmd),allocated:allocations.length,uniqueIds:new Set(blocks.map(b=>b.id)).size===blocks.length,roundtrip,error});
  }}finally{window.automatorBlocksMap=original;ids.next=next}
  const a=UIID.next(),b=blockifyTextAutomator("stop\n").blocks[0]?.id,c=UIID.next();
  if(!(a<b&&b<c))throw Error("shared identity sequence");
  if(!results.find(x=>x.line===1105).observed||!results.find(x=>x.line===280).observed)throw Error("catalog probe not observing basic routes");
  return {results,observed:results.filter(x=>x.observed).length,sharedSequence:a<b&&b<c};
 });
 await run("G702","Draft over limit, real CodeMirror, undo/redo and tab guard",()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;
  const script=AutomatorBackend.newScript(),id=script.id;AutomatorData.selectEditorScript(id);ui.view.tabs.reality.automator.editorScriptID=id;
  player.reality.automator.type=AUTOMATOR_TYPE.TEXT;
  AutomatorTextUI.initialize();const editor=AutomatorTextUI.editor;
  const oldTab=ui.view.tab,oldSub=ui.view.subtab;
  const saved="// saved";script.persistent.content=saved;editor.setValue(saved);
  const draft="//"+"x".repeat(AutomatorData.MAX_ALLOWED_SCRIPT_CHARACTERS);editor.setValue(draft);
  const size=AutomatorData.singleScriptCharacters(),within=AutomatorData.isWithinLimit();script.save("// rejected");
  if(size!==draft.length||within||script.persistent.content!==saved)throw Error("unsaved draft limit");
  editor.setValue(saved);AutomatorData.clearUndoData();AutomatorData.undoBuffer=["// previous"];
  const before=[...AutomatorData.undoBuffer];AutomatorData.undoScriptEdit();
  if(JSON.stringify(before)!==JSON.stringify(AutomatorData.undoBuffer)||script.persistent.content!==saved)throw Error("tab guard");
  const cases=[];
  try{
   ui.view.tab=Tab.reality.key;ui.view.subtab=Tab.reality.automator.key;
   if(Tabs.current._currentSubtab.name!=="Automator")throw Error("tab fixture "+Tabs.current._currentSubtab.name);
   AutomatorData.undoScriptEdit();if(script.persistent.content!=="// previous"||editor.getValue()!=="// previous")throw Error("text undo");
   AutomatorData.redoScriptEdit();if(script.persistent.content!==saved||editor.getValue()!==saved)throw Error("text redo");
   cases.push({mode:"text",undo:true,redo:true,undoBuffer:[...AutomatorData.undoBuffer]});
   player.reality.automator.type=AUTOMATOR_TYPE.BLOCK;
   BlockAutomator.updateEditor(saved);AutomatorData.clearUndoData();AutomatorData.undoBuffer=["stop"];
   AutomatorData.undoScriptEdit();if(script.persistent.content!=="stop"||BlockAutomator.lines[0]?.cmd!=="STOP")throw Error("block undo");
   AutomatorData.redoScriptEdit();if(script.persistent.content!==saved||BlockAutomator.lines[0]?.cmd!=="COMMENT")throw Error("block redo");
   cases.push({mode:"block",undo:true,redo:true,undoBuffer:[...AutomatorData.undoBuffer]});
  }finally{ui.view.tab=oldTab;ui.view.subtab=oldSub}
  return {draft:size,within,savedUnchanged:true,tabGuard:true,cases};
 });
 await run("G703","Conversion and presentation lifecycle, live mapping and line highlight",()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;
  const script=AutomatorBackend.newScript(),id=script.id;AutomatorData.selectEditorScript(id);ui.view.tabs.reality.automator.editorScriptID=id;
  player.reality.automator.type=AUTOMATOR_TYPE.TEXT;AutomatorTextUI.initialize();
  const editor=AutomatorTextUI.editor,text="if AM > 1 {\n stop\n}\nstop";script.persistent.content=text;editor.setValue(text);
  AutomatorHighlighter.updateHighlightedLine(2,LineEnum.Active);
  if(AutomatorHighlighter.lines.active!==2)throw Error("text highlight");
  AutomatorHighlighter.updateHighlightedLine(3,LineEnum.Active);AutomatorHighlighter.clearAllHighlightedLines();
  if(AutomatorHighlighter.lines.active!==-1)throw Error("highlight clear");
  AutomatorBackend.changeModes(id);if(player.reality.automator.type!==AUTOMATOR_TYPE.BLOCK||script.persistent.content!==text)throw Error("text to blocks");
  const ids=BlockAutomator._idArray.slice(),mapping=[1,2,3,4].map(n=>AutomatorBackend.translateLineNumber(n));
  const expected=[1,2,3,4].map(n=>n-ids.slice(0,n).filter(x=>!x).length);if(JSON.stringify(mapping)!==JSON.stringify(expected)||ids[2]!==undefined)throw Error("block projection "+JSON.stringify({mapping,ids}));
  AutomatorHighlighter.updateHighlightedLine(2,LineEnum.Active);if(AutomatorHighlighter.lines.active!==2)throw Error("block highlight");
  const reconstructed=BlockAutomator.parseLines(BlockAutomator.lines).join("\n");AutomatorBackend.changeModes(id);
  if(player.reality.automator.type!==AUTOMATOR_TYPE.TEXT||script.persistent.content!==reconstructed)throw Error("block to text");
  AutomatorBackend.clearEditor();if(editor.getValue()!=="")throw Error("clear text");
  player.reality.automator.type=AUTOMATOR_TYPE.BLOCK;BlockAutomator.updateEditor("stop");
  const timer=window.setTimeout,tasks=[];let immediate;
  try{window.setTimeout=(fn,ms)=>{tasks.push([fn,ms]);return 1};AutomatorBackend.clearEditor();immediate=BlockAutomator.lines.length;for(const [fn] of tasks)fn()}finally{window.setTimeout=timer}
  if(immediate!==1||BlockAutomator.lines.length!==0||tasks.length!==1||tasks[0][1]!==0)throw Error("block clear timing");
  return {mapping,ids:ids.map(v=>v===undefined?null:v===0?0:"id"),original:text,reconstructed,clearText:true,clearBlock:{immediate,delayed:0,timer:0},highlight:true};
 });
 await run("G704","Scroller lifecycle: live text height, block gutter and initialization guards",()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;
  const prev=AutomatorTextUI.editor;let earlyText=null;player.reality.automator.type=AUTOMATOR_TYPE.TEXT;
  try{AutomatorTextUI.editor=null;AutomatorScroller.scrollToLine(1)}catch(e){earlyText=e.name}finally{AutomatorTextUI.editor=prev}
  AutomatorTextUI.initialize();const container=AutomatorTextUI.container;
  document.body.appendChild(container);AutomatorTextUI.editor.setSize(300,90);AutomatorTextUI.editor.setValue(Array.from({length:40},()=>"// line").join("\n"));AutomatorTextUI.editor.refresh();
  const textEl=document.querySelector(".CodeMirror-scroll");const height=AutomatorTextUI.editor.defaultTextHeight();if(!textEl||height<=0)throw Error("text scroller fixture");
  AutomatorScroller.scrollToLine(30);const textTop=textEl.scrollTop;
  player.reality.automator.type=AUTOMATOR_TYPE.BLOCK;BlockAutomator.editor=null;AutomatorScroller.scrollToLine(10);
  const el=document.createElement("div"),content=document.createElement("div"),gutter=document.createElement("div");el.style.cssText="height:100px;width:100px;overflow:auto";content.style.height="2000px";el.appendChild(content);document.body.appendChild(el);BlockAutomator.editor=el;BlockAutomator.gutter=gutter;
  AutomatorScroller.scrollToLine(20);const blockTop=el.scrollTop,offset=gutter.style.bottom;if(blockTop<=0||offset!==blockTop+"px")throw Error("block gutter "+JSON.stringify({blockTop,offset}));
  AutomatorScroller.scrollToLine(1);if(el.scrollTop!==0||gutter.style.bottom!=="0px")throw Error("block scroll back");
  return {earlyText,textHeightPositive:height>0,textScrolled:textTop>0,earlyBlockNoThrow:true,blockScrolled:blockTop>0,gutterOffsetMatches:true,blockScrollBack:true};
 });

};

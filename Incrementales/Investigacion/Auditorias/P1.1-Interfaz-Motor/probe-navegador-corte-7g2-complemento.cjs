// Characterization of the existing disposable laboratory runtime, not modifications.
module.exports=async function(browser,scenario){
 const run=(id,title,fn)=>scenario(browser,id,title,page=>page.evaluate(fn));
 await run("G702","Draft over limit, real CodeMirror, undo/redo and tab guard",()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;
  const script=AutomatorBackend.newScript(),id=script.id;AutomatorData.selectEditorScript(id);ui.view.tabs.reality.automator.editorScriptID=id;
  player.reality.automator.type=AUTOMATOR_TYPE.TEXT;
  AutomatorTextUI.initialize();const editor=AutomatorTextUI.editor;
  const oldTab=ui.view.tab,oldSub=ui.view.subtab;
  const sub=Tabs.all.flatMap(t=>t.subtabs).find(t=>t.name==="Automator");if(!sub)throw Error("Automator subtab absent");const parent=sub._parent,oldCurrent=parent._currentSubtab;
  const saved="// saved";script.persistent.content=saved;editor.setValue(saved);
  const draft="//"+"x".repeat(AutomatorData.MAX_ALLOWED_SCRIPT_CHARACTERS);editor.setValue(draft);
  const size=AutomatorData.singleScriptCharacters(),within=AutomatorData.isWithinLimit();script.save("// rejected");
  if(size!==draft.length||within||script.persistent.content!==saved)throw Error("unsaved draft limit");
  editor.setValue(saved);AutomatorData.clearUndoData();AutomatorData.undoBuffer=["// previous"];
  const before=[...AutomatorData.undoBuffer];AutomatorData.undoScriptEdit();
  if(JSON.stringify(before)!==JSON.stringify(AutomatorData.undoBuffer)||script.persistent.content!==saved)throw Error("tab guard");
  const cases=[];
  try{
   parent._currentSubtab=sub;ui.view.tab=parent.key;ui.view.subtab=sub.key;
   if(Tabs.current._currentSubtab.name!=="Automator")throw Error("tab fixture "+Tabs.current._currentSubtab.name);
   AutomatorData.undoScriptEdit();if(script.persistent.content!=="// previous"||editor.getValue()!=="// previous")throw Error("text undo");
   AutomatorData.redoScriptEdit();if(script.persistent.content!==saved||editor.getValue()!==saved)throw Error("text redo");
   cases.push({mode:"text",undo:true,redo:true,undoBuffer:[...AutomatorData.undoBuffer]});
   player.reality.automator.type=AUTOMATOR_TYPE.BLOCK;
   BlockAutomator.updateEditor(saved);AutomatorData.clearUndoData();AutomatorData.undoBuffer=["stop"];
   AutomatorData.undoScriptEdit();if(script.persistent.content!=="stop"||BlockAutomator.lines[0]?.cmd!=="STOP")throw Error("block undo");
   AutomatorData.redoScriptEdit();if(script.persistent.content!==saved||BlockAutomator.lines[0]?.cmd!=="COMMENT")throw Error("block redo");
   cases.push({mode:"block",undo:true,redo:true,undoBuffer:[...AutomatorData.undoBuffer]});
  }finally{parent._currentSubtab=oldCurrent;ui.view.tab=oldTab;ui.view.subtab=oldSub}
  return {draft:size,within,savedUnchanged:true,tabGuard:true,cases};
 });
 await run("G705","BLOB syntax exact lexer and catalogue path",()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;
  const original=window.automatorBlocksMap,keys=[];const descriptors=Object.getOwnPropertyDescriptors(original);
  for(const [key,d] of Object.entries(descriptors)) Object.defineProperty(original,key,{configurable:true,enumerable:d.enumerable,get(){keys.push(key);return d.value}});
  const result=[];
  try{for(const input of ["blob","blob  ","blob  \n"]){keys.length=0;let converted=null,error=null;try{converted=blockifyTextAutomator(input+"\n")}catch(e){error=e.name+": "+e.message}
    result.push({input,keys:[...keys],counts:converted?[converted.validatedBlocks,converted.visitedBlocks]:null,cmds:converted?converted.blocks.map(b=>b.cmd):[],error});
  }}finally{Object.defineProperties(original,descriptors)}
  return {result,observed:result.some(x=>x.keys.includes("BLOB")&&x.cmds.includes("BLOB"))};
 });
};

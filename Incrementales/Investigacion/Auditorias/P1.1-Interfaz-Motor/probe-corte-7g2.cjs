const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const map=require("./corte-7g1-mapa.json"),root=process.argv[2],sources={};
const blob=s=>crypto.createHash("sha1").update("blob "+Buffer.byteLength(s)+"\0").update(s).digest("hex");
for(const [p,h] of Object.entries(map.sourceBlobs)){sources[p]=fs.readFileSync(path.join(root,p),"utf8");assert.equal(blob(sources[p]),h,p);}
const file=s=>Object.keys(sources).find(p=>p.endsWith(s));
const direct=map.refs.filter(r=>!["catalogo","identidad"].includes(r.package)),hits={},scenarios=[],current=[];
assert.equal(direct.length,27);
const backend=file("automator-backend.js"),lines=sources[backend].split("\n");
for(const r of [...direct].sort((a,b)=>b.currentLine-a.currentLine||b.column-a.column)){
 const i=r.currentLine-1,c=r.column-1;assert.equal(sources[backend].split("\n")[i],r.statement);assert.equal(lines[i].slice(c,c+r.symbol.length),r.symbol);
 lines[i]=lines[i].slice(0,c)+'(hit('+JSON.stringify(r.id)+'),'+r.symbol+')'+lines[i].slice(c+r.symbol.length);
}
const src=lines.join("\n"),section=(s,a,b)=>{const start=s.indexOf(a),end=s.indexOf(b,start+1);assert(start>=0&&end>start,a);return s.slice(start,end);};
const actual=(s,a,b)=>section(s,a,b).replace(/export const /g,"const ");
const code=actual(src,"export const AutomatorData","export const AutomatorBackend")+
 "const AutomatorBackend={"+section(src,"  translateLineNumber(num)","  get currentLineNumber()")+section(src,"  changeModes(scriptID","  stack: {")+
 "saveScript(id,data){trace.push(['save',id,data,player.reality.automator.type,player.reality.automator.scripts[id].content]);player.reality.automator.scripts[id].content=data;},findScript(){return {compile(){trace.push(['compile'])}}}};"+
 actual(sources[file("AutomatorBlockEditor.vue")],"export const BlockAutomator","</script>")+
 actual(sources[file("AutomatorTextEditor.vue")],"export const AutomatorTextUI","</script>")+
 "Object.assign(globalThis,{AutomatorData,AutomatorBackend,AutomatorHighlighter,AutomatorScroller,BlockAutomator,AutomatorTextUI});";
const trace=[],timers=[],textScroll={clientHeight:100,scrollTop:0,scrollTo(x,y){this.scrollTop=y;trace.push(["text-scroll",y]);}};
const blockScroll={clientHeight:100,scrollTop:0,scrollTo(x,y){this.scrollTop=y;trace.push(["block-scroll",y]);}};
let draft="",dom=textScroll;
const editor={doc:{size:2},getDoc(){return {getValue:()=>draft}},setValue(v){draft=v;trace.push(["text",v])},defaultTextHeight:()=>20,
 removeLineClass(...args){trace.push(["remove",...args])},addLineClass(...args){trace.push(["add",...args])},clearHistory(){trace.push(["history"])},clearGutter(v){trace.push(["gutter",v])},on(){}};
const a={type:0,state:{editorScript:1},scripts:{1:{id:1,content:"saved"},2:{id:2,content:""}}};
const context=vm.createContext({hit(id){(hits[id]??=[]).push(current[0])},trace,player:{reality:{automator:a}},AUTOMATOR_TYPE:{TEXT:0,BLOCK:1},Tabs:{current:{_currentSubtab:{name:"Automator"}}},ui:{view:{tabs:{reality:{automator:{lines:[],editorScriptID:1}}}}},document:{querySelector:()=>dom,createElement:()=>({appendChild(){}})},CodeMirror:{fromTextArea:()=>editor},setTimeout:(f,ms)=>timers.push([f,ms]),Tutorial:{moveOn:()=>trace.push(["tutorial"])},TUTORIAL_STATE:{AUTOMATOR:1},EventHub:{ui:{dispatch:e=>trace.push(["event",e,a.type])}},GAME_EVENT:{AUTOMATOR_TYPE_CHANGED:"changed"},compile:()=>({errors:[]}),blockifyTextAutomator:s=>{trace.push(["blockify",s]);return {blocks:[{cmd:"COMMENT",singleTextInput:s,id:9}]}}});
vm.runInContext("Array.prototype.countWhere=function(f){return this.filter(f).length};"+code,context);
const {AutomatorData:D,AutomatorBackend:B,AutomatorHighlighter:H,AutomatorScroller:S,BlockAutomator:K,AutomatorTextUI:T}=context;
const plain=v=>JSON.parse(JSON.stringify(v));const eq=(x,y)=>assert.deepEqual(plain(x),plain(y));
function test(name,fn){current[0]=name;trace.length=0;const result=fn();scenarios.push({name,result:plain(result??null),trace:plain(trace)});}
T.editor=editor;K.editor=blockScroll;K.gutter={style:{}};
test("borrador texto y límites",()=>{draft="x".repeat(10000);a.scripts[2].content="x".repeat(50000);assert.equal(D.singleScriptCharacters(),10000);assert.equal(D.totalScriptCharacters(),60000);assert(D.isWithinLimit());a.scripts[2].content+="x";assert(!D.isWithinLimit());draft+="x";assert(!D.isWithinLimit());assert.equal(a.scripts[1].content,"saved");T.editor=null;assert.equal(D.singleScriptCharacters(),0);T.editor=editor;return [10000,60000,false,0]});
test("borrador bloques anidados",()=>{a.type=1;K.lines=[{cmd:"IF",nested:true,id:8,nest:[{cmd:"COMMENT",id:0,singleTextInput:"test"}]}];const text=K.parseLines(K.lines).join("\n");eq(text,"IF {\n\t// test\n}");assert.equal(D.singleScriptCharacters(),text.length);return text});
test("undo redo bloque y texto con guardas",()=>{for(const mode of [0,1]){a.type=mode;a.scripts[1].content="after";D.clearUndoData();D.pushUndoData("before",1);context.Tabs.current._currentSubtab.name="Other";D.undoScriptEdit();assert.equal(D.currentScriptText(),"after");context.Tabs.current._currentSubtab.name="Automator";D.undoScriptEdit();assert.equal(D.currentScriptText(),"before");eq(D.redoBuffer,["after"]);context.Tabs.current._currentSubtab.name="Other";D.redoScriptEdit();assert.equal(D.currentScriptText(),"before");context.Tabs.current._currentSubtab.name="Automator";D.redoScriptEdit();assert.equal(D.currentScriptText(),"after");eq(D.undoBuffer,["before"]);D.redoScriptEdit();assert.equal(D.currentScriptText(),"after");}eq(trace.map(x=>x[0]),["save","text","save","text","save","blockify","save","blockify"]);return D.currentScriptText()});
test("resaltado texto y bloques",()=>{a.type=0;H.updateHighlightedLine(2,"active");assert.equal(H.lines.active,2);H.updateHighlightedLine(1,"active");eq(trace.slice(4,8).map(x=>x.slice(0,3)),[["remove",1,"background"],["remove",1,"gutter"],["add",0,"background"],["add",0,"gutter"]]);H.clearAllHighlightedLines();assert.equal(trace.filter(x=>x[0]==="remove").length,16);eq(H.lines,{active:-1,event:-1,error:-1});T.editor=null;H.updateHighlightedLine(2,"error");assert.equal(H.lines.error,-1);H.clearAllHighlightedLines();T.editor=editor;a.type=1;H.updateHighlightedLine(3,"event");assert.equal(H.lines.event,3);H.clearAllHighlightedLines();eq(H.lines,{active:-1,event:-1,error:-1});return H.lines});
test("scroll texto y temprano",()=>{a.type=0;S.scrollToLine(8);assert.equal(textScroll.scrollTop,100);S.scrollToLine(1);assert.equal(textScroll.scrollTop,20);dom=null;S.scrollToLine(4);T.editor=null;assert.throws(()=>S.scrollToLine(4),{name:"TypeError"});T.editor=editor;dom=textScroll;return {early:"TypeError",position:textScroll.scrollTop}});
test("scroll bloques y línea cero",()=>{a.type=1;K.lines=[{cmd:"IF",id:8,nested:true,nest:[{cmd:"COMMENT",id:0}]},{cmd:"COMMENT",id:9}];const mapping=[1,2,3,4].map(x=>B.translateLineNumber(x));eq(mapping,[1,1,1,2]);S.scrollToLine(8);assert.equal(blockScroll.scrollTop,181.5);assert.equal(K.gutter.style.bottom,"181.5px");S.scrollToRawLine(4);assert.equal(blockScroll.scrollTop,34.5);K.editor=null;S.scrollToLine(8);K.editor=blockScroll;a.type=0;assert.equal(B.translateLineNumber(4),4);return mapping});
test("conversión normal y recuperación",()=>{a.type=0;draft="notify test";B.changeModes(1);assert.equal(a.type,1);eq(trace.map(x=>x[0]),["tutorial","blockify","save","event"]);assert.equal(trace[2][3],0);assert.equal(trace[3][2],1);const toBlock=plain(trace);trace.length=0;B.changeModes(1);assert.equal(a.type,0);eq(trace.map(x=>x[0]),["tutorial","save",...Array(12).fill("remove"),"event"]);assert.equal(trace[1][3],1);const normal=plain(trace);trace.length=0;a.type=1;a.scripts[1].content="unparseable";D.needsRecompile=false;B.changeModes(1,{preserveText:true});assert.equal(a.type,0);assert(D.needsRecompile);assert.equal(D.currentScriptText(),"unparseable");eq(trace.map(x=>x[0]),["tutorial","compile",...Array(12).fill("remove"),"event"]);return {toBlock,normal,preserved:D.currentScriptText()}});
test("limpieza texto existente y sin editor; bloque diferido",()=>{a.type=0;draft="x";B.clearEditor();assert.equal(draft,"");eq(trace.map(x=>x[0]),["text","history","gutter"]);T.editor=null;B.clearEditor();assert.equal(T.editor,editor);a.type=1;K.lines=[{cmd:"COMMENT",id:1}];B.clearEditor();assert.equal(K.lines.length,1);assert.equal(timers.length,1);assert.equal(timers[0][1],0);timers.shift()[0]();assert.equal(K.lines.length,0);return {text:draft,blocks:K.lines.length}});
test("guardado real: límites, compilación y parada controlada",()=>{
 a.type=0;a.scripts[2].content="";a.scripts[1].content="saved";a.state.topLevelScript=1;D.clearUndoData();
 const originalSave=B.saveScript,originalFind=B.findScript,originalCompile=context.compile;
 context.compile=text=>{trace.push(["compile-real-call",text.length]);return {errors:[],compiled:[]}};
 vm.runInContext(section(src,"export class AutomatorScript","export const AutomatorData").replace("export class","class")+";globalThis.Script=AutomatorScript;globalThis.realSave=({"+section(src,"  saveScript(id, data)","  newScript()")+"}).saveScript;",context);
 const script=new context.Script(1);B.saveScript=context.realSave;B.findScript=id=>id===1?script:undefined;B.state=a.state;B.stop=()=>trace.push(["stop"]);
 draft="valid";B.saveScript(1,draft);assert.equal(D.currentScriptText(),"valid");
 draft="x".repeat(10001);B.saveScript(1,draft);assert.equal(D.currentScriptText(),"valid");assert.equal(trace.filter(x=>x[0]==="stop").length,2);
 assert.equal(trace.filter(x=>x[0]==="compile-real-call").length,3);
 B.saveScript=originalSave;B.findScript=originalFind;context.compile=originalCompile;
 return {saved:D.currentScriptText(),blockedLength:10001,stopCalls:2};
});
for(const r of direct)assert(hits[r.id]?.length,r.id);
console.log(JSON.stringify({scope:"controlled original consumer and provider bodies; browser evidence 7G.1 reused separately",sourceBlobs:map.sourceBlobs,coverage:direct.map(r=>({id:r.id,package:r.package,scenarios:[...new Set(hits[r.id])],hits:hits[r.id].length})),scenarios},null,2));

// K1: characterize actual backend/command source in VM with controlled external authorities.
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),assert=require("node:assert/strict");
const root=process.argv[2],read=p=>fs.readFileSync(path.join(root,"src/sistemas/automatizacion/ejecucion/core/automator",p),"utf8");
const strip=s=>s.replace(/^import .*;\n/gm,"").replaceAll("export const ","const ").replaceAll("export class ","class ");
const backend=read("automator-backend.js"),commands=read("automator-commands.js"),plain=x=>JSON.parse(JSON.stringify(x));
const cases=[];
function setup({scripts={},editor=0,fault="",max=2,previous=false}={}){
 const trace=[],sentinel=Error("K1 sentinel"),player={reality:{automator:{scripts:plain(scripts),state:{editorScript:editor,topLevelScript:editor,mode:2,repeat:false,stack:[]},type:0}},options:{automatorEvents:{maxEntries:max,clearOnRestart:false}}};
 let api,watch=true;
 const snap=()=>({scripts:plain(player.reality.automator.scripts),editor:player.reality.automator.state.editorScript,mode:api.B.mode,stack:plain(player.reality.automator.state.stack),completed:api.B.hasJustCompleted,undo:plain(api.D.undoBuffer),redo:plain(api.D.redoBuffer),chars:api.D.charsSinceLastUndoState,log:plain(api.D.eventLog),last:api.D.lastEvent});
 const mark=(stage,args=[])=>{if(!watch)return;trace.push({stage,args:plain(args),state:snap()});if(stage===fault)throw sentinel;};
 const n={automator(...a){assert.equal(this,n);mark("automator",a);},error(...a){assert.equal(this,n);mark("error",a);}};
 const ctx=vm.createContext({player,GameUI:{notify:n},AutomatorTextUI:{editor:null},T:{},GAME_EVENT:{BIG_CRUNCH_AFTER:1,ETERNITY_RESET_AFTER:2,REALITY_RESET_AFTER:3,AUTOMATOR_SAVE_CHANGED:4},EventHub:{logic:{on(){}},dispatch(...a){mark("event",a);}},Time:{thisRealityRealTime:{totalSeconds:12.5}},compile(text){mark("compile",[text]);return {compiled:text==="invalid fixture"?undefined:[],errors:text==="invalid fixture"?["fixture"]:[]};}});
 vm.runInContext("Date.now=()=>10000;\n"+strip(backend)+"\n"+strip(commands)+"\nthis.api={B:AutomatorBackend,D:AutomatorData,C:AutomatorCommands,S:AUTOMATOR_COMMAND_STATUS};",ctx);api=ctx.api;
 api.D.undoBuffer=["old"];api.D.redoBuffer=["redo"];api.D.charsSinceLastUndoState=12;
 if(previous){api.D.eventLog=[{message:"previous",line:7,thisReality:12,timestamp:9000,timegap:0}];api.D.lastEvent=9000;}
 for(const [obj,method,stage] of [[api.D,"selectEditorScript","select"],[api.D,"clearUndoData","clear"],[api.D,"logCommandEvent","log"],[api.B,"stop","stop"]]){
  const old=obj[method];obj[method]=function(...a){assert.equal(this,obj);mark(stage,a);return old.apply(this,a);};
 }
 const run=fn=>{trace.length=0;const before=snap();let result=null,error=null;try{const r=fn();result=r===undefined?"undefined":r;}catch(e){assert.equal(e,sentinel);error=e.message;}return {before,after:snap(),trace:plain(trace),result,error};};
 return {api,player,ctx,mark,run,snap,sentinel,silence(fn){watch=false;try{return fn();}finally{watch=true;}}};
}
const fixtures=[{},{"1":{id:1,name:"Existing",content:"original"}},{"1":{id:1,name:"Existing",content:"original"},"3":{id:3,name:"Later",content:"other"}}];
for(const scripts of fixtures)for(const [name,content] of [["Existing","notify \"one\""],["Unicode Ω",""],["Malformed","invalid fixture"]])for(const fault of ["","compile","automator","select","clear","event"]){
 const editor=Object.keys(scripts).length?1:0,f=setup({scripts,editor,fault}),id=scripts[1]?2:1;
 const r=f.run(()=>f.api.D.createNewScript(content,name));
 const expected=["compile","automator","select","clear","event"],cut=expected.indexOf(fault);
 assert.deepEqual(r.trace.map(t=>t.stage),cut>=0?expected.slice(0,cut+1):expected);
 assert.equal(r.error,cut>=0?f.sentinel.message:null);
 assert.deepEqual(r.after.scripts,{...scripts,[id]:{id,name,content}});
 assert.equal(r.after.editor,cut>=0&&cut<=2?editor:id);
 assert.deepEqual(r.after.undo,cut>=0&&cut<=3?["old"]:[]);
 assert.deepEqual(r.after.redo,cut>=0&&cut<=3?["redo"]:[]);
 assert.equal(r.after.chars,cut>=0&&cut<=3?12:0);
 if(cut!==0){assert.deepEqual(r.trace[1].args,['Imported Script "'+name+'"']);assert.equal(r.trace[1].state.editor,editor);}
 cases.push({kind:"import",name,content,fault,...r});
}
function compiled(f,kind,i,token='"tail"'){
 const c=f.api.C.find(x=>x.id===kind);
 const ast=kind==="notify"?{Notify:[{startLine:i}],StringLiteral:[{image:token}]}:{Comment:[{startLine:i}]};
 assert.equal(c.validate(ast),true);
 const run=c.compile(ast);return {lineNumber:i,run};
}
for(const count of [0,1,99,100,101])for(const suffix of [false,true])for(const fault of ["","error","log","stop"]){
 const f=setup({fault}),B=f.api.B,arr=Array.from({length:count},(_,i)=>compiled(f,"comment",i+1));
 if(suffix)arr.push(compiled(f,"notify",count+1));
 f.silence(()=>B.reset(arr));const r=f.run(()=>B.step());
 const tail= suffix&&count<100, excessive=count>=100&&(suffix||count>100),terminal=!suffix&&count>0&&count<=100;
 const ideal=excessive?["error","log","stop"]:tail?["automator","log","stop"]:terminal?["stop","stop"]:[];
 const cut=ideal.indexOf(fault),expected=cut>=0?ideal.slice(0,cut+1):ideal;
 assert.deepEqual(r.trace.map(t=>t.stage),expected);
 assert.equal(r.error,cut>=0?f.sentinel.message:null);
 if(excessive){assert.deepEqual(r.trace[0].args,["Automator halted - too many consecutive no-ops detected"]);assert.equal(r.trace[0].state.stack[0].lineNumber,101);}
 if(tail)assert.deepEqual(r.trace[0].args,['Automator: "tail"']);
 if(cut<0){assert.equal(r.result,tail);assert.deepEqual(r.after.stack,[]);if(ideal.length)assert.equal(r.after.mode,1);}
 else assert.equal(r.after.mode,2);
 const didLog=ideal.includes("log")&&(cut<0||cut>ideal.indexOf("log"));
 assert.equal(r.after.log.length,didLog?1:0);
 if(didLog){assert.equal(r.after.log[0].line,excessive?101:count+1);assert.equal(r.after.log[0].timestamp,10000);}
 cases.push({kind:"step",count,suffix,fault,...r});
}
for(const token of ['""','"K1: a b"','"Ω <text>"',"''","'single quote'"])for(const line of [1,42])for(const max of [1,2])for(const fault of ["","automator","log"]){
 const f=setup({fault,max,previous:true}),C=f.api.C.find(x=>x.id==="notify");
 const ast={Notify:[{startLine:line}],[token.startsWith("'")?"StringLiteralSingleQuote":"StringLiteral"]:[{image:token}]};
 assert.equal(C.validate(ast),true);assert.equal(ast.startLine,line);
 const run=C.compile(ast),r=f.run(()=>run());
 assert.deepEqual(r.trace.map(t=>t.stage),fault==="automator"?["automator"]:["automator","log"]);
 assert.deepEqual(r.trace[0].args,["Automator: "+token]);
 assert.equal(r.error,fault?f.sentinel.message:null);
 if(!fault){assert.equal(r.result,f.api.S.NEXT_INSTRUCTION);assert.equal(r.after.log.length,max);
  assert.deepEqual(r.after.log.at(-1),{message:"NOTIFY call: "+token,line,thisReality:12.5,timestamp:10000,timegap:1000});assert.equal(r.after.last,10000);
 }else{assert.deepEqual(r.after.log,r.before.log);assert.equal(r.after.last,9000);}
 cases.push({kind:"notify",token,line,max,fault,...r});
}
for(const c of cases)console.log("K1_ISOLATED "+JSON.stringify(c));
console.log("K1_ISOLATED_PASS "+cases.length);

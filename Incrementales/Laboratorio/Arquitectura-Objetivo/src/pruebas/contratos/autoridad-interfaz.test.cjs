const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const {manifest,reverseFunctionalPresentation,blob}=require("./revertir-autoridad-interfaz.cjs");
const {reversePresentationWrites}=require("./revertir-escrituras-interfaz.cjs");
const root=path.resolve(__dirname,"../../.."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
const ad="src/datos/dominios/progresion/core/secret-formula/achievements/secret-achievements.js",ef="src/datos/dominios/progresion/core/secret-formula/celestials/effarig.js",boot="src/motor/simulacion/merge-globals.js",port="src/motor/comandos/core/functional-presentation.js",adapter="src/interfaz/proyecciones/core/functional-presentation-adapter.js",timer="src/sistemas/progresion/desbloqueos/core/achievements/achievement-timer.js",notation="src/interfaz/proyecciones/core/notations.js",tabs="src/interfaz/proyecciones/core/tabs.js",owner="src/sistemas/progresion/niveles/core/celestials/effarig.js";
const src=(p,old)=>old?reverseFunctionalPresentation(root,p):read(p);
const clean=s=>s.replace(/^import .*;\n/gm,"").replaceAll("export const ","const ");
const run=(s,c)=>vm.runInContext(s,c);
const fragment=(s,r)=>{const m=s.match(r);assert(m,r.toString());return m[1];};
function bind(c){
 run(clean(reversePresentationWrites(root,port)),c);
 run(clean(reversePresentationWrites(root,adapter)),c);
}
function req(c,id,old) {
 const s=src(ad,old),r=id===16?/checkRequirement: (\(\) => AchievementTimers\.pain\s*\.check\([^\n]+\)),/:/checkRequirement: (\(\) => AchievementTimers\.stats\.check\([^\n]+\)),/;
 assert.match(s,new RegExp("id: "+id+",[\\s\\S]*?checkEvent: GAME_EVENT\\.GAME_TICK_AFTER"));
 return run("("+fragment(s,r)+")",c);
}
test("AF-N01 exact predecessor hashes, two new modules and bounded composition",()=>{
 for(const e of manifest.files)assert.equal(blob(reverseFunctionalPresentation(root,e.path)),e.previousBlob);
 for(const e of manifest.newFiles)assert.equal(blob(reversePresentationWrites(root,e.path)),e.blob);
 assert.equal(manifest.files.length,4);
 assert(!/\b(Notations|Tab)\b/.test(read(ad).match(/checkRequirement: \(\) => AchievementTimers\.(?:pain|stats)[\s\S]*?checkEvent/g).join("")));
 assert(!/\b(ui|Tab)\b/.test(fragment(read(ef),/adjuster: \{([\s\S]*?)\n  \},/)));
 assert.equal(read(boot).split('import "@/interfaz/proyecciones/core/functional-presentation-adapter.js";').length-1,1);
 assert(!/\b(player|ui|Tab|Notations)\s*\./.test(read(port)));
});
test("AF-N02 port rejects incomplete or duplicate providers and observes live state synchronously",()=>{
 const c=vm.createContext({});run(clean(reversePresentationWrites(root,port)),c);const p=run("FunctionalPresentation",c);
 assert.throws(()=>p.statisticsAreOpen(),/not registered/);
 assert.throws(()=>p.register({statisticsAreOpen(){}}),/Invalid/);
 let status=false,count=0;
 p.register({effectiveNotationIsPainful:()=>undefined,statisticsAreOpen:()=>status,requestGlyphWeightsPanel:()=>count++});
 assert.equal(p.effectiveNotationIsPainful(),undefined);assert.equal(p.statisticsAreOpen(),false);
 status=true;assert.equal(p.statisticsAreOpen(),true);p.requestGlyphWeightsPanel();assert.equal(count,1);
 assert.throws(()=>p.register({}),/already registered/);
});
function fixture(old){
 let reads=0;const u={notation:{isPainful:true},view:{tab:"dimensions"}};
 const c=vm.createContext({ui:u,GameUI:{initialized:false},Notation:{mixedScientific:{}},Time:{deltaTime:9999,unscaledDeltaTime:{totalSeconds:1}},PlayerProgress:{eternityUnlocked:()=>c.unlocked},unlocked:false});
 const g=fragment(read(notation),/(get current\(\) \{[\s\S]*?\n  \})/);
 const n=run("({"+g+"})",c);
 Object.defineProperty(c,"Notations",{get(){reads++;return n;}});
 const ts=read(tabs),tabClass=fragment(ts,/(class TabState \{[\s\S]*?\n\})\n\nexport const Tab/);
 const T=run("("+tabClass+")",c),stat=Object.create(T.prototype);stat.config={key:"statistics"};c.Tab={statistics:stat};
 run(clean(read(timer)),c);c.timers=run("AchievementTimers",c);
 if(!old)bind(c);
 return {c,u,reads:()=>reads,pain:req(c,16,old),stats:req(c,44,old)};
}
test("AF-T03 actual effective notation fallback, short circuit, real time and threshold",()=>{
 function trial(old){
  const x=fixture(old),{c,u,pain}=x,T=c.timers.pain,trace=[];
  const check=()=>{trace.push([pain(),T.time,x.reads()]);};
  check();assert.equal(x.reads(),0);
  c.unlocked=true;check();assert.equal(T.time,0);
  c.GameUI.initialized=true;check();assert.equal(T.time,1);
  u.notation={};check();assert.equal(T.time,0);
  u.notation={isPainful:true};T.time=598;
  check();check();assert.equal(T.time,600);
  c.GameUI.initialized=false;check();assert.equal(T.time,0);
  return trace;
 }
 assert.deepEqual(trial(false),trial(true));
});
test("AF-T04 actual navigation getter, interruption, real clock and threshold",()=>{
 function trial(old){
  const {u,c,stats}=fixture(old),T=c.timers.stats,trace=[];
  const check=()=>trace.push([stats(),T.time]);
  check();u.view.tab="statistics";check();assert.equal(T.time,1);
  u.view.tab="dimensions";check();assert.equal(T.time,0);
  u.view.tab="statistics";T.time=898;check();check();assert.equal(T.time,900);
  return trace;
 }
 assert.deepEqual(trial(false),trial(true));
});
test("AF-T05 actual purchase and navigation bodies preserve guards, quote-panel-tab ordering, hidden flags, notification and event",()=>{
 function trial(old,initial,automatic,quoteAlreadyOpen,quotePreviouslySeen,repeat){
  let balance=initial,unlocked=false,panel=false,quoteOpen=quoteAlreadyOpen,seen=quotePreviouslySeen;
  const trace=[],notifications=new Set(["realityglyphs"]);
  const ui={view:{tab:"dimensions",subtab:"antimatter",initialized:true,tabs:{reality:{set openGlyphWeights(v){panel=v;trace.push("panel");}}}}};
  const c=vm.createContext({ui,player:{options:{automaticTabSwitching:automatic},tabNotifications:notifications},Quote:{get isOpen(){return quoteOpen;}},Enslaved:{isRunning:false},Modal:{hideAll(){trace.push("hide");}},GAME_EVENT:{TAB_CHANGED:"TAB_CHANGED"},EventHub:{dispatch(e){trace.push([e,ui.view.tab,ui.view.subtab,panel]);}},Currency:{relicShards:{purchase(cost){trace.push("attempt");if(balance<cost)return false;balance-=cost;trace.push("debit");return true;}}},Effarig:{quotes:{unlockWeights:{show(){trace.push("quote");if(!seen){quoteOpen=true;seen=true;}}}}},BitUpgradeState:class{}});
  const tabClass=fragment(read(tabs),/(class TabState \{[\s\S]*?\n\})\n\nexport const Tab/),T=run("("+tabClass+")",c);
  const target=Object.create(T.prototype);target.config={key:"reality"};
  const g={key:"glyphs",isUnlocked:true,isAvailable:true,unhideTab(){trace.push("unhide");},show(...args){trace.push(["request",args.length]);target.show(args[0],g);}};
  target.glyphs=g;target.subtabs=[g];target._currentSubtab=g;c.Tab={reality:target};
  if(!old)bind(c);
  const ss=src(ef,old),callback=fragment(ss,/adjuster: \{[\s\S]*?onPurchased: (\(\) => \{[\s\S]*?\n    \})\n  \},/);
  const cls=fragment(read(owner),/(class EffarigUnlockState extends BitUpgradeState[\s\S]*?)\nexport const EffarigUnlock/);
  const state=run(cls+"\nObject.create(EffarigUnlockState.prototype)",c);
  state.config={cost:1e7,onPurchased:run("("+callback+")",c)};
  Object.defineProperty(state,"isUnlocked",{get:()=>unlocked});state.unlock=()=>{trace.push("unlock");unlocked=true;};
  state.purchase();if(repeat)state.purchase();
  return {trace,balance,unlocked,panel,tab:ui.view.tab,notified:notifications.size,seen};
 }
 for(const funds of [0,1e7+7])for(const auto of [false,true])for(const open of [false,true])for(const seen of [false,true])for(const repeat of [false,true])
  assert.deepEqual(trial(false,funds,auto,open,seen,repeat),trial(true,funds,auto,open,seen,repeat));
 const rejected=trial(false,0,true,false,false,false);assert.deepEqual(rejected.trace,["attempt"]);
 const blocked=trial(false,1e7+7,true,false,false,true);assert.deepEqual(blocked.trace,["attempt","debit","unlock","quote","panel",["request",0]]);
 const accepted=trial(false,1e7+7,true,false,true,true);assert.deepEqual(accepted.trace,["attempt","debit","unlock","quote","panel",["request",0],"unhide",["TAB_CHANGED","reality","glyphs",true]]);
 assert.equal(accepted.balance,7);assert.equal(accepted.notified,0);
});

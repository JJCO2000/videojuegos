const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),Module=require("node:module");
const {manifest,reversePresentationWrites,blob}=require("./revertir-escrituras-interfaz.cjs");
const root=path.resolve(__dirname,"../../.."),read=p=>fs.readFileSync(path.join(root,p),"utf8"),src=(p,old)=>old?reversePresentationWrites(root,p):read(p);
const ef="src/datos/dominios/progresion/core/secret-formula/celestials/effarig.js",purchase="src/sistemas/progresion/niveles/core/celestials/effarig.js",port="src/motor/comandos/core/functional-presentation.js",adapter="src/interfaz/proyecciones/core/functional-presentation-adapter.js",sidebar="src/interfaz/componentes/tabs/glyphs/sidebar/GlyphTabSidebar.vue",sideOwner="src/motor/estado/core/glyph-sidebar-selection.js",news="src/interfaz/proyecciones/core/secret-formula/news.js",newsOwner="src/motor/estado/core/news-text-interactions.js",ticker="src/interfaz/componentes/ui-modes/NewsTicker.vue";
const key=Object.keys(process.binding("natives")).find(k=>k.endsWith("/acorn/dist/acorn"));const mod=new Module(key);mod._compile(process.binding("natives")[key],key+".js");const parse=s=>mod.exports.parse(s,{ecmaVersion:"latest",sourceType:"module"});
const clean=s=>s.replace(/^import .*;\n/gm,"").replaceAll("export const ","const ");
const run=(s,c)=>vm.runInContext(s,c);
const fragment=(s,r)=>{const m=s.match(r);assert(m,r.toString());return m[1];};
const own=(p,c)=>run(clean(read(p)),c);
function vueMethod(p,s,name,c){const x=s.match(/<script>([\s\S]*?)<\/script>/)[1],a=parse(x),o=a.body.find(n=>n.type==="ExportDefaultDeclaration").declaration,m=o.properties.find(p=>p.key.name==="methods").value.properties.find(p=>p.key.name===name);assert(m,name);return run("("+x.slice(m.value.start,m.value.end).replace(/^\(/,"function(")+")",c);}
function entry(s,id,c){const a=parse(s),o=a.body.find(n=>n.type==="ExportNamedDeclaration"&&n.declaration?.declarations?.[0]?.id.name==="news").declaration.declarations[0].init;
 const e=o.elements.find(x=>x?.properties?.find(p=>p.key?.name==="id")?.value.value===id);
 assert(e,id);return run("("+s.slice(e.start,e.end)+")",c);
}
test("PW-N01 exact predecessor and bounded owner identity",()=>{
 for(const e of manifest.files)assert.equal(blob(reversePresentationWrites(root,e.path)),e.previousBlob,e.path);
 for(const e of manifest.newFiles)assert.equal(blob(read(e.path)),e.blob);
 assert.equal(manifest.files.length,7);
 assert(!read(ef).includes("player.reality.showSidebarPanel"));
 assert(!read(news).includes("player.news.specialTickerData.newsQueuePosition"));
 assert(!read(news).includes("player.news.specialTickerData.eiffelTowerChapter"));
 assert(!read(sidebar).includes("player.reality.showSidebarPanel"));
});
test("PW-002/003 same quote, debit, selection, guard and repeated purchase for both modes",()=>{
 function trial(old,type,initial,unlockedBefore,repeat){
  let balance=initial,unlocked=unlockedBefore,panel=0;const trace=[];
  const c=vm.createContext({GLYPH_SIDEBAR_MODE:{FILTER_SETTINGS:1,SAVED_SETS:2},player:{reality:{get showSidebarPanel(){return panel;},set showSidebarPanel(x){panel=x;trace.push(["panel",x]);}}},
   Effarig:{quotes:{unlockGlyphFilter:{show(){trace.push("quoteFilter");}},unlockSetSaves:{show(){trace.push("quoteSets");}}}},
   Currency:{relicShards:{purchase(cost){trace.push(["attempt",cost]);if(balance<cost)return false;balance-=cost;trace.push("debit");return true;}}},BitUpgradeState:class{}});
  if(!old){own(sideOwner,c);own(port,c);own(adapter,c);}
  const config=fragment(src(ef,old),new RegExp(type+": \\{[\\s\\S]*?cost: ([^,]+),"));const cost=Number(config);
  const cb=fragment(src(ef,old),new RegExp(type+": \\{[\\s\\S]*?onPurchased: (\\(\\) => \\{[\\s\\S]*?\\n    \\})\\n  \\},"));
  const cls=fragment(read(purchase),/(class EffarigUnlockState extends BitUpgradeState[\s\S]*?)\nexport const EffarigUnlock/);
  const state=run(cls+"\nObject.create(EffarigUnlockState.prototype)",c);state.config={cost,onPurchased:run("("+cb+")",c)};
  Object.defineProperty(state,"isUnlocked",{get:()=>unlocked});state.unlock=()=>{unlocked=true;trace.push("unlock");};
  state.purchase();if(repeat)state.purchase();return {trace,balance,panel,unlocked};
 }
 for(const [type,cost,mode,q] of [["glyphFilter",2e8,1,"quoteFilter"],["setSaves",3e9,2,"quoteSets"]]){
  for(const initial of [0,cost-1,cost,cost+17])for(const already of [false,true])for(const repeat of [false,true])
   assert.deepEqual(trial(false,type,initial,already,repeat),trial(true,type,initial,already,repeat));
  const valid=trial(false,type,cost+17,false,true);
  assert.deepEqual(valid.trace,[["attempt",cost],"debit","unlock",q,["panel",mode]]);assert.equal(valid.balance,17);
  assert.deepEqual(trial(false,type,0,false,false).trace,[["attempt",cost]]);
 }
});
test("PW-N03 sidebar manual selection retains raw mode, shared authority and live state replacement",()=>{
 const c=vm.createContext({player:{reality:{showSidebarPanel:0}}});own(sideOwner,c);const owner=run("GlyphSidebarSelection",c);
 const f=vueMethod(sidebar,read(sidebar),"setSidebarState",c);
 for(const mode of [0,1,2,3,99]){f(mode);assert.equal(owner.current,mode);}
 c.player={reality:{showSidebarPanel:2}};assert.equal(owner.current,2);f(1);assert.equal(c.player.reality.showSidebarPanel,1);
});
test("PW-147/150 old text and state match explicit consumption and legacy getter, including wrap and queue lower boundary",()=>{
 function trial(old,id,initial,legacy){
  const data={newsQueuePosition:initial,eiffelTowerChapter:initial,paperclips:7},c=vm.createContext({player:{news:{specialTickerData:data,totalSeen:13,seen:{a:[1]}}}});
  if(!old)own(newsOwner,c);const record=entry(src(news,old),id,c),result=[];
  for(let i=0;i<7;i++)result.push([old||legacy?record.text:record.consumeText(),data.newsQueuePosition,data.eiffelTowerChapter]);
  assert.equal(data.paperclips,7);assert.equal(c.player.news.totalSeen,13);
  return result;
 }
 for(const [id,starts] of [["a288",[1000,2,1,0,-2]],["a349",[0,1,2,3,4]]])for(const n of starts)
  for(const legacy of [false,true])assert.deepEqual(trial(false,id,n,legacy),trial(true,id,n,true));
});
test("PW-N05 ticker consumes one text per preparation; ordinary and dynamic paths preserve cadence",()=>{
 function trial(old,id,dynamic){
  const data={newsQueuePosition:2,eiffelTowerChapter:4},trace=[],c=vm.createContext({player:{news:{specialTickerData:data},options:{news:{repeatBuffer:10,includeAnimated:true}}},nextNewsMessageId:id,STEAM:false,setTimeout:()=>trace.push("timeout")});
  if(!old)own(newsOwner,c);
  const chosen=entry(src(news,old),id,c);if(dynamic)chosen.dynamic=true;
  c.GameDatabase={news:[chosen]};
  const view={recentTickers:[],$refs:{line:{style:{}}},scrollMessage(){}};
  const s=src(ticker,old);
  if(!old)view.consumeMessageText=vueMethod(ticker,s,"consumeMessageText",c);
  const prepare=vueMethod(ticker,s,"prepareNextMessage",c),update=vueMethod(ticker,s,"update",c);
  const steps=[];
  prepare.call(view);steps.push([view.$refs.line.innerHTML,data.newsQueuePosition,data.eiffelTowerChapter]);
  update.call(view);steps.push([view.$refs.line.innerHTML,data.newsQueuePosition,data.eiffelTowerChapter]);
  c.nextNewsMessageId=id;prepare.call(view);steps.push([view.$refs.line.innerHTML,data.newsQueuePosition,data.eiffelTowerChapter]);
  return {steps,trace};
 }
 for(const id of ["a1","a288","a349"])for(const dynamic of [false,true])assert.deepEqual(trial(false,id,dynamic),trial(true,id,dynamic));
});

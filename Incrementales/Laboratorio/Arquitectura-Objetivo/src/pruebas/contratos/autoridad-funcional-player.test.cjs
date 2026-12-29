const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const {manifest,reverseFunctional}=require("./revertir-autoridad-funcional-player.cjs");
const root=path.resolve(__dirname,"../../.."),paths={"theme":"src/interfaz/proyecciones/core/themes.js","glyph":"src/datos/dominios/produccion/core/secret-formula/reality/glyph-types.js","normal":"src/datos/dominios/progresion/core/secret-formula/achievements/normal-achievements.js","owner":"src/motor/estado/core/theme-unlocks.js","runtime":"src/pruebas/integrales/p03-runtime.cjs"};
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
const clean=s=>s.replace(/^import .*;\n/gm,"").replace(/\bexport const /g,"const ");
function state(entries,modern){
 const themes=new Set(entries);themes.some=fn=>[...themes].some(fn);themes.find=fn=>[...themes].find(fn);
 return {secretUnlocks:{themes},options:{newUI:modern,themeClassic:"Dark",themeModern:"Normal"}};
}
function setup(old,entries,modern){
 const player=state(entries,modern),logs=[];
 const legacy=reverseFunctional(root,paths.theme),known=legacy.match(/"[0-9a-f]{64}"/)[0].slice(1,-1);
 const c=vm.createContext({player,sha512_256:s=>s==="PROBE"?known:"unknown",
  SecretAchievement:id=>({unlock:()=>logs.push(["achievement",id])}),
  GameUI:{notify:{success:(...args)=>logs.push(["notify",...args])}},
  Modal:{message:{show:()=>logs.push(["modal"])}},setTimeout:()=>logs.push(["timer"])});
 vm.runInContext("String.prototype.capitalize=function(){return this[0].toUpperCase()+this.slice(1);};",c);
 if(!old)vm.runInContext(clean(read(paths.owner)),c);
 vm.runInContext(clean(old?legacy:read(paths.theme)),c);
 const predicate=(old?reverseFunctional(root,paths.glyph):read(paths.glyph)).split('export const cosmeticGlyphs = {')[1].match(/isUnlocked: \(\) => ([^\n]+),\n    canCustomize: \(\) => false,\n  },\n};/)[1];
 const evaluate=()=>vm.runInContext(predicate,c);
 const snapshot=()=>JSON.parse(vm.runInContext("JSON.stringify(Themes.all.map(t=>[t.name,!!t.isSecret,!!t.isDark(),!!t.isMetro,!!t.isAnimated,t.isAvailable(),t.displayName()]))",c));
 const available=()=>Array.from(vm.runInContext("Themes.available().map(t=>t.name)",c));
 return {c,player,logs,evaluate,snapshot,available};
}
test("AF-T01a exact source reconstruction and same catalogue, eligibility and display names",()=>{
 for(const e of manifest.files)reverseFunctional(root,e.path);
 for(const entries of [[],["S11Probe"],["S1Probe","S12Probe","S110Probe"],["S11First","S11Second","S2Probe"],["S0Probe","S99Probe"]])
  for(const modern of [false,true]){
   const a=setup(true,entries,modern),b=setup(false,entries,modern);
   assert.deepEqual(b.snapshot(),a.snapshot());assert.deepEqual(b.available(),a.available());assert.equal(b.evaluate(),a.evaluate());
   assert.deepEqual([...b.player.secretUnlocks.themes],entries);
   b.c.player=state(["S11Restored"],!modern);assert.equal(b.evaluate(),true);
   b.c.player=state(["S1Restored","S110Restored"],modern);assert.equal(b.evaluate(),false);
  }
});
test("AF-T01b registration preserves rejection, duplicate and ordering of UI effects",()=>{
 function run(old){
  const a=setup(old,[],false),{c,player,logs}=a;
  vm.runInContext("Theme.set=name=>{player.options.themeClassic=name;};",c);
  const result=[];
  for(const name of ["invalid","probe","probe"]){
   c.name=name;result.push(vm.runInContext("Theme.tryUnlock(name)",c));
  }
  return {result,entries:[...player.secretUnlocks.themes],logs,selected:player.options.themeClassic};
 }
 assert.deepEqual(run(false),run(true));
});
test("AF-T02 threshold, duplicate counts, families, mask boundaries and restored state",()=>{
 const legacy=reverseFunctional(root,paths.normal),current=read(paths.normal);
 const extract=s=>s.match(/checkRequirement: \(\) => NewsHandler\.uniqueTickersSeen >= (\d+),\n    checkEvent: GAME_EVENT\.REALITY_RESET_AFTER/)[0];
 assert.equal(extract(current),extract(legacy));
 const ids=Array.from({length:51},(_,i)=>i<40?"a"+i:"b"+(i-40));
 const c=vm.createContext({player:{news:{seen:{},totalSeen:0}},GameDatabase:{news:ids.map(id=>({id}))},countValuesFromBitmask:n=>n.toString(2).split("1").length-1});
 const news=vm.runInContext(clean(read("src/motor/estado/core/news-ticker.js"))+"\nNewsHandler",c);
 const predicate=()=>vm.runInContext(extract(current).split("\n")[0].replace("checkRequirement: ","").replace(/,$/,"").replace(/^\(\) => /,""),c);
 assert.equal(predicate(),false);
 ids.slice(0,49).forEach(id=>news.addSeenNews(id));news.addSeenNews(ids[0]);news.addSeenNews(ids[30]);news.addSeenNews(ids[31]);
 assert.equal(news.uniqueTickersSeen,49);assert.equal(c.player.news.totalSeen,52);assert.equal(predicate(),false);
 news.addSeenNews(ids[49]);assert.equal(predicate(),true);news.addSeenNews(ids[50]);assert.equal(predicate(),true);
 const saved=JSON.stringify(c.player);c.player=JSON.parse(saved);assert.equal(predicate(),true);
 assert.equal(news.uniqueTickersSeen,51);assert.equal(c.player.news.totalSeen,54);assert.equal(JSON.stringify(c.player),saved);
});

test("AF-T02b ticker still checks immediately after recording, with one canonical threshold",()=>{
 const p="src/interfaz/componentes/ui-modes/NewsTicker.vue";
 const run=(old,initial)=>{
  let count=initial,unlocked=false;const trace=[];
  const c={NewsHandler:{addSeenNews(){trace.push("record");count++;},get uniqueTickersSeen(){return count;}},
   Achievement:()=>({unlock(){unlocked=true;trace.push("unlock");},tryUnlock(){if(!unlocked&&count>=50){unlocked=true;trace.push("unlock");}}})};
  const src=old?reverseFunctional(root,p):read(p);
  const body=src.match(/NewsHandler\.addSeenNews\(this\.currentNews\.id\);[\s\S]*?\n\n      this\.scrollTimeout/)[0].split("\n\n")[0];
  vm.runInNewContext("(function(){"+body+"})",c).call({currentNews:{id:"probe"}});
  return {trace,count,unlocked};
 };
 for(const n of [48,49,50])assert.deepEqual(run(false,n),run(true,n));
});

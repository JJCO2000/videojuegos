const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const {manifest,reverseDuplicates}=require("./revertir-duplicaciones-player.cjs");
const root=path.resolve(__dirname,"../../.."),paths={"currency":"src/sistemas/economia/recursos/core/currency.js","rep":"src/sistemas/produccion/multiplicadores/core/replicanti.js","dil":"src/sistemas/progresion/prestigio/core/dilation.js","buy":"src/sistemas/economia/compras/core/game-mechanics/puchasable.js","set":"src/sistemas/economia/compras/core/game-mechanics/set-purchasable.js"};
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
const source=(p,old)=>old?reverseDuplicates(root,p):read(p);
const capture=(s,re)=>{const m=s.match(re);assert(m,re.toString());return m[1];};
test("DUP-01 reconstruct exact sources and ensure one authority per duplicated operation",()=>{
 for(const e of manifest.files)reverseDuplicates(root,e.path);
 assert.equal((read(paths.currency).match(/player\.replicanti\.amount = value/g)||[]).length,0);
 assert.equal((read(paths.rep).match(/player\.replicanti\.amount = value/g)||[]).length,1);
 assert.equal((read(paths.dil).match(/player\.dilation\.totalTachyonGalaxies \*= 2/g)||[]).length,1);
});
test("DUP-02 Replicanti APIs preserve identity and one write even after state replacement",()=>{
 const run=old=>{
  let writes=0;
  function state(initial){
   let value=initial;
   return {replicanti:{get amount(){return value;},set amount(v){writes++;value=v;}}};
  }
  const c=vm.createContext({player:state({v:1}),Currency:{},DecimalCurrency:class {}});
  vm.runInContext(capture(source(paths.currency,old),/(Currency\.replicanti = new class[\s\S]*?\n\}\(\);)/),c);
  const pair=capture(source(paths.rep,old),/(get amount\(\) \{[\s\S]*?\n  set amount\(value\) \{[\s\S]*?\n  \},)\n  get chance/);
  const api=vm.runInContext("({"+pair+"})",c);c.Replicanti=api;
  const first={v:2},second={v:3};api.amount=first;assert.equal(api.amount,first);assert.equal(c.Currency.replicanti.value,first);
  c.Currency.replicanti.value=second;assert.equal(api.amount,second);
  const prior=c.player;c.player=state({v:0});api.amount=first;assert.equal(prior.replicanti.amount,second);assert.equal(c.player.replicanti.amount,first);
  return {writes,value:c.player.replicanti.amount.v};
 };
 assert.deepEqual(run(false),run(true));assert.equal(run(false).writes,3);
});
test("DUP-03 both actual dilation purchase paths preserve debit, guard, effect and ID10 distinction",()=>{
 const run=(old,id,route,funds,already,closed,initial)=>{
  let balance=funds;const trace=[];
  const player={dilation:{upgrades:new Set(already?[id]:[]),totalTachyonGalaxies:initial}};
  const Currency={dilatedTime:{gte:n=>balance>=n,subtract:n=>{balance-=n;trace.push("debit");},purchase(n){if(balance<n)return false;this.subtract(n);return true;}}};
  const c=vm.createContext({player,Currency,GameEnd:{creditsEverClosed:closed},GameUI:{update:()=>trace.push("UI")},SpeedrunMilestones:()=>({tryComplete:()=>trace.push("speedrun")}),GameMechanicState:class{constructor(config){this.config=config;this.id=config.id;}}});
  const clean=s=>s.replace(/^import .*;\n/gm,"").replace(/export class /g,"class ");
  c.wordShift={wordCycle(){},randomCrossWords(){}};c.zalgo=()=>{};c.FullScreenAnimationHandler={isDisplaying:false,display(){}};
  vm.runInContext(read("src/motor/comandos/core/presentation-ports.js").replaceAll("export const ","const "),c);
  vm.runInContext(read("src/interfaz/proyecciones/core/presentation-adapters.js").replace(/^import .*;\n/gm,""),c);
  vm.runInContext(clean(read(paths.buy))+"\n"+clean(read(paths.set)),c);
  const s=source(paths.dil,old);
  const fragment=capture(s,/(const DIL_UPG_NAMES = \[[\s\S]*?)\nexport function getTachyonGalaxyMult/).replace("export function buyDilationUpgrade","function buyDilationUpgrade");
  const cls=capture(s,/(class DilationUpgradeState extends SetPurchasableMechanicState[\s\S]*?)\nclass RebuyableDilationUpgradeState/);
  vm.runInContext(fragment+"\n"+cls+"\nconst DilationUpgrade={doubleGalaxies:new DilationUpgradeState({id:4,cost:5}),ttGenerator:new DilationUpgradeState({id:10,cost:5})};",c);
  const expr=route==="generic"?"DilationUpgrade."+ (id===4?"doubleGalaxies":"ttGenerator")+".purchase()":"buyDilationUpgrade("+id+")";
  const first=vm.runInContext(expr,c),repeat=vm.runInContext(expr,c);
  return {first,repeat,balance,total:player.dilation.totalTachyonGalaxies,bought:player.dilation.upgrades.has(id),trace};
 };
 for(const id of [4,10])for(const route of ["generic","manual"])for(const funds of [0,4,5,6,100])
  for(const bought of [false,true])for(const closed of [false,true])for(const initial of [0,7,19]){
   assert.deepEqual(run(false,id,route,funds,bought,closed,initial),run(true,id,route,funds,bought,closed,initial));
  }
 const a=run(false,4,"generic",5,false,false,7),b=run(false,4,"manual",5,false,false,7);
 assert.equal(a.total,14);assert.equal(b.total,14);assert.equal(a.balance,0);assert.equal(b.balance,0);
 assert.equal(a.repeat,false);assert.equal(b.repeat,false);
 assert.deepEqual(run(false,10,"generic",5,false,false,7).trace,["debit","speedrun","UI"]);
 assert.deepEqual(run(false,10,"manual",5,false,false,7).trace,["debit"]);
});

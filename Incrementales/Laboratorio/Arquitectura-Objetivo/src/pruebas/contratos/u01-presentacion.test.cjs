const assert=require("node:assert/strict"),test=require("node:test"),vm=require("node:vm"),fs=require("node:fs"),path=require("node:path");
const {target,previousBlob,reverseU01,blob}=require("./revertir-u01.cjs");
const root=path.resolve(__dirname,"../../.."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
const port="src/motor/comandos/core/presentation-ports.js",adapter="src/interfaz/proyecciones/core/presentation-adapters.js";
test("C6C-01: exactly one import and one call; all remaining U01 source bytes equal predecessor",()=>{
 const s=read(target);
 assert.equal(blob(reverseU01(root,target,s)),previousBlob);
 assert.equal(s.split("EventPresentation.requestUpdate();").length-1,1);
});
function context(){
 const trace=[],player={IPMultPurchases:0},currency={gte:()=>true,subtract(v){trace.push(["debit",v]);}},
  bc={bumpAmount(v){trace.push(["bump",v]);}};
 const c=vm.createContext({player,GameMechanicState:class{},Decimal:{pow:()=>10,sumGeometricSeries:()=>10},DC:{D2:{pow:()=>2}},
  Currency:{infinityPoints:currency},TimeStudy:()=>({isBought:false}),Achievement:()=>({isUnlocked:true}),Pelle:{isDoomed:false},
  Autobuyer:{bigCrunch:bc},wordShift:{wordCycle(){},randomCrossWords(){}},zalgo(){},FullScreenAnimationHandler:{isDisplaying:false,display(){}}});
 vm.runInContext(read(port).replaceAll("export const ","const "),c);
 const s=read(target);
 const klass=s.slice(s.indexOf("class InfinityIPMultUpgrade extends GameMechanicState"),s.indexOf("export const InfinityUpgrade ="));
 const u=vm.runInContext(klass+"\nnew InfinityIPMultUpgrade()",c);
 Object.defineProperty(u,"config",{value:{costCap:100000,costIncreaseThreshold:{log10:()=>4}}});
 // The tested class's cost getter returns a Decimal-like object; no economic logic is duplicated.
 c.Decimal.pow=()=>({gte:()=>false});
 return {c,u,trace,player,register:()=>vm.runInContext(read(adapter).replace(/^import .*;\n/gm,""),c)};
}
test("C6C-02: blocked purchase does not touch an unregistered port; committed purchase propagates missing registration",()=>{
 const {c,u,trace,player}=context();c.Pelle.isDoomed=true;
 assert.equal(u.purchase(),undefined);assert.deepEqual(trace,[]);assert.equal(player.IPMultPurchases,0);
 c.Pelle.isDoomed=false;assert.throws(()=>u.purchase(),/EventPresentation not registered/);
 assert.deepEqual(trace,[["bump",2],["debit",10]]);assert.equal(player.IPMultPurchases,1);
});
test("C6C-03: actual route resolves the live UI receiver synchronously and propagates identical error after commit",()=>{
 const {c,u,trace,player,register}=context();register();
 const err=Error("U01 sentinel"),next={update(){assert.equal(this,next);trace.push(["update-next",player.IPMultPurchases]);throw err;}};
 const first={update(){assert.equal(this,first);trace.push(["update-first",player.IPMultPurchases]);c.GameUI=next;}};
 c.GameUI=first;assert.equal(u.purchase(),undefined);
 assert.throws(()=>u.purchase(),e=>e===err);
 assert.deepEqual(trace,[["bump",2],["debit",10],["update-first",1],["bump",2],["debit",10],["update-next",2]]);
 assert.equal(player.IPMultPurchases,2);
});

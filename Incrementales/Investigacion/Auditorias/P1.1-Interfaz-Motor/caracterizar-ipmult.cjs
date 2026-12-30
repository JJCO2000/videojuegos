// U01: execute existing class in an independent exact-integer fixture; reduced
// threshold/cap are synthetic, not a replacement for real Decimal integration.
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),assert=require("node:assert/strict");
const lab=process.argv[2];assert(lab);
const source=fs.readFileSync(path.join(lab,"src/sistemas/progresion/desbloqueos/core/infinity-upgrades.js"),"utf8");
const code=source.slice(source.indexOf("class InfinityIPMultUpgrade extends GameMechanicState"),source.indexOf("export const InfinityUpgrade ="));
const direct=code.includes("GameUI.update();"),routed=code.includes("EventPresentation.requestUpdate();");
assert.notEqual(direct,routed,"exactly one presentation route");
const port=fs.readFileSync(path.join(lab,"src/motor/comandos/core/presentation-ports.js"),"utf8");
const adapter=fs.readFileSync(path.join(lab,"src/interfaz/proyecciones/core/presentation-adapters.js"),"utf8");
class D {
 constructor(x){this.x=x instanceof D?x.x:BigInt(x);}
 times(x){return new D(this.x*new D(x).x);}
 log10(){return Math.log10(Number(this.x));}
 gte(x){return this.x>=new D(x).x;}
 clampMax(x){return this.gte(x)?new D(x):this;}
 toNumber(){return Number(this.x);}
 pow(n){return new D(this.x**BigInt(n));}
 static pow(a,b){return new D(a).pow(b);}
 static sumGeometricSeries(n,c,r){let value=0n,price=new D(c).x;for(let i=0;i<n;i++){value+=price;price*=BigInt(r);}return new D(value);}
 static affordGeometricSeries(f,c,r){let budget=new D(f).x,price=new D(c).x,n=0;while(budget>=price){budget-=price;price*=BigInt(r);n++;assert(n<100);}return new D(n);}
}
let checks=0;
function setup({n=0,funds=100n,achievement=true,doomed=false,study=false,fail=false}={}){
 const trace=[],player={IPMultPurchases:n},currency={value:new D(funds),gte(x){return this.value.gte(x);},subtract(x){assert.equal(this,currency);trace.push(["debit",x.x,player.IPMultPurchases]);this.value=new D(this.value.x-x.x);}};
 const bc={target:100n,bumpAmount(m){assert.equal(this,bc);trace.push(["bump",m.x,player.IPMultPurchases]);this.target*=m.x;}};
 const ui={update(){assert.equal(this,ui);trace.push(["update",currency.value.x,player.IPMultPurchases]);if(fail)throw Error("sentinel");}};
 const context={GameMechanicState:class{constructor(config){this.config=config;}},Decimal:D,DC:{D2:new D(2)},player,Currency:{infinityPoints:currency},Achievement:id=>{assert.equal(id,41);return {isUnlocked:achievement};},Pelle:{isDoomed:doomed},TimeStudy:id=>{assert.equal(id,181);return {isBought:study};},Autobuyer:{bigCrunch:bc},GameUI:ui};
 const sandbox=vm.createContext(context);
 if(routed){
  sandbox.wordShift={wordCycle(){},randomCrossWords(){}};sandbox.zalgo=()=>{};sandbox.FullScreenAnimationHandler={isDisplaying:false,display(){}};
  vm.runInContext(port.replaceAll("export const ","const "),sandbox);
  vm.runInContext(adapter.replace(/^import .*;\n/gm,""),sandbox);
 }
 const Class=vm.runInContext(code+"\nInfinityIPMultUpgrade",sandbox);
 const u=new Class({costIncreaseThreshold:new D(10000),costCap:new D(10n**24n)});
 return {u,player,currency,bc,trace};
}
for(const n of [0,3,5])for(const achievement of [false,true])for(const doomed of [false,true])for(const affordable of [false,true])for(const study of [false,true]){
 const cost=10n**BigInt(n<3?n+1:4+10*(n-3)),funds=affordable?cost:cost-1n;
 const {u,player,currency,bc,trace}=setup({n,funds,achievement,doomed,study});
 const can=achievement&&!doomed&&affordable&&n!==5;
 assert.equal(u.canBeBought,can);assert.equal(u.cost.x,cost);assert.equal(u.purchase(),undefined);
 assert.equal(player.IPMultPurchases,n+Number(can));assert.equal(currency.value.x,funds-(can?cost:0n));
 assert.equal(bc.target,can&&!study?200n:100n);assert.deepEqual(trace.map(x=>x[0]),can?(study?["debit","update"]:["bump","debit","update"]):[]);checks++;
}
{
 const {u,player,currency,bc,trace}=setup({n:2,funds:2n*10n**14n});
 u.buyMax();assert.equal(player.IPMultPurchases,5);assert.equal(currency.value.x,10n**14n-11000n);
 assert.equal(bc.target,800n);assert.deepEqual(trace.map(x=>x[0]),["bump","debit","update","bump","debit","update"]);checks++;
}
{
 const {u,player,currency,bc,trace}=setup({funds:1110n});
 u.purchase(3);assert.equal(player.IPMultPurchases,3);assert.equal(currency.value.x,0n);assert.equal(bc.target,800n);
 assert.deepEqual(trace.map(x=>x[0]),["bump","debit","update"]);checks++;
}
{
 const {u,player,currency,bc,trace}=setup({fail:true});
 assert.throws(()=>u.purchase(),/sentinel/);assert.equal(player.IPMultPurchases,1);assert.equal(currency.value.x,90n);
 assert.equal(bc.target,200n);assert.deepEqual(trace.map(x=>x[0]),["bump","debit","update"]);checks++;
}
console.log("IPMULT_ISOLATED",JSON.stringify({cases:checks,failed:0,integerFixture:true}));
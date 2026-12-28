const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),Module=require("node:module");
const root=path.resolve(__dirname,"../../.."),key=Object.keys(process.binding("natives")).find(k=>k.endsWith("/acorn/dist/acorn"));
const m=new Module(key);m._compile(process.binding("natives")[key],key+".js");const acorn=m.exports;
function load(file){const text=fs.readFileSync(path.join(root,file),"utf8"),s=file.endsWith(".vue")?text.match(/<script\b[^>]*>([\s\S]*?)<\/script>/i)[1]:text;return{s,ast:acorn.parse(s,{ecmaVersion:"latest",sourceType:"module"})}}
function find(n,p){if(!n||typeof n!=="object")return;if(p(n))return n;for(const v of Object.values(n)){if(Array.isArray(v)){for(const x of v){const r=find(x,p);if(r)return r}}else if(v?.type){const r=find(v,p);if(r)return r}}}
function prop(n,k){return n.properties.find(p=>(p.key?.name??p.key?.value)===k)}
function owner(f,name){return find(f.ast,n=>n.type==="VariableDeclarator"&&n.id.name===name).init}
function compile(f,obj,name,c){const p=prop(obj,name);assert(p,name);return vm.runInContext("(function"+f.s.slice(p.value.start,p.value.end)+")",c)}
const vp="src/sistemas/progresion/niveles/core/celestials/V.js",ep="src/sistemas/progresion/niveles/core/celestials/enslaved.js",gp="src/sistemas/progresion/niveles/core/celestials/pelle/galaxy-generator.js",yp="src/sistemas/produccion/multiplicadores/core/glyphs/glyph-core.js";
test("ECON-01 reduce goal: canonical ID, eligibility and funds; one debit and original completion sequence",()=>{
 for(const [unlocked,eligible,funds,id,step,expected] of [[false,true,9,1,2,false],[true,false,9,1,2,false],[true,true,4,1,2,false],[true,true,9,9,2,false],[true,true,9,1,2,true],[true,true,5,1,undefined,true]]){
  const f=load(vp),player={celestials:{v:{goalReductionSteps:[0,0]}}},hex={id:1,canBeReduced:eligible,reductionCost:5,config:{reductionStepSize:step}},calls=[];let balance=funds;
  const c=vm.createContext({player,VRunUnlock:id=>id===1?hex:undefined,VUnlocks:{shardReduction:{isUnlocked:unlocked}},Currency:{perkPoints:{purchase(n){if(balance<n)return false;balance-=n;calls.push("debit");return true}}},VRunUnlocks:{all:[{tryComplete(){calls.push("complete")}}]}});
  const ok=compile(f,owner(f,"V"),"reduceGoal",c).call({checkForUnlocks(){calls.push("unlock")} },id);
  assert.equal(ok,expected);assert.equal(balance,funds-(expected?5:0));assert.equal(player.celestials.v.goalReductionSteps[1],expected?(step||1):0);assert.deepEqual(calls,expected?["debit","complete","unlock"]:[]);
 }
});
function enslavedFixture(){
 const f=load(ep),obj=owner(f,"Enslaved"),state={hasSecretStudy:false,glyphHintsGiven:0},player={celestials:{enslaved:state}},progress={hasHint:false,unlock(){this.hasHint=true}},calls=[];let funds=2;
 const c=vm.createContext({player,EnslavedProgress:{all:[progress],secretStudy:{giveProgress(){calls.push("progress")}}},Currency:{timeTheorems:{add(n){calls.push(n)}}},GameDatabase:{celestials:{enslaved:{glyphHints:[1]}}}});
 vm.runInContext("Array.prototype.randomElement=function(){return this[0]};",c);
 const e={isRunning:false,get secretStudyReward(){return compile(f,obj,"secretStudyReward",c)()},spendTimeForHint(){if(!funds)return false;funds--;calls.push("debit");return true}};
 for(const k of ["claimSecretStudy","purchaseGlyphHint","purchaseRealityHint"])e[k]=compile(f,obj,k,c);
 // The host array filter is a host-realm method; use a VM array for the domain call.
 vm.runInContext("EnslavedProgress.all=Array.from(EnslavedProgress.all)",c);
 return {e,state,calls,progress,remaining:()=>funds,setFunds:n=>{funds=n}};
}
test("ECON-02 study reward claimed once, no reward outside run",()=>{
 const {e,state,calls}=enslavedFixture();assert.equal(e.claimSecretStudy(),false);e.isRunning=true;assert.equal(e.claimSecretStudy(),true);assert.equal(e.claimSecretStudy(),false);assert.equal(state.hasSecretStudy,true);assert.deepEqual(calls,["progress",100]);
});
test("ECON-03 hint purchase checks current availability and funds, no debit when exhausted",()=>{
 const f=enslavedFixture();assert.equal(f.e.purchaseGlyphHint(),true);assert.equal(f.e.purchaseGlyphHint(),false);assert.equal(f.state.glyphHintsGiven,1);
 assert.equal(f.e.purchaseRealityHint(),true);assert.equal(f.e.purchaseRealityHint(),false);assert.equal(f.remaining(),0);assert.equal(f.progress.hasHint,true);assert.deepEqual(f.calls,["debit","debit"]);
 const g=enslavedFixture();g.setFunds(0);assert.equal(g.e.purchaseGlyphHint(),false);assert.equal(g.e.purchaseRealityHint(),false);assert.equal(g.state.glyphHintsGiven,0);assert.equal(g.progress.hasHint,false);
});
test("ECON-04 galaxy unlock uses existing access criterion and emits once",()=>{
 const f=load(gp),obj=owner(f,"GalaxyGenerator"),state={unlocked:false,spentGalaxies:0},player={celestials:{pelle:{galaxyGenerator:state}}};let quote=0;
 const Pelle={get hasGalaxyGenerator(){return state.unlocked},quotes:{galaxyGeneratorUnlock:{show(){quote++}}}},milestone={canBeApplied:false},c=vm.createContext({player,Pelle,PelleRifts:{recursion:{milestones:[null,null,milestone]}}});
 const g={get spentGalaxies(){return state.spentGalaxies},get canAccess(){return compile(f,obj,"canAccess",c).call(this)},unlock:compile(f,obj,"unlock",c)};
 assert.equal(g.unlock(),false);milestone.canBeApplied=true;assert.equal(g.unlock(),true);assert.equal(g.unlock(),false);assert.equal(quote,1);
 state.unlocked=false;milestone.canBeApplied=false;state.spentGalaxies=1;assert.equal(g.unlock(),true);
});
test("ECON-05 glyph creation only consumes current resource after successful insert",()=>{
 for(const opts of [{doomed:true},{level:0},{space:0},{free:-1},{insert:false},{}]){
  const f=load(yp),resource={effectValue:opts.level??4000,amount:500},state={createdRealityGlyph:false},player={reality:{glyphs:state}},inv=[],calls=[];
  const c=vm.createContext({player,Pelle:{isDoomed:!!opts.doomed},AlchemyResource:{reality:resource},GameCache:{glyphInventorySpace:{value:opts.space??1}},GlyphGenerator:{realityGlyph(level){calls.push(level);return{level}}}});
  const g={inventoryList:inv,findFreeIndex(){return opts.free??0},addToInventory(glyph){if(opts.insert!==false)inv.push(glyph)}};
  const result=compile(f,owner(f,"Glyphs"),"createRealityGlyph",c).call(g),expected=opts.doomed||opts.level===0?"unavailable":opts.space===0||opts.free===-1||opts.insert===false?"no-space":"created";
  assert.equal(result,expected);assert.equal(state.createdRealityGlyph,expected==="created");assert.equal(resource.amount,expected==="created"?0:500);if(expected==="created")assert.deepEqual(calls,[4000]);
 }
});
test("ECON-06 extracted preview enum retains all three states and fallback behavior",()=>{
 const f=load("src/interfaz/componentes/modals/time-study-modal-preview/force-bought-state.js"),o=owner(f,"ForceBoughtState"),c=vm.createContext({});
 const state=vm.runInContext("("+f.s.slice(o.start,o.end)+")",c);
 for(const current of [false,true])for(const value of [0,1,2,9])assert.equal(state.getState(value,current),value===0?false:value===2?true:current);
});

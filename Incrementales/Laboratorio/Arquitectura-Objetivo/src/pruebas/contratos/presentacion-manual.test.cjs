const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),{manual,manualEntries,originalFragment,reverseManual,reverseSide,blob}=require("./revertir-presentacion-manual.cjs");
const root=path.resolve(__dirname,"../../.."),read=p=>fs.readFileSync(path.join(root,p),"utf8"),patches=manual.files.flatMap(x=>x.patches);
test("MANUAL-01: 21 audited references; 8 exact pre-intervention data blobs and all prior sidecars reconstructed",()=>{
 assert.equal(manual.files.length,8);assert.equal(patches.reduce((n,p)=>n+p.sites,0),21);
 assert.equal(manual.remainingFunctional,6);assert.equal(manual.remainingCommercial,9);
 const ids=new Set();for(const e of manual.sidecars){for(const id of manualEntries(root,e.path).keys()){assert(!ids.has(id));ids.add(id);}if(e.previousBlob)assert.equal(blob(reverseSide(root,e.path)),e.previousBlob);}
 assert.equal(ids.size,10);for(const e of manual.files)assert.equal(blob(reverseManual(root,e.path)),e.previousBlob,e.path);
});
function evalBridge(q,env,args){
 const c=vm.createContext(env),expr=q.replacement.replace(/^(?:description|formatValue): /,"");
 const val=manualEntries(root,q.side).get(q.id).value;
 const f=vm.runInContext("("+val+")",c);c.domainPresentation=id=>{assert.equal(id,q.id);return f;};
 const bridge=vm.runInContext("("+expr+")",c),old=vm.runInContext("("+originalFragment(root,q).replace(/^(?:description|formatValue): /,"")+")",c);
 if(q.id.endsWith("integer-alias")){assert.equal(bridge,env.formatInt);assert.equal(old,bridge);return;}
 assert.equal(bridge.length,old.length,q.id);
 assert.equal(bridge(...args),old(...args),q.id);
}
test("MANUAL-02: compare real old and new shared formatters, alias identity, and captured callbacks across cases",()=>{
 let cases=0;
 for(const q of patches)for(const setting of [0,1,4])for(const value of [0,2,5]){
  const mark=(...args)=>JSON.stringify(args);
  const env={format:mark,formatInt:mark,formatX:mark,formatPow:mark,formatWithCommas:mark,
   specialInfinityGlyphDisabledEffectText:()=>setting?"status":"",passiveIPMult:()=>10**setting,
   PlayerProgress:{realityUnlocked:()=>Boolean(setting)},EternityChallenge:()=>({applyEffect:f=>f(setting)}),
   config:{maxUpgrades:5,afterEC:setting?function(){assert.equal(this,env.config);return "after";}:null},
   props:{id:1,textTemplate:"{value}"},effect:3,ImaginaryUpgrade:()=>({effectValue:setting})};
  evalBridge(q,env,[value]);cases++;
 }
 assert.equal(cases,117);
});
test("MANUAL-03: factory closure preserves observable order and receiver on both maxed and non-maxed routes",()=>{
 const q=patches.find(x=>x.id.endsWith("default-effect")&&x.id.startsWith("break-infinity"));
 for(const value of [0,5]){
  const trace=[],config={get afterEC(){trace.push("afterEC");return function(){assert.equal(this,config);trace.push("invoke");return "after";};},get maxUpgrades(){trace.push("max");return 5;}};
  const env={config,formatX:x=>{trace.push(x);return String(x);}};
  const c=vm.createContext(env),val=manualEntries(root,q.side).get(q.id).value;const target=vm.runInContext("("+val+")",c);c.domainPresentation=()=>target;
  const old=vm.runInContext("("+originalFragment(root,q)+")",c),bridge=vm.runInContext("("+q.replacement+")",c);
  const expected=old(value),order=trace.splice(0);assert.equal(bridge(value),expected);assert.deepEqual(trace,order);
 }
});

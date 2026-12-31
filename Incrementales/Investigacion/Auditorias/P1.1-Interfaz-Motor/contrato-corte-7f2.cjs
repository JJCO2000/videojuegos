const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=process.argv[2],read=p=>fs.readFileSync(path.join(root,p),"utf8"),strip=s=>s.replace(/^import .*;\n/gm,"").replace(/^export /gm,"");
const {manifest,reverse7F2,blob}=require(path.join(root,"src/pruebas/contratos/revertir-7f2.cjs"));
for(const [p,e] of Object.entries(manifest.files))assert.equal(blob(reverse7F2(root,p)),e.before,p);
for(const [p,h] of Object.entries(manifest.newFiles))assert.equal(blob(read(p)),h,p);
const old=reverse7F2(root,"src/interfaz/proyecciones/core/tutorial.js");
const current=read("src/motor/estado/core/tutorial.js");
const functional=read("src/motor/comandos/core/functional-presentation.js");
const adapter=read("src/interfaz/proyecciones/core/functional-presentation-adapter.js");
function run(src,newer,scenario){
 const trace=[],p0={tutorialState:3,tutorialActive:true,records:{fullGameCompletions:0}},v0={tutorialState:9,tutorialActive:true,shiftDown:false};
 const fail=new Error("fixture view write");
 const observe=(o,name)=>new Proxy(o,{set(t,k,v){trace.push([name,k,v]);if(scenario==="throw"&&name==="view"&&k==="tutorialState")throw fail;t[k]=v;return true}});
 const c=vm.createContext({player:observe(p0,"player"),ui:{view:observe(v0,"view"),lastClickTime:5},Currency:{antimatter:{gte:()=>false}},AntimatterDimension:()=>({bought:0,amount:{gte:()=>false}}),Player:{automatorUnlocked:false}});
 if(newer)vm.runInContext(strip(functional)+"\n"+strip(adapter),c);
 vm.runInContext(strip(src)+"\nthis.Tutorial=Tutorial;",c);
 let error=null;try{
  if(scenario==="off")c.Tutorial.turnOffEffect(3);
  else if(scenario==="guard")c.Tutorial.moveOn(2);
  else c.Tutorial.moveOn(3);
 }catch(e){assert.equal(e,fail);error=e.message}
 return JSON.parse(JSON.stringify({p:p0,v:v0,trace,error,active:c.Tutorial.isActive(v0.tutorialState)}));
}
for(const scenario of ["advance","off","guard","throw"])assert.deepEqual(run(current,true,scenario),run(old,false,scenario),scenario);
const c=vm.createContext({ui:{view:{shiftDown:false,tutorialState:1,tutorialActive:true},lastClickTime:9}});
vm.runInContext(strip(functional)+"\n"+strip(adapter)+"\nthis.F=FunctionalPresentation;",c);
assert.equal(c.F.getLastClickTime(),9);c.F.setLastClickTime(12);assert.equal(c.ui.lastClickTime,12);c.ui={view:{shiftDown:true,tutorialState:7,tutorialActive:true},lastClickTime:17};assert.equal(c.F.getLastClickTime(),17);assert.equal(c.F.isShiftDown(),true);assert.equal(c.F.tutorialEffectIsActive(7),true);c.F.advanceTutorialState();assert.equal(c.ui.view.tutorialState,8);c.F.setTutorialActive(false);assert.equal(c.ui.view.tutorialActive,false);
console.log("7F2_EXACT_REVERSE_AND_VIEW_CONTRACT",Object.keys(manifest.files).length,Object.keys(manifest.newFiles).length,4);

const assert=require("node:assert/strict"),test=require("node:test"),vm=require("node:vm"),path=require("node:path"),fs=require("node:fs");
const {manifest,reverse7B2,blob}=require("./revertir-7b2.cjs");
const root=path.resolve(__dirname,"../../.."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
test("7B2 exact predecessor and scope: 12 consumers, 2 existing boundary files",()=>{
 assert.equal(Object.keys(manifest).length,14);
 for(const [p,e] of Object.entries(manifest)){assert.notEqual(blob(read(p)),e.sha);assert.equal(blob(reverse7B2(root,p)),e.sha);}
});
function fixture(){
 const c=vm.createContext({});
 vm.runInContext(read("src/motor/comandos/core/presentation-ports.js").replaceAll("export const ","const ")+"\nthis.ports={TextPresentation,TabNotificationPresentation,AutobuyerNotificationPresentation};",c);
 return c;
}
function register(c){vm.runInContext(read("src/interfaz/proyecciones/core/presentation-adapters.js").replace(/^import .*;\n/gm,""),c);}
test("7B2-B same registered port, synchronous live receiver, return and error",()=>{
 const c=fixture(),p=c.ports.TabNotificationPresentation;
 assert.equal(p,c.ports.AutobuyerNotificationPresentation);
 assert.throws(()=>p.trigger("a"),/not registered/);
 assert.throws(()=>p.register({refresh(){}}),/Invalid/);
 register(c);
 const trace=[],result={},err=Error("test");
 const n={tryTrigger(){assert.equal(this,n);trace.push("trigger");return result;},clearTrigger(){assert.equal(this,n);trace.push("clear");throw err;}};
 c.TabNotification={a:n};assert.equal(p.trigger("a"),result);
 assert.throws(()=>p.clear("a"),x=>x===err);assert.deepEqual(trace,["trigger","clear"]);
 c.TabNotification={a:{tryTrigger:()=>42}};assert.equal(p.trigger("a"),42);
 assert.throws(()=>p.register({}),/already registered/);
});
test("7B2-F single formatter delegation: live implementation, exact args, result and thrown error",()=>{
 const c=fixture(),p=c.ports.TextPresentation;
 assert.throws(()=>p.format(1),/not registered/);assert.throws(()=>p.register({}),/Invalid/);register(c);
 const result={},args=[result,2,undefined],err=Error("format sentinel");
 for(const k of ["format","formatInt","quantify","quantifyInt"]){
  c[k]=(...a)=>{assert.deepEqual(a,args);return result;};assert.equal(p[k](...args),result);
  c[k]=()=>{throw err;};assert.throws(()=>p[k](...args),x=>x===err);
 }
});

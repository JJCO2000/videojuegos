const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const {manifest,blob,reverse7C2}=require("./revertir-7c2.cjs");
const {reverse7D2}=require("./revertir-7d2.cjs");
const root=process.env.P11N_ROOT||path.resolve(__dirname,"../../.."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
test("7C2 exact predecessor for all 26 consumers and two boundary files",()=>{
 assert.equal(Object.keys(manifest.files).length,28);
 assert.equal(manifest.mapping.reduce((a,r)=>a+r.count,0),75);
 assert.equal(manifest.mapping.filter(r=>r.symbol.startsWith("ModalPresentation")).reduce((a,r)=>a+r.count,0),39);
 assert.equal(manifest.mapping.filter(r=>r.symbol.startsWith("TextPresentation")).reduce((a,r)=>a+r.count,0),36);
 assert.equal(Object.values(manifest.files).filter(r=>r.newImport).length,8);
 for(const [p,e] of Object.entries(manifest.files)){assert.equal(blob(reverse7D2(root,p)),e.after,p);assert.equal(blob(reverse7C2(root,p)),e.before,p);}
});
function fixture(){
 const c=vm.createContext({});
 vm.runInContext(read("src/motor/comandos/core/presentation-ports.js").replace(/^export /gm,"")+"\nthis.ports={ModalPresentation,TextPresentation};",c);
 return c;
}
const register=c=>vm.runInContext(read("src/interfaz/proyecciones/core/presentation-adapters.js").replace(/^import .*;$/gm,""),c);
test("7C2 modal port: live receiver, arguments, identity, return and synchronous exception",()=>{
 const c=fixture(),p=c.ports.ModalPresentation;
 assert.throws(()=>p.show("message","a"),/not registered/);assert.throws(()=>p.register({show(){}}),/Invalid/);
 register(c);const args=[{idx:5},undefined,2],value={},err=Error("sentinel"),trace=[];
 const modal={show(...a){assert.equal(this,modal);assert.deepEqual(a,args);trace.push("show");return value;}};
 const owner={message:modal,hideAll(){assert.equal(this,owner);trace.push("hide");return 17;}};
 c.Modal=owner;assert.equal(p.show("message",...args),value);assert.equal(p.hideAll(),17);
 c.Modal={message:{show(){throw err;}},hideAll(){throw err;}};
 assert.throws(()=>p.show("message"),e=>e===err);assert.throws(()=>p.hideAll(),e=>e===err);assert.deepEqual(trace,["show","hide"]);
 assert.throws(()=>p.register({}),/already registered/);
});
test("7C2 formatX uses the existing text port; live function, precision, return and error",()=>{
 const c=fixture();register(c);const p=c.ports.TextPresentation,args=[{n:7},2,undefined],result={},err=Error("format sentinel");
 c.formatX=(...a)=>{assert.deepEqual(a,args);return result;};assert.equal(p.formatX(...args),result);c.formatX=()=>{throw err;};assert.throws(()=>p.formatX(),x=>x===err);
});

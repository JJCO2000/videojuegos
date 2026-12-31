const assert=require("node:assert/strict"),test=require("node:test"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const {targets,reverseHJ2,blob}=require("./revertir-hj2.cjs");
const {reverseK2}=require("./revertir-k2.cjs");
const root=path.resolve(__dirname,"../../.."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
const port="src/motor/comandos/core/presentation-ports.js",adapter="src/interfaz/proyecciones/core/presentation-adapters.js";
test("HJ2-01: exact predecessor blobs and no change to port or adapter",()=>{
 for(const [p,t] of Object.entries(targets))assert.equal(blob(reverseHJ2(root,p)),t.blob);
 assert.equal(blob(reverseK2(root,port)),"7bdc6e933383f57a86d1ea804dc1dd474c22f342");
 assert.equal(blob(reverseK2(root,adapter)),"5a7267be7c688c30f996a9be1bb444b9b2a804b3");
});
test("HJ2-02: success and requestUpdate resolve live receiver, forward return and synchronous exception",()=>{
 const c=vm.createContext({});vm.runInContext(read(port).replaceAll("export const ","const ")+"\nthis.v=VisualNotificationPresentation;this.e=EventPresentation;",c);
 assert.throws(()=>c.v.success("x"),/not registered/);assert.throws(()=>c.e.requestUpdate(),/not registered/);
 vm.runInContext(read(adapter).replace(/^import .*;\n/gm,""),c);
 const marker={},failure=Error("HJ2 sentinel"),calls=[],args=["x",7000,undefined];
 const n={success(...a){assert.equal(this,n);calls.push(["success",a]);return marker;}},u={notify:n,update(...a){assert.equal(this,u);calls.push(["update",a]);return marker;}};
 c.GameUI=u;assert.equal(c.v.success(...args),marker);assert.equal(c.e.requestUpdate(),marker);
 const n2={success(...a){assert.equal(this,n2);calls.push(["success",a]);throw failure;}},u2={notify:n2,update(...a){assert.equal(this,u2);calls.push(["update",a]);throw failure;}};
 c.GameUI=u2;assert.throws(()=>c.v.success("y"),e=>e===failure);assert.throws(()=>c.e.requestUpdate(),e=>e===failure);
 assert.deepEqual(calls,[["success",args],["update",[]],["success",["y"]],["update",[]]]);
});

const assert=require("node:assert/strict"),test=require("node:test"),path=require("node:path"),fs=require("node:fs"),vm=require("node:vm");
const {target,port,adapter,baseline,reverseF2,blob}=require("./revertir-f2.cjs");
const root=path.resolve(__dirname,"../../.."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
test("F2-01: exact source, port and adapter predecessor blobs",()=>{for(const [p,hash] of Object.entries(baseline))assert.equal(blob(reverseF2(root,p)),hash);});
test("F2-02: blackHole route forwards exact receiver, arguments, return and synchronous exception",()=>{
 const c=vm.createContext({});vm.runInContext(read(port).replaceAll("export const ","const ")+"\nthis.p=VisualNotificationPresentation;",c);
 const p=c.p;assert.throws(()=>p.blackHole("x"),/not registered/);assert.throws(()=>p.register({error(){},success(){},reality(){},infinity(){}}),/Invalid/);
 vm.runInContext(read(adapter).replace(/^import .*;\n/gm,""),c);
 const marker={},failure=Error("F2 sentinel"),args=["x",7000,undefined],calls=[];
 const first={blackHole(...a){assert.equal(this,first);calls.push(a);return marker;}};c.GameUI={notify:first};assert.equal(p.blackHole(...args),marker);
 const second={blackHole(...a){assert.equal(this,second);calls.push(a);throw failure;}};c.GameUI={notify:second};assert.throws(()=>p.blackHole("y",7000),e=>e===failure);assert.deepEqual(calls,[args,["y",7000]]);
 assert.throws(()=>p.register({error(){},success(){},reality(){},infinity(){},blackHole(){}}),/already registered/);
});

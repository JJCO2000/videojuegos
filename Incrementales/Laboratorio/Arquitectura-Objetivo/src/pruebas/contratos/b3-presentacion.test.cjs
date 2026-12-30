const assert=require("node:assert/strict"),test=require("node:test"),vm=require("node:vm"),fs=require("node:fs"),path=require("node:path");
const {baseline,reverseB3,blob}=require("./revertir-b3.cjs");
const root=path.resolve(__dirname,"../../.."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
test("B3-01: six exact predecessor blobs, five removed direct calls, no replacement of original authority",()=>{
 assert.equal(baseline.length,6);for(const e of baseline)assert.equal(blob(reverseB3(root,e.path)),e.previousBlob);
 const sources=baseline.slice(0,4).map(e=>read(e.path));
 assert(sources.every(s=>!/\bGameUI\b/.test(s)));
 assert.equal(sources.flatMap(s=>[...s.matchAll(/VisualNotificationPresentation\.(success|reality)\(/g)]).length,5);
});
test("B3-02: all three existing-provider routes preserve live receiver, arguments, return, exceptions and registration",()=>{
 const c=vm.createContext({wordShift:{wordCycle(){},randomCrossWords(){}},zalgo(){},FullScreenAnimationHandler:{isDisplaying:false,display(){}}});
 vm.runInContext(read(baseline[4].path).replaceAll("export const ","const ")+"\nthis.p=VisualNotificationPresentation;",c);
 const p=c.p,marker={},failure=Error("sentinel"),calls=[];
 for(const k of ["error","success","reality"])assert.throws(()=>p[k]("x"),/not registered/);
 assert.throws(()=>p.register({error(){},success(){}}),/Invalid/);
 vm.runInContext(read(baseline[5].path).replace(/^import .*;\n/gm,""),c);
 assert.throws(()=>p.register({error(){},success(){},reality(){}}),/already registered/);
 for(const k of ["error","success","reality"]){
  const provider={[k](...args){assert.equal(this,provider);calls.push([k,args]);return marker;}};
  c.GameUI={notify:provider};assert.equal(p[k]("one",undefined,8),marker);
  const replaced={[k](...args){assert.equal(this,replaced);calls.push(["next",k,args]);throw failure;}};
  c.GameUI.notify=replaced;assert.throws(()=>p[k]("two"),e=>e===failure);
 }
 assert.deepEqual(calls,["error","success","reality"].flatMap(k=>[[k,["one",undefined,8]],["next",k,["two"]]]));
});

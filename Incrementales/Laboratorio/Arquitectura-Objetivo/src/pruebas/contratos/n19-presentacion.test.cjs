const assert=require("node:assert/strict"),test=require("node:test"),vm=require("node:vm"),fs=require("node:fs"),path=require("node:path");
const {target,port,adapter,baseline,reverseN19,blob}=require("./revertir-n19.cjs");
const root=path.resolve(__dirname,"../../.."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
function fixture(){const c=vm.createContext({wordShift:{wordCycle(){},randomCrossWords(){}},zalgo(){},FullScreenAnimationHandler:{isDisplaying:false,display(){}}});
 vm.runInContext(read(port).replaceAll("export const ","const ")+"\nthis.visualPort=VisualNotificationPresentation;",c);return c;}
function register(c){vm.runInContext(read(adapter).replace(/^import .*;\n/gm,""),c);}
test("C6C-N19-01: three exact predecessor blobs; one call and one import in N19",()=>{
 assert.equal(baseline.length,3);for(const e of baseline)assert.equal(blob(reverseN19(root,e.path)),e.previousBlob);
 assert.equal(read(target).split("VisualNotificationPresentation.error(").length-1,1);
 assert(!/\bGameUI\b/.test(read(target)));assert.equal(read(adapter).split("VisualNotificationPresentation.register(").length-1,1);
});
test("C6C-N19-02: live provider and method receiver, exact arguments and return identity, synchronous repeated use",()=>{
 const c=fixture(),p=c.visualPort,trace=[],sentinel={};register(c);
 const next={error(...args){assert.equal(this,next);trace.push(["next",args]);return sentinel;}};
 const first={error(...args){assert.equal(this,first);trace.push(["first",args]);c.GameUI.notify=next;return sentinel;}};
 c.GameUI={notify:first};assert.equal(p.error("one"),sentinel);assert.equal(p.error("two",7000),sentinel);
 next.error=function(...args){assert.equal(this,next);trace.push(["replaced",args]);return sentinel;};
 assert.equal(p.error("three",undefined),sentinel);
 assert.deepEqual(trace,[["first",["one"]],["next",["two",7000]],["replaced",["three",undefined]]]);
});
test("C6C-N19-03: missing, incomplete or duplicate registration and exceptions cannot silently succeed",()=>{
 const c=fixture(),p=c.visualPort;assert.throws(()=>p.error("x"),/not registered/);assert.throws(()=>p.register({}),/Invalid/);register(c);
 assert.throws(()=>p.register({error(){}}),/already registered/);assert.throws(()=>p.error("x"),/GameUI/);
 const err=Error("sentinel");c.GameUI={notify:{error(){throw err;}}};assert.throws(()=>p.error("x"),e=>e===err);
});
test("C6C-N19-04: consumer rejection with unavailable registration retains flags, permitted path stays independent",()=>{
 const c=fixture(),keys=["vacuum","decay","chaos","recursion","paradox"],states=Object.fromEntries(keys.map((k,i)=>[k,{active:i<2}]));
 c.player={celestials:{pelle:{rifts:states}}};c.GameMechanicState=class{constructor(config){this.config=config;}};c.PelleRifts={all:[]};
 const source=read(target),code=source.slice(source.indexOf("class RiftState extends GameMechanicState"),source.indexOf("export const PelleRifts ="));
 const Cls=vm.runInContext(code+"\nRiftState",c);c.PelleRifts.all=keys.map(key=>new Cls({key,milestones:[]}));
 const before=JSON.stringify(states);assert.throws(()=>c.PelleRifts.all[2].toggle(),/not registered/);
 assert.equal(JSON.stringify(states),before);assert.equal(c.PelleRifts.all[0].toggle(),undefined);assert.equal(states.vacuum.active,false);assert.equal(states.decay.active,true);
});

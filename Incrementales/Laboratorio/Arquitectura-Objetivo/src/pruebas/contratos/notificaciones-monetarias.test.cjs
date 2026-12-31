const assert=require("node:assert/strict"),test=require("node:test"),vm=require("node:vm"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,"../../.."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
const {baseline,reverseEC03}=require("./revertir-ec03.cjs");
const port="src/motor/comandos/core/presentation-ports.js",adapter="src/interfaz/proyecciones/core/presentation-adapters.js",currency="src/sistemas/economia/recursos/core/currency.js";
function fixture(){const c=vm.createContext({wordShift:{wordCycle(){},randomCrossWords(){}},zalgo(){},FullScreenAnimationHandler:{isDisplaying:false,display(){}}});vm.runInContext(read(port).replaceAll("export const ","const ")+"\nthis.notificationPort=AutobuyerNotificationPresentation;",c);return c;}
function register(c){vm.runInContext(read(adapter).replace(/^import .*;\n/gm,""),c);}
test("C5B-01: three exact predecessor blobs, single sync boundary and no direct presentation reference in currency",()=>{
 assert.equal(baseline.length,3);for(const e of baseline)reverseEC03(root,e.path);
 assert.equal(read(currency).split("AutobuyerNotificationPresentation.refresh();").length-1,1);
 assert(!/\bTabNotification\b/.test(read(currency)));
 assert.equal(read(adapter).split("AutobuyerNotificationPresentation.register(").length-1,1);
});
test("C5B-02: missing, invalid and duplicate providers rejected; delegate immediate call",()=>{
 const c=fixture(),p=c.notificationPort;let called=0;const sentinel={};
 assert.throws(()=>p.refresh(),/not registered/);assert.throws(()=>p.register({}),/Invalid/);
 p.register({refresh(){called++;return sentinel;},trigger(){},clear(){}});assert.equal(p.refresh(),sentinel);assert.equal(called,1);
 assert.throws(()=>p.register({refresh(){}}),/already registered/);
});
test("C5B-03: adapter resolves both live authorities at call time, receivers, order and repeated invocation",()=>{
 const c=fixture(),p=c.notificationPort,trace=[];register(c);
 const next={tryTrigger(){assert.equal(this,next);trace.push("try-new");}};
 const first={clearTrigger(){assert.equal(this,first);trace.push("clear-old");c.TabNotification={newAutobuyer:next};},tryTrigger(){throw Error("stale authority");}};
 c.TabNotification={newAutobuyer:first};p.refresh();assert.deepEqual(trace,["clear-old","try-new"]);
 const current={clearTrigger(){assert.equal(this,current);trace.push("clear");},tryTrigger(){assert.equal(this,current);trace.push("try");}};
 c.TabNotification={newAutobuyer:current};p.refresh();p.refresh();assert.deepEqual(trace,["clear-old","try-new","clear","try","clear","try"]);
});
test("C5B-04: exceptions short-circuit, retain previous effects and never silently succeed",()=>{
 const c=fixture(),p=c.notificationPort,trace=[];register(c);
 assert.throws(()=>p.refresh(),/TabNotification/);
 c.TabNotification={newAutobuyer:{clearTrigger(){trace.push("clear");throw Error("clear sentinel");},tryTrigger(){trace.push("try");}}};
 assert.throws(()=>p.refresh(),/clear sentinel/);assert.deepEqual(trace,["clear"]);
 c.TabNotification={newAutobuyer:{clearTrigger(){trace.push("clear");},tryTrigger(){trace.push("try");throw Error("try sentinel");}}};
 assert.throws(()=>p.refresh(),/try sentinel/);assert.deepEqual(trace,["clear","clear","try"]);
});

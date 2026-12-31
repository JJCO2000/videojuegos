const {reverse7B2}=require("./revertir-7b2.cjs");
const {reverse7C2}=require("./revertir-7c2.cjs");
const assert=require("node:assert/strict"),test=require("node:test"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const {target,prior,reverseI2,blob}=require("./revertir-i2.cjs");
const root=path.resolve(__dirname,"../../.."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
const port="src/motor/comandos/core/presentation-ports.js",adapter="src/interfaz/proyecciones/core/presentation-adapters.js";
test("I2-01: four exact call substitutions, preserved protected and startup references, port and adapter byte-identical",()=>{
 const before=reverseI2(root,target);assert.equal(blob(before),prior);
 const oldRefs=before.split("\n").filter(l=>l.includes("GameUI")&&!l.includes("GameUI.update();"));
 assert.deepEqual(read(target).split("\n").filter(l=>l.includes("GameUI")),oldRefs);
 assert.equal(blob(reverse7B2(root,port)),"e49b58d0a4ee1a7b7673c90625b87589a2284ec9");
 assert.equal(blob(reverse7B2(root,adapter)),"f6e934c94450e09d52bf9c7fc7d106beccdc1548");
 assert.equal(blob(read("src/motor/tiempo/core/black-hole.js")),"18f06feb8640624c7a93fb37d8551704715ea7d7");
 assert.equal(blob(reverse7C2(root,"src/sistemas/progresion/niveles/core/celestials/enslaved.js")),"4a108116b162bd4a72b01ad9b28b33ed55375916");
});
test("I2-02: requestUpdate remains synchronous for repeated calls, live receiver, exact return and exception",()=>{
 const c=vm.createContext({});vm.runInContext(read(port).replaceAll("export const ","const ")+"\nthis.e=EventPresentation;",c);
 assert.throws(()=>c.e.requestUpdate(),/not registered/);
 vm.runInContext(read(adapter).replace(/^import .*;\n/gm,""),c);
 const token={},sentinel=Error("I2 sentinel"),trace=[];
 const ui={update(...a){assert.equal(this,ui);assert.deepEqual(a,[]);trace.push("update");return token;}};
 c.GameUI=ui;assert.equal(c.e.requestUpdate(),token);assert.equal(c.e.requestUpdate(),token);
 const second={update(...a){assert.equal(this,second);assert.deepEqual(a,[]);trace.push("throw");throw sentinel;}};
 c.GameUI=second;assert.throws(()=>c.e.requestUpdate(),e=>e===sentinel);
 assert.deepEqual(trace,["update","update","throw"]);
});

const {reverse7B2}=require("./revertir-7b2.cjs");
// Exact D3 inverse for historical contracts. Previous hashes and assertions remain intact.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const targets=Object.freeze({"src/sistemas/progresion/niveles/core/celestials/V.js":{"previousBlob":"d59ad16e5fc6f5db5cd1e1ac6f7ca54b4bb57842","success":3,"error":0},"src/sistemas/progresion/niveles/core/celestials/enslaved.js":{"previousBlob":"7991597934d4f35ce025fc2dcfc8cb8042665712","success":1,"error":1}});
const imported="import { VisualNotificationPresentation } from \"@/motor/comandos/core/presentation-ports.js\";\n";
function blob(s){const b=Buffer.from(s);return crypto.createHash("sha1").update(Buffer.from("blob "+b.length+"\0")).update(b).digest("hex");}
function reverseD3(root,p,s=reverse7B2(root,p)){
 const expected=targets[p];if(!expected)return s;
 assert.equal(s.split(imported).length-1,1,p);
 assert.equal((s.match(/VisualNotificationPresentation\.success\(/g)||[]).length,expected.success,p);
 assert.equal((s.match(/VisualNotificationPresentation\.error\(/g)||[]).length,expected.error,p);
 assert(!/\bGameUI\b/.test(s),p);
 const previous=s.replace(imported,"").replaceAll("VisualNotificationPresentation.error(","GameUI.notify.error(").replaceAll("VisualNotificationPresentation.success(","GameUI.notify.success(");
 assert.equal(blob(previous),expected.previousBlob,p+" D3 exact predecessor");return previous;
}
module.exports={targets,reverseD3,blob};

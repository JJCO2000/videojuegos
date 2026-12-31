const {reverse7B2}=require("./revertir-7b2.cjs");
// Exact C2 inverse for historical contracts. No hashes or previous assertions are relaxed.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const target="src/sistemas/progresion/niveles/core/celestials/teresa.js",previousBlob="2a86a7db97099134bc92756dcb207b58511ee5dc";
const imported='import { VisualNotificationPresentation } from "@/motor/comandos/core/presentation-ports.js";\n';
function blob(s){const b=Buffer.from(s);return crypto.createHash("sha1").update(Buffer.from("blob "+b.length+"\0")).update(b).digest("hex");}
function reverseC2(root,p,s=reverse7B2(root,p)){
 if(p!==target)return s;
 assert.equal(s.split(imported).length-1,1);
 assert.equal((s.match(/VisualNotificationPresentation\.error\(/g)||[]).length,1);
 assert.equal((s.match(/VisualNotificationPresentation\.success\(/g)||[]).length,2);
 assert(!/\bGameUI\b/.test(s));
 const previous=s.replace(imported,"").replaceAll("VisualNotificationPresentation.error(","GameUI.notify.error(").replaceAll("VisualNotificationPresentation.success(","GameUI.notify.success(");
 assert.equal(blob(previous),previousBlob,p+" C2 exact predecessor");return previous;
}
module.exports={target,previousBlob,reverseC2,blob};

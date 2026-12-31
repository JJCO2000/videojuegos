const {reverse7B2}=require("./revertir-7b2.cjs");
// I2 exact inverse. Protected and startup GameUI references are deliberately retained.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const target="src/motor/simulacion/game.js",prior="1240d6fe9c6380f543c2a5734548be810ffdc454",imp="import { EventPresentation } from \"@/motor/comandos/core/presentation-ports.js\";\n";
const blob=s=>{const b=Buffer.from(s);return crypto.createHash("sha1").update(Buffer.from("blob "+b.length+"\0")).update(b).digest("hex");};
function reverseI2(root,p,s=reverse7B2(root,p)){
 if(p!==target)return s;
 assert.equal(s.split(imp).length-1,1,p);
 assert.equal(s.split("EventPresentation.requestUpdate();").length-1,4,p);
 assert.equal(s.split("GameUI.update();").length-1,0,p);
 assert.equal((s.match(/\bGameUI\b/g)||[]).length,3,p);
 s=s.replace(imp,"").replaceAll("EventPresentation.requestUpdate();","GameUI.update();");
 assert.equal(blob(s),prior,p+" exact I1 predecessor");
 return s;
}
module.exports={target,prior,reverseI2,blob};

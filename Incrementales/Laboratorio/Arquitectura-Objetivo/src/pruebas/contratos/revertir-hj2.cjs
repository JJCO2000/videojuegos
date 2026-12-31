const {reverse7B2}=require("./revertir-7b2.cjs");
// Exact H/J2 inverse; leaves earlier predecessor chain and runtime ports unchanged.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const targets=Object.freeze({
  "src/motor/estado/core/speedrun.js": {
    "blob": "3bd337d32c8463baa225d15605caad67612e6e42",
    "method": "VisualNotificationPresentation",
    "from": "GameUI.notify.success(",
    "to": "VisualNotificationPresentation.success("
  },
  "src/sistemas/automatizacion/ejecucion/core/autobuyers/antimatter-dimension-autobuyer.js": {
    "blob": "78c6e2b2deca8483f39e9e1210dc25b4ca5d26ba",
    "method": "EventPresentation",
    "from": "GameUI.update(",
    "to": "EventPresentation.requestUpdate("
  },
  "src/sistemas/automatizacion/ejecucion/core/autobuyers/autobuyer.js": {
    "blob": "c4da65e13bbf8908c6641d787a950adb43a49b78",
    "method": "EventPresentation",
    "from": "GameUI.update(",
    "to": "EventPresentation.requestUpdate("
  }
});
const blob=s=>{const b=Buffer.from(s);return crypto.createHash("sha1").update(Buffer.from("blob "+b.length+"\0")).update(b).digest("hex");};
function once(s,a,b){assert.equal(s.split(a).length-1,1,a);return s.replace(a,()=>b);}
function reverseHJ2(root,p,s=reverse7B2(root,p)){
 const t=targets[p];if(!t)return s;
 assert(!/\bGameUI\b/.test(s),p);
 s=once(s,'import { '+t.method+' } from "@/motor/comandos/core/presentation-ports.js";\n',"");
 s=once(s,t.to,t.from);
 assert.equal(blob(s),t.blob,p+" H/J2 exact predecessor");return s;
}
module.exports={targets,reverseHJ2,blob};

const {reverse7B2}=require("./revertir-7b2.cjs");
// C6C.3: undo only the authorized U01 presentation routing; exact predecessor proof.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const target="src/sistemas/progresion/desbloqueos/core/infinity-upgrades.js";
const previousBlob="9dd411d63557761082ca3377020c62b0e35a9a44";
const imported='import { EventPresentation } from "@/motor/comandos/core/presentation-ports.js";\n';
function blob(s){const b=Buffer.from(s);return crypto.createHash("sha1").update(Buffer.from("blob "+b.length+"\0")).update(b).digest("hex");}
function reverseU01(root,p,s=reverse7B2(root,p)){
 if(p!==target)return s;
 assert.equal(s.split(imported).length-1,1,"U01 import");
 assert.equal(s.split("EventPresentation.requestUpdate();").length-1,1,"U01 call");
 assert(!/\bGameUI\b/.test(s),"direct GameUI reference remains");
 const previous=s.replace(imported,"").replace("EventPresentation.requestUpdate();","GameUI.update();");
 assert.equal(blob(previous),previousBlob,"exact U01 predecessor");
 return previous;
}
module.exports={target,previousBlob,reverseU01,blob};

const {reverse7B2}=require("./revertir-7b2.cjs");
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const {reverseEC03}=require('./revertir-ec03.cjs');
const baseline=[
  {
    "path": "src/motor/comandos/core/event-hub.js",
    "previousBlob": "8186d5c25bc6e75b902ea7c641b0877f30303ef5"
  },
  {
    "path": "src/motor/comandos/core/presentation-ports.js",
    "previousBlob": "bfe6ff97f33271dd03120705fc6f0d39309c3f1e"
  },
  {
    "path": "src/interfaz/proyecciones/core/presentation-adapters.js",
    "previousBlob": "eadbbfb63a514e5d169f6bb4618d028b74541483"
  },
  {
    "path": "src/sistemas/economia/compras/core/game-mechanics/puchasable.js",
    "previousBlob": "822fcf97297f408260eaf4c19f65d3ce252be63d"
  },
  {
    "path": "src/sistemas/economia/compras/core/game-mechanics/rebuyable.js",
    "previousBlob": "5a214674269de994e2f9ab227e42b46187bded80"
  }
];
const importLine='import { EventPresentation } from "@/motor/comandos/core/presentation-ports.js";\n';
const portTail="\n// Forward presentation effects to the existing UI queue; no queue or player state is owned here.\nconst events = createPort(\"EventPresentation\", [\"dispatch\", \"requestUpdate\"]);\nexport const EventPresentation = Object.freeze({\n  register: implementation => events.register(implementation),\n  dispatch: (event, args) => events.call(\"dispatch\", event, args),\n  requestUpdate: () => events.call(\"requestUpdate\")\n});\n";
const adapterTail="\n// Resolve the live UI authority only when called, after global composition.\nEventPresentation.register({\n  dispatch: (event, args) => GameUI.dispatch(event, args),\n  requestUpdate: () => GameUI.update()\n});\n";
function blob(s){const b=Buffer.from(s);return crypto.createHash("sha1").update(Buffer.from("blob "+b.length+"\0")).update(b).digest("hex");}
function once(s,a,b){assert.equal(s.split(a).length-1,1,a);return s.replace(a,()=>b);}
function reverseEventPresentation(root,p,source=reverse7B2(root,p)){
 const e=baseline.find(x=>x.path===p);assert(e,p);let s=source;
 if(p.endsWith('/presentation-ports.js')||p.endsWith('/presentation-adapters.js'))s=reverseEC03(root,p,s);
 if(p.endsWith("/event-hub.js")){s=once(s,importLine+"\n","");s=once(s,"EventPresentation.dispatch(event, args);","GameUI.dispatch(event, args);");}
 else if(p.endsWith("/presentation-ports.js"))s=once(s,portTail,"");
 else if(p.endsWith("/presentation-adapters.js")){s=once(s,"TextPresentation, PrestigePresentation, EventPresentation","TextPresentation, PrestigePresentation");s=once(s,adapterTail,"");}
 else {s=once(s,importLine,"");s=once(s,"EventPresentation.requestUpdate();","GameUI.update();");}
 assert.equal(blob(s),e.previousBlob,p+" previous source");return s;
}
const probe="  await scenario(browser,\"I27\",\"P1.1n: cola real, compras base y actualización agrupada\",async page=>page.evaluate(async()=>{\n   GameIntervals.stop();\n   const p=DilationUpgrade.doubleGalaxies,r=DilationUpgrade.dtGain;\n   player.dilation.upgrades.delete(4);player.dilation.totalTachyonGalaxies=7;\n   player.dilation.rebuyables[r.id]=0;\n   const genericRebuy=Object.getPrototypeOf(Object.getPrototypeOf(r)).purchase;\n   if(typeof genericRebuy!==\"function\")throw Error(\"Generic rebuy fixture\");\n   Currency.dilatedTime.value=new Decimal(0);\n   await GameUI.flushPromise;\n   const event=\"P11N_QUEUE_PROBE\",target={},trace=[];\n   EventHub.logic.on(event,a=>trace.push([\"logic\",a[0]]),target);\n   EventHub.ui.on(event,a=>trace.push([\"ui\",a[0]]),target);\n   EventHub.ui.on(GAME_EVENT.UPDATE,()=>trace.push([\"update\"]),target);\n   try{\n    if(p.purchase()!==false||genericRebuy.call(r)!==false||GameUI.flushPromise)throw Error(\"Rejected purchase side effects\");\n    const pCost=new Decimal(p.cost),rCost=new Decimal(r.cost);\n    Currency.dilatedTime.value=pCost.plus(rCost).plus(123);\n    await GameUI.flushPromise;trace.length=0;\n    EventHub.dispatch(event,1);\n    if(p.purchase()!==true||!p.isBought||player.dilation.totalTachyonGalaxies!==14)throw Error(\"Single purchase\");\n    if(genericRebuy.call(r)!==true||r.boughtAmount!==1||!Currency.dilatedTime.value.eq(123))throw Error(\"Generic rebuy exact debit\");\n    EventHub.dispatch(event,2);\n    if(JSON.stringify(trace)!==JSON.stringify([[\"logic\",1],[\"logic\",2]]))throw Error(\"Synchronous trace\");\n    await GameUI.flushPromise;\n    if(JSON.stringify(trace)!==JSON.stringify([[\"logic\",1],[\"logic\",2],[\"ui\",1],[\"ui\",2],[\"update\"]]))throw Error(\"Deferred trace\");\n    return {exactDebit:true,singlePurchase:true,genericRebuy:true,oneUpdate:true,orderedEvents:true};\n   }finally{EventHub.logic.offAll(target);EventHub.ui.offAll(target);}\n  }));\n";
function reverseRuntimeProbe(s){const prior=once(s,probe,"");assert.equal(blob(prior),"748989024c8cf26fadcbee6647c4b6aa8bdd2978","integration previous source");return prior;}
module.exports={baseline,reverseEventPresentation,reverseRuntimeProbe};

const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),crypto=require("node:crypto"),Module=require("node:module");
const {reverseAuthority}=require("./revertir-autoridad-player.cjs");
const manual=require("./presentacion-manual.json");
const byFile=new Map(manual.files.map(e=>[e.path,e]));
const key=Object.keys(process.binding("natives")).find(k=>k.endsWith("/acorn/dist/acorn"));const m=new Module(key);m._compile(process.binding("natives")[key],key+".js");const acorn=m.exports;
const read=(root,p)=>fs.readFileSync(path.join(root,p),"utf8");
const blob=s=>{const b=Buffer.from(s);return crypto.createHash("sha1").update(Buffer.from("blob "+b.length+"\0")).update(b).digest("hex");};
function manualEntries(root,p){
 const s=read(root,p),a=acorn.parse(s,{ecmaVersion:"latest",sourceType:"module"}),last=a.body.at(-1);
 assert.equal(last.expression.callee.name,"registerDomainPresentation",p);
 return new Map(last.expression.arguments[0].properties.map(e=>{const prop=e.value.properties[0];assert.equal(e.value.properties.length,1);return [e.key.value,{prop:prop.key.name,value:s.slice(prop.value.start,prop.value.end)}];}));
}
function originalFragment(root,q){
 const e=manualEntries(root,q.side).get(q.id);assert.equal(e.prop,q.prop,q.id);
 if(q.newPrefix){assert(e.value.startsWith(q.newPrefix),q.id);return q.oldPrefix+e.value.slice(q.newPrefix.length);}
 return q.oldPrefix+e.value;
}
function reverseManual(root,p){
 let s=reverseAuthority(root,p);const e=byFile.get(p);if(!e)return s;
 for(const q of e.patches){assert.equal(s.split(q.replacement).length-1,q.count,q.id);s=s.split(q.replacement).join(originalFragment(root,q));}
 assert.equal(blob(s),e.previousBlob,p);return s;
}
function reverseSide(root,p){
 const e=manual.sidecars.find(x=>x.path===p),s=read(root,p);assert(e);
 if(e.previousBlob===null)return null;
 const a=acorn.parse(s,{ecmaVersion:"latest",sourceType:"module"}),n=a.body.at(-1);
 const prior=s.slice(0,n.start-1);assert.equal(blob(prior),e.previousBlob,p);return prior;
}
module.exports={manual,manualEntries,originalFragment,reverseManual,reverseSide,blob};

const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),crypto=require("node:crypto"),Module=require("node:module");
const {reverseManual}=require("./revertir-presentacion-manual.cjs");
const catalog=require("./catalogo-presentacion.json");
const byFile=new Map(catalog.files.map(x=>[x.path,x]));
const prefix='import { domainPresentation } from "@/motor/comandos/core/data-presentation.js";\n\n';
const key=Object.keys(process.binding("natives")).find(k=>k.endsWith("/acorn/dist/acorn"));const m=new Module(key);m._compile(process.binding("natives")[key],key+".js");const acorn=m.exports;
const blob=s=>{const b=Buffer.from(s);return crypto.createHash("sha1").update(Buffer.from("blob "+b.length+"\0")).update(b).digest("hex");};
function read(root,p){return fs.readFileSync(path.join(root,p),"utf8");}
function entries(root,e){
 const side=read(root,e.side),ast=acorn.parse(side,{ecmaVersion:"latest",sourceType:"module"});
 const call=ast.body.find(n=>n.type==="ExpressionStatement").expression;
 assert.equal(call.callee.name,"registerDomainPresentation");
 return new Map(call.arguments[0].properties.map(p=>{assert.equal(p.value.properties.length,1);const d=p.value.properties[0];return [p.key.value,side.slice(d.start,d.end)];}));
}
function reverseCatalog(root,p){let s=reverseManual(root,p);const e=byFile.get(p);if(!e)return s;assert(s.startsWith(prefix),p);s=s.slice(prefix.length);const items=entries(root,e);assert.equal(items.size,e.patches.length);
 for(const q of e.patches){const orig=items.get(q.id);assert.equal(blob(orig),q.originalHash,q.id);assert.equal(s.split(q.replacement).length-1,1,q.id);s=s.replace(q.replacement,()=>orig);}
 assert.equal(blob(s),e.previousBlob,p);return s;
}
module.exports={catalog,reverseCatalog,entries,blob};

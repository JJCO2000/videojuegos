const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const {reverseCatalog}=require("./revertir-catalogo.cjs");
const {reverseA07}=require("./revertir-a07.cjs");
const manifest=require("./separacion-formulas.json");
const byFrom=new Map(manifest.entries.map(e=>[e.from,e]));
const relocated=p=>byFrom.get(p)?.to??p;
function reverse(source,e){for(const c of [...e.changes].reverse()){assert.equal(source.split(c.new).length-1,c.count,e.to+" reverse patch "+c.new.slice(0,80));source=source.split(c.new).join(c.old);}return source;}
function priorSource(root,p){const e=byFrom.get(p);const s=reverseA07(root,e?.to??p,reverseCatalog(root,e?.to??p));return e?reverse(s,e):s;}
module.exports={manifest,relocated,priorSource,reverse};

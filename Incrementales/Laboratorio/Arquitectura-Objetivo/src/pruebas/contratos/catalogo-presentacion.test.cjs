const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),{catalog,reverseCatalog,entries,blob}=require("./revertir-catalogo.cjs");
const root=path.resolve(__dirname,"../../.."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
test("CAT-01: exact previous blobs reconstructed from 700 relocated callbacks, remaining classified",()=>{
 assert.equal(catalog.files.length,31);assert.equal(catalog.files.flatMap(x=>x.patches).length,700);
 assert.equal(catalog.files.flatMap(x=>x.patches).reduce((n,p)=>n+p.sites,0),826);assert.equal(catalog.pending.length,36);
 const ids=new Set();for(const e of catalog.files){assert.equal(blob(reverseCatalog(root,e.path)),e.previousBlob,e.path);for(const q of e.patches){assert(!ids.has(q.id));ids.add(q.id);}}
 assert.equal(catalog.pending.filter(x=>x.reason==="protected").length,9);
});
test("CAT-02: actual registry enforces single ownership, preserves getter invocation, and rejects missing/duplicate entries",()=>{
 const c=vm.createContext({});vm.runInContext(read(catalog.port).replaceAll("export function ","function "),c);
 assert.throws(()=>vm.runInContext('domainPresentation("absent")',c),/Unregistered/);
 vm.runInContext('registerDomainPresentation({x:{get label(){return this.n;}}, y:{format: n=>n+1}});',c);
 assert.equal(vm.runInContext('domainPresentation("x").call({n:7})',c),7);
 assert.equal(vm.runInContext('domainPresentation("y")(8)',c),9);
 assert.throws(()=>vm.runInContext('registerDomainPresentation({y:{format:n=>n}})',c),/duplicate/);
});
test("CAT-03: all real generated bridges delegate only to their unique registered callback; keys/descriptor and arity preserved",()=>{
 for(const e of catalog.files){const originals=entries(root,e);for(const q of e.patches){
  const calls=[],sentinel={},c=vm.createContext({domainPresentation:id=>{assert.equal(id,q.id);return function(...args){calls.push({args,receiver:this});return sentinel;};}});
  const a=vm.runInContext("({"+q.replacement+"})",c),b=vm.runInContext("({"+originals.get(q.id)+"})",c);
  assert.deepEqual(Object.keys(a),Object.keys(b));const k=Object.keys(a)[0],ad=Object.getOwnPropertyDescriptor(a,k),bd=Object.getOwnPropertyDescriptor(b,k);
  assert.deepEqual(Object.keys(ad),Object.keys(bd));assert.equal(ad.enumerable,bd.enumerable);assert.equal(ad.configurable,bd.configurable);
  if(ad.get){assert.equal(a[k],sentinel);assert.equal(calls[0].receiver,a);}else{assert.equal(ad.value.length,bd.value.length);const args=Array.from({length:ad.value.length},(_,i)=>i+1);assert.equal(a[k](...args),sentinel);assert.deepEqual(calls[0].args,args);}
  assert.equal(calls.length,1,q.id);
 }}
});

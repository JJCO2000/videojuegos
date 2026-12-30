// Run the frozen D1/D2 characterization with only the route assertions changed and the real port/adapter loaded.
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),assert=require("node:assert/strict"),Module=require("node:module");
const file=path.join(__dirname,"caracterizar-v-nameless.cjs"),source=fs.readFileSync(file,"utf8"),buffer=Buffer.from(source);
assert.equal(crypto.createHash("sha1").update(Buffer.from("blob "+buffer.length+"\0")).update(buffer).digest("hex"),"c7992e5598970d9f53c26b6b84f32d3f437151e6");
const once=(s,a,b)=>{assert.equal(s.split(a).length-1,1,a);return s.replace(a,()=>b);};
let adapted=once(source,"assert.equal((v.match(/GameUI\\.notify\\.success\\(/g)||[]).length,3);","assert.equal((v.match(/VisualNotificationPresentation\\.success\\(/g)||[]).length,3);");
adapted=once(adapted,"assert.equal((e.match(/GameUI\\.notify\\.(success|error)\\(/g)||[]).length,2);","assert.equal((e.match(/VisualNotificationPresentation\\.(success|error)\\(/g)||[]).length,2);");
adapted=once(adapted,' vm.runInContext("Math.clamp='," vm.runInContext(read(\"motor/comandos/core/presentation-ports.js\").replaceAll(\"export const \",\"const \"),ctx);\n vm.runInContext(read(\"interfaz/proyecciones/core/presentation-adapters.js\").replace(/^import .*;\\n/gm,\"\"),ctx);\n vm.runInContext(\"Math.clamp=");
const mod=new Module(file,module);mod.filename=file;mod.paths=module.paths;mod._compile(adapted,file);

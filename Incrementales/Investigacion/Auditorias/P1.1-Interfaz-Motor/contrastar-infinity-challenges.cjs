// Preserve frozen E1 oracle; change only route assertion and load actual visual port/adapter in a separate VM.
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),assert=require("node:assert/strict"),Module=require("node:module");
const file=path.join(__dirname,"caracterizar-infinity-challenges.cjs"),source=fs.readFileSync(file,"utf8"),b=Buffer.from(source);
assert.equal(crypto.createHash("sha1").update(Buffer.from("blob "+b.length+"\0")).update(b).digest("hex"),"1fa6a5cfbd043fc997d07eb47ab7857830fd0d55");
const once=(s,a,b)=>{assert.equal(s.split(a).length-1,1,a);return s.replace(a,()=>b);};
let adapted=once(source,"assert.equal((ic.match(/GameUI\\.notify\\.infinity\\(/g)||[]).length,1);","assert.equal((ic.match(/VisualNotificationPresentation\\.infinity\\(/g)||[]).length,1);");
adapted=once(adapted,' vm.runInContext(cut(ic,'," const presentation=vm.createContext({GameUI:ctx.GameUI});\n vm.runInContext(read(\"motor/comandos/core/presentation-ports.js\").replaceAll(\"export const \",\"const \")+\"\\nthis.visual=VisualNotificationPresentation;\",presentation);\n vm.runInContext(read(\"interfaz/proyecciones/core/presentation-adapters.js\").replace(/^import .*;\\n/gm,\"\"),presentation);\n ctx.VisualNotificationPresentation=presentation.visual;\n vm.runInContext(cut(ic,");
const mod=new Module(file,module);mod.filename=file;mod.paths=module.paths;mod._compile(adapted,file);

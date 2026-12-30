// Run the unmodified B1/B2 oracle against the candidate through the real port and adapter.
// No duplicate scenario list, no baseline rewrite. Only the VM dependency assembly is extended.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root=process.argv[2];assert(root);
const original=fs.readFileSync(path.join(__dirname,"caracterizar-logros-mejoras.cjs"),"utf8");
// Use the exact existing class invocation; if the oracle changes, fail rather than silently bypass it.
const needle='const C=vm.runInNewContext(source.slice(start,end)+"\\n"+name,ctx);';
assert.equal(original.split(needle).length,2);
const assembly='vm.createContext(ctx);'+
 'ctx.wordShift={wordCycle(){},randomCrossWords(){}};ctx.zalgo=()=>{};ctx.FullScreenAnimationHandler={isDisplaying:false,display(){}};'+
 'vm.runInContext(fs.readFileSync(path.join(root,"src/motor/comandos/core/presentation-ports.js"),"utf8").replaceAll("export const ","const "),ctx);'+
 'vm.runInContext(fs.readFileSync(path.join(root,"src/interfaz/proyecciones/core/presentation-adapters.js"),"utf8").replace(/^import .*;\\n/gm,""),ctx);';
const patched=original.replace(needle,assembly+needle);
new Function("require","process",patched)(require,process);

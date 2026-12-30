// Reuse the frozen C1 oracle unchanged except for its route assertion, in memory.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const source=fs.readFileSync(path.join(__dirname,"caracterizar-teresa-musicales.cjs"),"utf8");
const needle='assert.equal((code.match(/GameUI\\.notify\\.(error|success)\\(/g)||[]).length,3);';
assert.equal(source.split(needle).length,2);
const replacement='assert.equal((code.match(/GameUI\\.notify\\.(error|success)\\(/g)||[]).length,0);assert.equal((code.match(/VisualNotificationPresentation\\.error\\(/g)||[]).length,1);assert.equal((code.match(/VisualNotificationPresentation\\.success\\(/g)||[]).length,2);';
new Function("require","process",source.replace(needle,replacement))(require,process);

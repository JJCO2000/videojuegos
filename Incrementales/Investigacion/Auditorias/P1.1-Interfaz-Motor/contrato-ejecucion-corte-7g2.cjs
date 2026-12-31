const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const root=path.resolve(process.argv[2]),manifest=require("./corte-7g2-ejecucion-mapa.json"),map=require("./corte-7g1-mapa.json");
const read=p=>fs.readFileSync(path.join(root,p),"utf8"),blob=s=>crypto.createHash("sha1").update("blob "+Buffer.byteLength(s)+"\0").update(s).digest("hex");
const old={};
for(const [p,e] of Object.entries(manifest.files)){
 const s=read(p);assert.equal(blob(s),e.after,p);const lines=s.split("\n");
 for(const patch of [...e.patches].reverse()){assert.deepEqual(lines.slice(patch.at,patch.at+patch.after.length),patch.after,p);lines.splice(patch.at,patch.after.length,...patch.before);}
 old[p]=lines.join("\n");assert.equal(blob(old[p]),e.before,p);
}
for(const [p,h] of Object.entries(manifest.newFiles))assert.equal(blob(read(p)),h,p);
for(const [p,h] of Object.entries(map.sourceBlobs))assert.equal(blob(old[p]??read(p)),h,p);
const find=(obj,s)=>Object.keys(obj).find(p=>p.endsWith(s)),backend=find(old,"automator-backend.js"),commands=find(old,"automator-commands.js"),compiler=find(old,"compiler.js"),vue=find(old,"AutomatorBlocks.vue"),ui=find(old,"/ui.js");
const helpers=find(manifest.newFiles,"automator-editor-presentation.js"),catalog=find(manifest.newFiles,"automator-block-catalog.js"),id=find(manifest.newFiles,"ui-id.js");
const segment=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)+1));
assert.equal(read(helpers).split("\n").slice(1).join("\n").trim(),segment(old[backend],"export const LineEnum","export const AutomatorBackend").trim());
assert.equal(read(catalog),segment(old[vue],"const AUTOMATOR_BLOCKS_COMPARISON_OPERATORS","</script>").replace('const AUTOMATOR_BLOCKS_BLACKLIST = ["BLOB"];\n\n',''));
assert.equal(read(id).trim(),segment(old[ui],"export const UIID =","VTooltip.options").trim());
for(const r of map.refs){
 const src=old[r.file]??read(r.file),line=src.split("\n")[r.currentLine-1];assert.equal(line,r.statement,r.id);assert.equal(line.slice(r.column-1,r.column-1+r.symbol.length),r.symbol,r.id);
}
assert(!/\b(AutomatorTextUI|BlockAutomator|Tabs|AutomatorHighlighter|AutomatorScroller|LineEnum|document)\b/.test(read(backend)));
assert.equal(read(commands).split("\n").slice(1).join("\n"),old[commands]);
assert.equal(read(compiler).split("\n").slice(1).join("\n"),old[compiler]);
assert.match(read(commands),/import \{ automatorBlocksMap \} from .*automator-block-catalog.js/);
assert.match(read(compiler),/import \{ UIID \} from .*ui-id.js/);
assert.match(read(vue),/export \{ automatorBlocks, automatorBlocksMap \}/);
assert.match(read(ui),/export \{ UIID \} from .*ui-id.js/);
console.log("7G2_SCOPED_OWNERSHIP",map.refs.length,"historical identities",Object.keys(manifest.files).length,"modified runtime files",Object.keys(manifest.newFiles).length,"new owners");

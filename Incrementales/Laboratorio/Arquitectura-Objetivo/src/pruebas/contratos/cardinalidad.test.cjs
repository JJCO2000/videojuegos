// P1.1: structural cardinality; no gameplay expansions or save-schema migrations.
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"),
  path = require("node:path"), vm = require("node:vm"), Module = require("node:module");
const root = path.resolve(__dirname, "../../..");
const bench = process.env.BENCHMARK_SOURCE || path.resolve(__dirname, "../../../../../Benchmarking/Antimatter-Dimensions");
const key = Object.keys(process.binding("natives")).find(k => k.endsWith("/acorn/dist/acorn"));
assert(key); const moduleInstance = new Module(key);
moduleInstance._compile(process.binding("natives")[key], key + ".js");
const acorn = moduleInstance.exports;
const owner = "src/datos/dominios/produccion/cardinalidad-dimensiones.js";
const map = new Map([...fs.readFileSync(path.join(root, "MAPA-DE-INCORPORACION.md"), "utf8")
  .matchAll(/^\| `([^`]+)` \| `([^`]+)` \|$/gm)].map(m => [m[1], m[2]]));
const read = (name, current = true) => {
  const s = fs.readFileSync(path.join(current ? root : bench, current ? map.get(name) : name), "utf8");
  return name.endsWith(".vue") ? s.match(/<script\b[^>]*>([\s\S]*?)<\/script>/i)[1] : s;
};
const ast = s => acorn.parse(s, { ecmaVersion: "latest", sourceType: "module" });
function find(n, predicate) {
  if (!n || typeof n !== "object") return undefined;
  if (predicate(n)) return n;
  for (const v of Object.values(n)) {
    if (Array.isArray(v)) { for (const child of v) { const r = find(child, predicate); if (r) return r; } }
    else if (v?.type) { const r = find(v, predicate); if (r) return r; }
  }
}
const snippet = (s, n) => { assert(n); return s.slice(n.start, n.end); };
const prop = (obj, k) => { assert(obj); const p = obj.properties.find(x => (x.key?.name ?? x.key?.value) === k); assert(p,k); return p.value; };
const plain = x => JSON.parse(JSON.stringify(x));
function context(current, values = [8, 4], extras = {}) {
  const c = vm.createContext(extras);
  vm.runInContext("Array.range=(start,count)=>Array.from({length:count},(_,i)=>start+i);", c);
  if (current) {
    const source = fs.readFileSync(path.join(root, owner), "utf8");
    const modified = source.replace("STANDARD_DIMENSION_COUNT = 8", "STANDARD_DIMENSION_COUNT = " + values[0])
      .replace("DARK_MATTER_DIMENSION_COUNT = 4", "DARK_MATTER_DIMENSION_COUNT = " + values[1]);
    vm.runInContext(ast(modified).body.map(n => snippet(modified, n.declaration)).join("\n"), c);
  }
  return c;
}
function counts(current, values) {
  const source = read("src/core/player.js", current);
  const p = find(ast(source), n => n.type === "AssignmentExpression" && n.left.object?.name === "window" &&
    n.left.property?.name === "player").right;
  const dims = prop(p, "dimensions"), auto = prop(p, "auto"), laitela = prop(prop(p, "celestials"), "laitela");
  const nodes = [prop(dims, "antimatter"), prop(dims, "infinity"), prop(dims, "time"),
    ...["antimatterDims", "infinityDims", "timeDims"].map(k => prop(prop(auto, k), "all")), prop(laitela, "dimensions")];
  const c = context(current, values);
  return nodes.map(n => {
    // Evaluate the actual range expression, not the mapper (which depends on full player state).
    const range = n.callee.object;
    return plain(vm.runInContext(snippet(source, range), c));
  });
}
test("P1.1-01 seven persistent arrays preserve exact legacy index sequences", () => {
  const old = counts(false), current = counts(true);
  assert.deepEqual(current, old);
  assert.deepEqual(current.map(x => x.length), [8,8,8,8,8,8,4]);
});
function getter(current, file, name, values) {
  const s = read(file, current), n = find(ast(s), n => n.type === "MethodDefinition" && n.static &&
    n.key.name === name);
  return vm.runInContext("(function" + snippet(s, n.value) + ")()", context(current, values));
}
const dim = "src/core/dimensions/dimension.js", dark = "src/core/celestials/laitela/dark-matter-dimension.js";
const ab = ["antimatter", "infinity", "time"].map(f => "src/core/autobuyers/" + f + "-dimension-autobuyer.js");
test("P1.1-02 actual accessors and autobuyer getter counts match legacy", () => {
  for (const [f, method] of [[dim,"dimensionCount"],[dark,"dimensionCount"],...ab.map(f=>[f,"entryCount"])])
    assert.equal(getter(true,f,method),getter(false,f,method),f);
  const source = read(dim), c = context(true);
  vm.runInContext(snippet(source, find(ast(source), n => n.type === "ClassDeclaration")) +
    "; class StubDimension extends DimensionState { constructor(tier) { super(()=>[],tier); } };" +
    "globalThis.result=StubDimension.createAccessor().index.map(x=>x?.tier??null);", c);
  assert.deepEqual(plain(c.result), [null,1,2,3,4,5,6,7,8]);
});
const views = [
  ...["antimatter","infinity","time"].flatMap(f=>["Classic","Modern"].map(v=>
    "src/components/tabs/"+f+"-dimensions/"+v+f[0].toUpperCase()+f.slice(1)+"DimensionsTab.vue")),
  "src/components/tabs/autobuyers/AutobuyersTab.vue",
  "src/components/tabs/celestial-laitela/DarkMatterDimensionGroup.vue"
];
function viewCount(file, values) {
  const s = read(file), obj = ast(s).body.find(n=>n.type==="ExportDefaultDeclaration").declaration;
  const getter = prop(prop(obj,"computed"),"dimensionCount");
  return vm.runInContext("("+snippet(s,getter)+")()",context(true,values));
}
test("P1.1-03 eight template loops project exactly the original cardinality", () => {
  for(const file of views) {
    const old=fs.readFileSync(path.join(bench,file),"utf8"), cur=fs.readFileSync(path.join(root,map.get(file)),"utf8");
    const expected=Number(old.match(/v-for="tier in (\d+)"/)[1]);
    assert.match(cur,/v-for="tier in dimensionCount"/);
    assert.equal(viewCount(file), expected,file);
  }
});
test("P1.1-04 hypothetical smaller counts propagate in structural fragments only", () => {
  for(const values of [[6,4],[8,3],[1,1]]) {
    const [standard, special]=values;
    assert.deepEqual(counts(true,values).map(x=>x.length),[standard,standard,standard,standard,standard,standard,special]);
    assert.equal(getter(true,dim,"dimensionCount",values),standard);
    assert.equal(getter(true,dark,"dimensionCount",values),special);
    for(const f of ab)assert.equal(getter(true,f,"entryCount",values),standard);
    for(const f of views)assert.equal(viewCount(f,values),f.includes("DarkMatter")?special:standard);
  }
});

test("P1.1-05 multiplier projection arrays and loops preserve sentinel and legacy size", () => {
  for (const family of ["antimatter", "time"]) {
    const file = "src/core/secret-formula/multiplier-tab/" + family + "-dimensions.js";
    function structural(current, values) {
      const s = read(file,current), c = context(current,values), result={loops:[],arrays:[]};
      function visit(n) {
        if(!n||typeof n!=="object")return;
        if(n.type==="ForStatement"&&n.test?.operator==="<="&&n.test.left?.name==="tier"&&
          (current?n.test.right.name==="STANDARD_DIMENSION_COUNT":n.test.right.value===8))
          result.loops.push(vm.runInContext(snippet(s,n.test.right),c));
        if(n.type==="CallExpression"&&n.callee.object?.name==="Array"&&n.callee.property?.name==="repeat") {
          const a=n.arguments[1];
          if(current?a?.left?.name==="STANDARD_DIMENSION_COUNT":a?.value===9)
            result.arrays.push(vm.runInContext(snippet(s,a),c));
        }
        for(const v of Object.values(n)){if(Array.isArray(v))v.forEach(visit);else if(v?.type)visit(v);}
      }
      visit(ast(s));return result;
    }
    const old=structural(false), now=structural(true), smaller=structural(true,[6,4]);
    assert.equal(old.loops.length,family==="antimatter"?6:1);
    assert.equal(old.arrays.length,family==="antimatter"?12:1);
    assert.deepEqual(now,old);
    assert(smaller.loops.every(n=>n===6)&&smaller.arrays.every(n=>n===7));
  }
});

const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"),
  path = require("node:path"), vm = require("node:vm"), Module = require("node:module");
const root = path.resolve(__dirname, "../../..");
const key = Object.keys(process.binding("natives")).find(k => k.endsWith("/acorn/dist/acorn"));
const mod = new Module(key); mod._compile(process.binding("natives")[key], key + ".js");
function load(file) {
  const raw = fs.readFileSync(path.join(root, file), "utf8");
  const s = file.endsWith(".vue") ? raw.match(/<script\b[^>]*>([\s\S]*?)<\/script>/i)[1] : raw;
  return { s, ast: mod.exports.parse(s, { ecmaVersion: "latest", sourceType: "module" }) };
}
function find(n, check) {
  if (!n || typeof n !== "object") return;
  if (check(n)) return n;
  for (const v of Object.values(n)) {
    if (Array.isArray(v)) { for (const x of v) { const hit = find(x, check); if (hit) return hit; } }
    else if (v?.type) { const hit = find(v, check); if (hit) return hit; }
  }
}
const prop = (n, k) => n.properties.find(p => (p.key?.name ?? p.key?.value) === k);
const obj = (f, k) => find(f.ast, n => n.type === "VariableDeclarator" && n.id.name === k).init;
const vue = f => f.ast.body.find(n => n.type === "ExportDefaultDeclaration").declaration;
const compile = (f, p, c) => vm.runInContext("(function" + f.s.slice(p.value.start, p.value.end) + ")", c);
test("AUTH-01 news query is pure and handles mask boundaries", () => {
  const f = load("src/interfaz/proyecciones/core/news-ticker.js");
  const player = { news: { seen: { l: [2, 1] }, totalSeen: 9 } };
  const c = vm.createContext({ player });
  const news = vm.runInContext("(" + f.s.slice(obj(f, "NewsHandler").start, obj(f, "NewsHandler").end) + ")", c);
  const before = JSON.stringify(player);
  for (const [id, expected] of [["l1", true], ["l0", false], ["l30", false], ["l31", true],
    ["l58", false], ["l62", false], ["q1", false]]) assert.equal(news.hasSeenNews(id), expected, id);
  assert.equal(JSON.stringify(player), before);
});
test("AUTH-02 speedrun history projection does not rewrite persistent IDs", () => {
  const f = load("src/interfaz/componentes/tabs/speedrun-milestones/PreviousSpeedrunTab.vue");
  const run = Object.freeze({ records: [1], id: 99 });
  const player = { speedrun: { previousRuns: { 3: run } } };
  const fn = compile(f, prop(prop(vue(f), "computed").value, "previousRuns"), vm.createContext({ player }));
  const result = fn();
  assert.equal(result[0].id, 3); assert.equal(run.id, 99); assert.notEqual(result[0], run);
});
test("AUTH-03 only canonical option watchers persist slider values", () => {
  for (const [file, branch, pairs] of [
    ["NewsOptionsModal.vue", "news", [["adjustSliderValueRepeatBuffer", "repeatBuffer", 35],
      ["adjustSliderValueAIChance", "AIChance", .25], ["adjustSliderValueSpeed", "speed", 1.5]]],
    ["AnimationOptionsModal.vue", "animations", [["adjustSliderValue", "blobSnowflakes", 20]]]
  ]) {
    const f = load("src/interfaz/componentes/modals/options/" + file), player = { options: { [branch]: {} } };
    const c = vm.createContext({ player });
    for (const [method, key, value] of pairs) {
      const view = {};
      compile(f, prop(prop(vue(f), "methods").value, method), c).call(view, value);
      assert.equal(view[key], value); assert.equal(player.options[key], undefined);
      compile(f, prop(prop(vue(f), "watch").value, key), c).call(view, value);
      assert.equal(player.options[branch][key], value); assert.equal(player.options[key], undefined);
    }
  }
});
test("AUTH-04 inversion command retains formula and rejects unavailable, invalid or locked inputs", () => {
  const f = load("src/motor/tiempo/core/black-hole.js"), o = obj(f, "BlackHoles");
  const player = { blackHoleNegative: 1, requirementChecks: { reality: { slowestBH: .01 } } };
  const V = { isFlipped: true }, Ra = { isRunning: false };
  const c = vm.createContext({ player, V, Ra, ImaginaryUpgrade: () => ({ isLockingMechanics: true }) });
  const bh = { arePermanent: true, MAX_INVERSION_EXPONENT: prop(o, "MAX_INVERSION_EXPONENT").value.value,
    get isInversionStrengthLocked() { return compile(f, prop(o, "isInversionStrengthLocked"), c).call(this); },
    setInversionStrength: compile(f, prop(o, "setInversionStrength"), c) };
  assert.equal(bh.setInversionStrength(2), true);
  assert.equal(player.blackHoleNegative, .01); assert.equal(player.requirementChecks.reality.slowestBH, .01);
  assert.equal(bh.setInversionStrength(1), true); assert.equal(player.requirementChecks.reality.slowestBH, .1);
  for (const value of [-1, 301, 1.5, NaN, Infinity]) assert.equal(bh.setInversionStrength(value), false);
  V.isFlipped = false; assert.equal(bh.setInversionStrength(3), false); V.isFlipped = true;
  bh.arePermanent = false; assert.equal(bh.setInversionStrength(3), false); bh.arePermanent = true;
  player.requirementChecks.reality.slowestBH = 1e-300; Ra.isRunning = true;
  assert.equal(bh.setInversionStrength(3), false); assert.equal(player.blackHoleNegative, .1);
});

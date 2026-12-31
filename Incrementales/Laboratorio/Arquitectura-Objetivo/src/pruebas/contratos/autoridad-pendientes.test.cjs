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
const plain = v => JSON.parse(JSON.stringify(v));
const evalObject = (f, name, c) => {
  const o = obj(f, name);
  return vm.runInContext("(" + f.s.slice(o.start, o.end) + ")", c);
};
const automatorFile = "src/sistemas/automatizacion/ejecucion/core/automator/automator-backend.js";
const filterFile = "src/sistemas/produccion/multiplicadores/core/glyphs/auto-glyph-processor.js";
function automatorFixture() {
  const f = load(automatorFile), events = [];
  const state = { editorScript: 1, topLevelScript: 1 };
  const scripts = { 1: { id: 1, content: "wait 1s" }, 2: { id: 2, content: "wait 2s" } };
  const player = { reality: { automator: { state, scripts, constants: { a: "1" }, constantSortOrder: ["a"], type: 1 } } };
  const c = vm.createContext({ player, EventHub: { dispatch: e => events.push([e, state.editorScript]),
    ui: { dispatch: e => events.push([e, state.editorScript]) } },
    GAME_EVENT: { AUTOMATOR_SAVE_CHANGED: "save", AUTOMATOR_CONSTANT_CHANGED: "constant", AUTOMATOR_TYPE_CHANGED: "type" },
    AUTOMATOR_TYPE: { TEXT: 0, BLOCK: 1 }, Tutorial: { moveOn() {} }, TUTORIAL_STATE: { AUTOMATOR: 1 },
    AutomatorHighlighter: { clearAllHighlightedLines() {} }, BlockAutomator: { parseTextFromBlocks() { scripts[1].content = ""; } } });
  for (const file of ["src/motor/comandos/core/functional-presentation.js", "src/interfaz/proyecciones/core/functional-presentation-adapter.js"]) {
    vm.runInContext(load(file).s.replace(/^import .*;\n/gm, "").replace(/^export /gm, ""), c);
  }
  const data = evalObject(f, "AutomatorData", c);
  c.AutomatorData = data;
  const backend = evalObject(f, "AutomatorBackend", c);
  c.AutomatorBackend = backend;
  let compiled = 0, running = true, cleared = 0;
  backend._scripts = [1, 2].map(id => ({ id, compile() { compiled++; } }));
  Object.defineProperty(backend, "isOn", { get: () => running });
  backend.stop = () => { running = false; };
  backend.clearEditor = () => { cleared++; };
  backend._createDefaultScript = () => {
    scripts[1] = { id: 1, content: "" }; backend._scripts = [{ id: 1 }]; state.topLevelScript = 1;
  };
  return { backend, data, state, scripts, player, events, compiled: () => compiled, cleared: () => cleared };
}
test("PEND-01 editor selection rejects missing IDs and repairs numeric identity once", () => {
  const { data, state } = automatorFixture();
  data.undoBuffer = ["old"];
  assert.equal(data.selectEditorScript("2"), true);
  assert.equal(state.editorScript, 2);
  assert.equal(data.selectEditorScript(42), false);
  assert.equal(state.editorScript, 2);
  state.editorScript = 99;
  assert.equal(data.ensureEditorScript(), 1);
  assert.equal(data.undoBuffer.length, 0);
});
test("PEND-02 delete preserves unrelated running script, rejects absent ID, and replaces last script", () => {
  const f = automatorFixture();
  f.state.editorScript = 2; f.data.undoBuffer = ["old"];
  assert.equal(f.backend.deleteScript(99), false);
  assert.equal(f.backend.deleteScript("2"), true);
  assert.equal(f.backend.isOn, true); assert.equal(f.state.editorScript, 1);
  assert.equal(f.scripts[1].content, "wait 1s"); assert.equal(f.scripts[2], undefined);
  assert.deepEqual(f.events, [["save", 1]]); assert.equal(f.data.undoBuffer.length, 0);
  assert.equal(f.backend.deleteScript(1), true);
  assert.equal(f.backend.isOn, false); assert.equal(f.state.editorScript, 1);
  assert.equal(f.state.topLevelScript, 1); assert.equal(f.scripts[1].content, "");
  assert.equal(f.cleared(), 1); assert.deepEqual(f.events, [["save", 1], ["save", 1]]);
});
test("PEND-03 fallback preserves persisted text, recompiles, and notifies after transition", () => {
  const f = automatorFixture();
  f.backend.changeModes(1, { preserveText: true });
  assert.equal(f.scripts[1].content, "wait 1s");
  assert.equal(f.player.reality.automator.type, 0);
  assert.equal(f.compiled(), 1); assert.equal(f.data.needsRecompile, true);
  assert.deepEqual(f.events, [["type", 1]]);
  f.player.reality.automator.type = 1; f.backend.changeModes(1);
  assert.equal(f.scripts[1].content, "");
});
test("PEND-04 constants and order clear together; cache and redo owner preserve unrelated state", () => {
  const f = automatorFixture();
  f.backend.clearConstants();
  assert.deepEqual(plain(f.player.reality.automator.constants), {});
  assert.deepEqual(plain(f.player.reality.automator.constantSortOrder), []);
  assert.deepEqual(f.events, [["constant", 1]]);
  f.data.cachedErrors = [{ startLine: 4 }, { startLine: 2 }, { startLine: 7 }];
  f.data.replaceLineErrors(2, [{ startLine: 2, message: "new" }], 6);
  assert.deepEqual(plain(f.data.cachedErrors), [{ startLine: 2, message: "new" }, { startLine: 4 }]);
  f.data.replaceLineErrors(2); assert.deepEqual(plain(f.data.cachedErrors), [{ startLine: 4 }]);
  f.data.undoBuffer = ["keep"]; f.data.redoBuffer = ["discard"];
  f.data.clearRedoData(); assert.deepEqual(plain(f.data.undoBuffer), ["keep"]); assert.equal(f.data.redoBuffer.length, 0);
});
test("PEND-05 preset snapshot isolates slot, live glyph and other slots; range and name rules", () => {
  const f = load("src/sistemas/produccion/multiplicadores/core/glyphs/glyph-core.js");
  const shared = { name: "", glyphs: [] }, live = { type: "power", level: 10, strength: 1, effects: 1 };
  const player = { reality: { glyphs: { sets: [shared, shared], active: [live] } } }, calls = [];
  const c = vm.createContext({ player, EventHub: { dispatch: e => calls.push(e) }, GAME_EVENT: { GLYPH_SET_SAVE_CHANGE: "save" } });
  const g = evalObject(f, "Glyphs", c); g.active = [null, live];
  assert.equal(g.savePreset(2), false); assert.equal(g.savePreset(0), true);
  live.level = 20; assert.equal(player.reality.glyphs.sets[0].glyphs[0].level, 10);
  assert.equal(player.reality.glyphs.sets[1].glyphs.length, 0);
  assert.equal(g.savePreset(0), false);
  assert.equal(g.renamePreset("0", "a".repeat(25)), true);
  assert.equal(player.reality.glyphs.sets[0].name.length, 20); assert.equal(shared.name, "");
  assert.equal(g.deletePreset(0), true); assert.equal(g.deletePreset(0), false);
  assert.equal(live.level, 20); assert.deepEqual(calls, ["save", "save"]);
});
function filterFixture() {
  const f = load(filterFile), keys = ["power", "infinity", "replication", "time", "dilation", "effarig"];
  const types = Object.fromEntries(keys.map(key => [key, { rarity: 0, score: 0, effectCount: 0, specifiedMask: 0, effectScores: [0, 0] }]));
  const effarig = { glyphWeights: { ep: 25, repl: 25, dt: 25, eternities: 25 }, autoAdjustGlyphWeights: false };
  const player = { reality: { glyphs: { filter: { select: 0, trash: 0, simple: 0, types } }, hasCheckedFilter: true },
    celestials: { effarig }, options: { autoRealityForFilter: false } };
  const c = vm.createContext({ player, ALCHEMY_BASIC_GLYPH_TYPES: keys,
    AUTO_GLYPH_SCORE: { LOWEST_SACRIFICE: 0, EFFECT_COUNT: 1 }, AUTO_GLYPH_REJECT: { SACRIFICE: 0 } });
  const proc = evalObject(f, "AutoGlyphProcessor", c);
  const rounding = find(f.ast, n => n.type === "FunctionDeclaration" && n.id.name === "roundPreservingSum");
  const settings = obj(f, "GlyphWeightSettings");
  vm.runInContext(f.s.slice(rounding.start, rounding.end) +
    '\nconst GLYPH_WEIGHT_KEYS = ["ep","repl","dt","eternities"];\nconst GlyphWeightSettings = ' +
    f.s.slice(settings.start, settings.end) + ";", c);
  return { proc, player, effarig, keys };
}
test("PEND-06 imported filter validates shape and numbers; malformed input leaves state untouched", () => {
  const { proc, player, keys } = filterFixture();
  const text = ["1", "4", "0", ...keys.map(() => "10,-5,2,3,1/2")].join("|");
  const before = JSON.stringify(player);
  for (const invalid of ["", "1|4|0", text.replace("10,-5", ".,-5"), text.replace("1/2", "1"), "99" + text.slice(1)]) {
    assert.equal(proc.importFilterSettings(invalid), false);
    assert.equal(JSON.stringify(player), before);
  }
  assert.equal(proc.importFilterSettings(text), true);
  assert.equal(player.reality.glyphs.filter.simple, 4); assert.equal(player.reality.hasCheckedFilter, false);
  player.reality.hasCheckedFilter = true;
  assert.equal(proc.toggleAutoRealityForFilter(), true); assert.equal(player.reality.hasCheckedFilter, false);
  player.reality.hasCheckedFilter = true;
  proc.scoreMode = 1; assert.equal(player.reality.hasCheckedFilter, false);
  player.reality.hasCheckedFilter = true;
  assert.equal(proc.setSimpleEffectCount(-1), false); assert.equal(player.reality.hasCheckedFilter, true);
  assert.equal(proc.setSimpleEffectCount(3), true); assert.equal(player.reality.hasCheckedFilter, false);
});
test("PEND-07 manual glyph weights preserve old proportional rounding and reject invalid or auto-mode writes", () => {
  const { proc, effarig } = filterFixture(), keys = Object.keys(effarig.glyphWeights);
  for (const key of keys) {
    for (let value = 0; value <= 100; value++) {
      assert.equal(proc.resetWeights(), true);
      const anchor = { ...effarig.glyphWeights, [key]: 0 };
      assert.equal(proc.adjustWeight(key, value, anchor), true);
      const weights = effarig.glyphWeights, values = Object.values(weights);
      assert.equal(weights[key], value);
      assert(values.every(v => Number.isInteger(v) && v >= 0 && v <= 100));
      assert.equal(values.reduce((a, b) => a + b, 0), Math.min(100, 75 + value));
      if (value > 25) assert(Math.max(...keys.filter(k => k !== key).map(k => weights[k])) -
        Math.min(...keys.filter(k => k !== key).map(k => weights[k])) <= 1);
    }
  }
  const before = JSON.stringify(effarig.glyphWeights);
  for (const bad of [NaN, -1, 101, 1.5]) assert.equal(proc.adjustWeight("ep", bad, {}), false);
  effarig.autoAdjustGlyphWeights = true;
  assert.equal(proc.resetWeights(), false); assert.equal(proc.adjustWeight("ep", 100, {}), false);
  assert.equal(JSON.stringify(effarig.glyphWeights), before);
});
test("PEND-08 existing preferred-path setters validate and copy user selection", () => {
  const f = load("src/sistemas/progresion/desbloqueos/core/time-studies/normal-time-study.js");
  const n = find(f.ast, n => n.type === "AssignmentExpression" && n.left.property?.name === "preferredPaths");
  const player = { timestudy: { preferredPaths: [[], 0] } }, c = vm.createContext({ player, TimeStudy: {} });
  vm.runInContext(f.s.slice(n.start, n.end), c);
  const paths = c.TimeStudy.preferredPaths, input = [1, 3, 4, 77];
  paths.dimension.path = input; input[0] = 2;
  assert.deepEqual(plain(player.timestudy.preferredPaths[0]), [1, 3]);
  paths.pace.path = 5; assert.equal(player.timestudy.preferredPaths[1], 5);
  paths.pace.path = 99; assert.equal(player.timestudy.preferredPaths[1], 0);
});
test("PEND-09 credits timer override does not mutate persisted rate or other interval schedules", () => {
  const f = load("src/motor/tiempo/core/intervals.js"), calls = [], stops = [];
  const player = { options: { updateRate: 200 } }, c = vm.createContext({
    player, setInterval: (fn, ms) => { calls.push(ms); return calls.length; }, clearInterval: id => stops.push(id)
  });
  const o = obj(f, "GameIntervals");
  const intervals = vm.runInContext("(" + f.s.slice(o.start, o.end) + ")", c);
  intervals.gameLoop.start(); intervals.gameLoop.restart(33); intervals.gameLoop.restart();
  assert.deepEqual(calls, [200, 33, 200]); assert.equal(player.options.updateRate, 200);
  assert.equal(intervals.checkCloudSave.isStarted, false); assert.equal(intervals.save.isStarted, false);
});
test("PEND-10 manual reality snapshot uses same owner and inputs", () => {
  const f = load("src/sistemas/progresion/prestigio/core/reality.js"), calls = [], snapshot = {};
  const c = vm.createContext({ getRealityProps: (...args) => { calls.push(args); return snapshot; } });
  const g = evalObject(f, "GlyphSelection", c);
  g.prepareManualReality(); assert.equal(g.realityProps, snapshot); assert.deepEqual(calls, [[false, false]]);
});

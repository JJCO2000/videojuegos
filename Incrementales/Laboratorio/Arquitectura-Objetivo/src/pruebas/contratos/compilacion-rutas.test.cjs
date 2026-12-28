// P0.2: static contract for build wiring; this does not claim a successful Vue build.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "../../..");
const configDir = path.join(root, "src/adaptadores/plataforma/configuracion");
const paths = require(path.join(configDir, "build/rutas-build.cjs"));
const config = require(path.join(configDir, "vue.config.js"));

test("P0.2-01: configuration resolves the classified entry, template, and existing generated modules", () => {
  assert.equal(paths.root, root);
  for (const key of ["entry", "template", "supportedBrowsers", "firebaseConfig", "manifest", "lock", "publicDir"]) {
    assert(fs.existsSync(paths[key]), key);
    assert(path.relative(root, paths[key]).split(path.sep)[0] !== "..");
  }
  assert.equal(config.pages.index.entry, paths.entry);
  assert.equal(config.pages.index.template, paths.template);
  assert.equal(config.configureWebpack.resolve.alias["@"], paths.src);
  assert(config.configureWebpack.resolve.modules.includes(paths.dependencies));
});

test("P0.2-02: existing build hooks point to canonical targets rather than the former layout", () => {
  const pre = fs.readFileSync(path.join(configDir, "build/pre-build.js"), "utf8");
  const post = fs.readFileSync(path.join(configDir, "build/post-build.js"), "utf8");
  assert(pre.includes("paths.supportedBrowsers"));
  assert(pre.includes("paths.firebaseConfig"));
  assert(post.includes('path.join(paths.dist, "commit.json")'));
  assert(!pre.includes("../src/supported-browsers.js"));
  assert(!pre.includes("../src/core/storage/firebase-config.js"));
  assert([paths.dist, paths.steamDist].includes(config.outputDir));
});

test("P0.2-03: original manifest and lock are aligned for direct dependency declarations", () => {
  const manifest = JSON.parse(fs.readFileSync(paths.manifest));
  const lock = JSON.parse(fs.readFileSync(paths.lock));
  for (const section of ["dependencies", "devDependencies"]) {
    assert.deepEqual(manifest[section], lock.packages[""][section]);
    for (const name of Object.keys(manifest[section])) assert(lock.packages["node_modules/" + name]?.version, name);
  }
});

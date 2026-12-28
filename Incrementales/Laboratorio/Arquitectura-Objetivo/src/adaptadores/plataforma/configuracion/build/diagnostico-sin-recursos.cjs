// CI-only compiler diagnostic: temporarily omits known missing CSS resources.
// Never publishes, restores source and removes diagnostic output.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const paths = require("./rutas-build.cjs");
assert(process.env.GITHUB_ACTIONS === "true" && process.env.CI === "true" &&
  process.argv.includes("--ci-disposable"), "Only a disposable CI runner is supported");
assert(!fs.existsSync(paths.dist), "Existing build output must not be overwritten");
const file = path.join(paths.src, "interfaz/componentes/tabs/celestial-pelle/FadeAway.vue");
const original = fs.readFileSync(file);
const browserSource = fs.readFileSync(paths.supportedBrowsers);
const expected = new Set([
  "dark-bg.png", "s1-bg.svg", "snow1.png", "snow2.png", "snow3.png",
  "s2-bg.svg", "s5-bg.jpg", "stars-bg.png", "s8-bg.jpg", "s12-bg.jpg"
]);
const seen = new Set();
const text = original.toString("utf8");
const transformed = text.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, block =>
  block.replace(/url\(["']?\.\.\/\.\.\/\.\.\/\.\.\/public\/images\/([^"')]+)["']?\)/g,
    (match, name) => {
      assert(expected.has(name) && !seen.has(name), "Unexpected or duplicate CSS asset: " + name);
      assert(!fs.existsSync(path.join(paths.publicDir, "images", name)), "Resource now exists: " + name);
      seen.add(name);
      return "none";
    }));
assert.equal(seen.size, expected.size, "Expected exact diagnostic resource list");
assert.notEqual(transformed, text);
try {
  fs.writeFileSync(file, transformed);
  const env = { ...process.env };
  delete env.FIREBASE_CONFIG;
  console.log("DIAGNOSTIC ONLY: omitted " + seen.size + " CSS asset references; no playable artifact is delivered.");
  const r = spawnSync("npm", ["run", "build:release"], {
    cwd: paths.configDir, env, stdio: "inherit", timeout: 300000
  });
  if (r.error) throw r.error;
  assert.equal(r.status, 0, "Compilation diagnostic failed");
  assert(fs.existsSync(path.join(paths.dist, "index.html")), "Webpack output missing");
  console.log("DIAGNOSTIC_BUILD_OK: compiled without excluded visual resources; not a full build.");
} finally {
  fs.writeFileSync(file, original);
  fs.writeFileSync(paths.supportedBrowsers, browserSource);
  fs.rmSync(paths.dist, { recursive: true, force: true });
}
assert(fs.readFileSync(file).equals(original), "Original CSS source not restored");

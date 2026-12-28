// CI-only; all omissions are explicitly listed in the canonical catalog.
// Creates no multimedia, publishes no output and restores source after testing.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const paths = require("./rutas-build.cjs");
assert(process.env.GITHUB_ACTIONS === "true" && process.env.CI === "true" &&
  process.argv.includes("--ci-disposable"), "Only disposable CI");
assert(!fs.existsSync(paths.dist), "Refuse to overwrite existing dist");
const catalog = JSON.parse(fs.readFileSync(paths.resourceCatalog, "utf8"));
const actions = catalog.recursos.flatMap(resource => resource.referencias
  .filter(ref => ref.tratamientoDiagnostico.startsWith("omitir-"))
  .map(ref => ({ ...ref, id: resource.id })));
const byFile = new Map();
for (const action of actions) {
  assert(["omitir-css", "omitir-html"].includes(action.tratamientoDiagnostico));
  const file = path.resolve(paths.root, action.archivo);
  assert(file.startsWith(paths.src + path.sep));
  if (!byFile.has(file)) byFile.set(file, []);
  byFile.get(file).push(action);
}
const originals = new Map();
const modifications = new Map();
for (const [file, refs] of byFile) {
  const original = fs.readFileSync(file);
  originals.set(file, original);
  let content = original.toString("utf8");
  for (const ref of refs) {
    let matches = 0;
    if (ref.tratamientoDiagnostico === "omitir-css") {
      content = content.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, block =>
        block.replace(/url\(["']?([^"')]+)["']?\)/g, (whole, value) => {
          if (value !== ref.literal) return whole;
          matches++;
          return "none";
        }));
    } else {
      // Remove only the absent icon link/source tag, without removing video elements.
      content = content.replace(/<(?:link|source)\b[^>]*>/gi, tag => {
        const match = tag.match(/\b(?:href|src)="([^"]+)"/i);
        if (match?.[1] !== ref.literal) return tag;
        matches++;
        return "";
      });
    }
    assert.equal(matches, 1, "Unmatched or ambiguous catalog entry: " + ref.id);
    console.log("OMISION_TEMPORAL " + ref.id + " " + ref.archivo + " " + ref.tratamientoDiagnostico);
  }
  modifications.set(file, content);
}
const browserSource = fs.readFileSync(paths.supportedBrowsers);
try {
  for (const [file, content] of modifications) fs.writeFileSync(file, content);
  const env = { ...process.env };
  delete env.FIREBASE_CONFIG;
  const result = spawnSync("npm", ["run", "build:release"], {
    cwd: paths.configDir, env, stdio: "inherit", timeout: 300000
  });
  if (result.error) throw result.error;
  assert.equal(result.status, 0, "Build failed");
  const html = fs.readFileSync(path.join(paths.dist, "index.html"), "utf8");
  const template = modifications.get(paths.template) ?? fs.readFileSync(paths.template, "utf8");
  let styles = 0;
  for (const m of template.matchAll(/href="(stylesheets\/[^"]+\.css(?:\?[^"]*)?)"/g)) {
    const asset = m[1].split("?")[0];
    assert(html.includes(asset), "Missing template style link: " + asset);
    assert(fs.readFileSync(path.join(paths.dist, asset)).equals(fs.readFileSync(path.join(paths.publicDir, asset))), "Public stylesheet differs: " + asset);
    styles++;
  }
  assert(styles > 0, "No public styles checked");
  console.log("CATALOG_DIAGNOSTIC_OK omitted=" + actions.length + " publicStyles=" + styles);
  if (process.argv.includes("--runtime-check")) {
    const probe = spawnSync(process.execPath, [path.join(paths.src, "pruebas/integrales/p03-runtime.cjs")], {
      cwd: paths.configDir, env, stdio: "inherit", timeout: 240000
    });
    if (probe.error) throw probe.error;
    assert.equal(probe.status, 0, "P0.3 browser integration did not pass");
  }
} finally {
  for (const [file, original] of originals) fs.writeFileSync(file, original);
  fs.writeFileSync(paths.supportedBrowsers, browserSource);
  fs.rmSync(paths.dist, { recursive: true, force: true });
}
for (const [file, original] of originals) assert(fs.readFileSync(file).equals(original));
console.log("SOURCE_RESTORED");

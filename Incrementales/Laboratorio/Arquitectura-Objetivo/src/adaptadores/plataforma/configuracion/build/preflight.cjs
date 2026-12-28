// Read-only preflight; does not install dependencies, run build hooks or emit game assets.
const fs = require("node:fs");
const path = require("node:path");
const paths = require("./rutas-build.cjs");

const manifest = JSON.parse(fs.readFileSync(paths.manifest));
const lock = JSON.parse(fs.readFileSync(paths.lock));
const config = require("../vue.config.js");
const required = ["entry", "template", "supportedBrowsers", "firebaseConfig", "manifest", "lock", "publicDir"];
const layout = required.map(key => ({ key, exists: fs.existsSync(paths[key]) }));
const dependencies = Object.keys({ ...manifest.dependencies, ...manifest.devDependencies }).sort().map(name => {
  const expected = lock.packages["node_modules/" + name]?.version;
  let actual = null;
  try {
    actual = JSON.parse(fs.readFileSync(path.join(paths.dependencies, name, "package.json"), "utf8")).version;
  } catch (e) {
    if (e.code !== "ENOENT") throw e;
  }
  return { name, expected, actual, ok: Boolean(expected && expected === actual) };
});
const configMatches = config.pages.index.entry === paths.entry &&
  config.pages.index.template === paths.template &&
  config.configureWebpack.resolve.alias["@"] === paths.src &&
  config.configureWebpack.resolve.modules.includes(paths.dependencies);
// Report only literal relative resource references; not a complete browser asset crawl.
const resourceRefs = [];
function addResource(file, spec) {
  const clean = spec.split(/[?#]/)[0].trim();
  if (!clean || /^(?:[a-z]+:|\/|#)/i.test(clean)) return;
  resourceRefs.push({
    file: path.relative(paths.root, file),
    spec: clean,
    exists: fs.existsSync(path.resolve(path.dirname(file), clean))
  });
}
for (const match of fs.readFileSync(paths.template, "utf8").matchAll(/(?:href|src)="([^"]+)"/g)) {
  addResource(paths.template, match[1]);
}
function visit(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === "dist" || entry.name === "AppFiles") continue;
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) visit(file);
    else if (entry.name.endsWith(".vue")) {
      const content = fs.readFileSync(file, "utf8");
      for (const style of content.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
        for (const url of style[1].matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) {
          if (/^\.\.?(?:\/)/.test(url[1])) addResource(file, url[1]);
        }
      }
    }
  }
}
visit(paths.src);
const missingResources = resourceRefs.filter(x => !x.exists);
const report = {
  layout, configMatches, dependencies, resourceRefs, missingResources,
  missingOrDifferent: dependencies.filter(d => !d.ok).length,
  status: layout.every(x => x.exists) && configMatches && dependencies.every(x => x.ok) && missingResources.length === 0
    ? "PREFLIGHT_READY_BUILD_UNVERIFIED" : "BLOCKED"
};
console.log(JSON.stringify(report, null, 2));
if (report.status === "BLOCKED") process.exitCode = 1;

// Canonical filesystem locations for the classified laboratory source.
const path = require("node:path");
const configDir = path.resolve(__dirname, "..");
const root = path.resolve(configDir, "../../../..");
const src = path.join(root, "src");
const publicDir = path.join(src, "interfaz/componentes/public");

module.exports = Object.freeze({
  configDir,
  root,
  src,
  publicDir,
  resourceCatalog: path.join(src, "recursos/catalogo.json"),
  entry: path.join(src, "motor/simulacion/main.js"),
  template: path.join(publicDir, "index.html"),
  supportedBrowsers: path.join(src, "adaptadores/plataforma/src/supported-browsers.js"),
  firebaseConfig: path.join(src, "adaptadores/servicios/core/storage/firebase-config.js"),
  manifest: path.join(configDir, "package.json"),
  lock: path.join(configDir, "package-lock.json"),
  dependencies: path.join(configDir, "node_modules"),
  dist: path.join(configDir, "dist"),
  steamDist: path.resolve(configDir, "../AppFiles")
});

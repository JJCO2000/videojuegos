const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "../../..");
const paths = require(path.join(root, "src/adaptadores/plataforma/configuracion/build/rutas-build.cjs"));
const catalog = JSON.parse(fs.readFileSync(paths.resourceCatalog, "utf8"));
test("REC-01: canonical catalog has unique IDs, category, provenance and actual literal source references", () => {
  assert.equal(new Set(catalog.recursos.map(x => x.id)).size, catalog.recursos.length);
  for (const resource of catalog.recursos) {
    assert(["visual", "auditivo"].includes(resource.categoria));
    assert(resource.referenciaHistorica);
    assert.equal(resource.destinoPropio, null);
    for (const ref of resource.referencias) {
      const file = path.resolve(root, ref.archivo);
      assert(file.startsWith(paths.src + path.sep));
      assert(fs.readFileSync(file, "utf8").includes(ref.literal), resource.id + " " + ref.archivo);
    }
  }
});
test("REC-02: only the 13 audited compile/HTML references are eligible for explicit temporary omission", () => {
  const refs = catalog.recursos.flatMap(x => x.referencias);
  assert.equal(refs.filter(x => x.tratamientoDiagnostico === "omitir-css").length, 10);
  assert.equal(refs.filter(x => x.tratamientoDiagnostico === "omitir-html").length, 3);
  assert.equal(catalog.recursos.filter(x => x.categoria === "auditivo").flatMap(x => x.referencias).length, 6);
  assert(catalog.recursos.filter(x => x.categoria === "auditivo").every(x => x.referencias.every(y => y.tratamientoDiagnostico === "solo-inventario")));
});

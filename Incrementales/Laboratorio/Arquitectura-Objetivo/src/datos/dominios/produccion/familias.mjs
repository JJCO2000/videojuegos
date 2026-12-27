// Catálogo de familias genéricas: generales -> familia -> entidad.
import { enteroNatural, naturalExacto, idEstable, registroSimple, factorEntero } from '../../generales/validacion.mjs';
import { rango } from '../../generales/secuencias.mjs';

const validar = Object.freeze({
  tasa: v => naturalExacto(v, 'tasa'),
  costoBase: v => naturalExacto(v, 'costoBase'),
  factorCosto: v => factorEntero(v),
});
const claves = Object.keys(validar);
function parametros(datos, completos = false) {
  registroSimple(datos, 'parámetros');
  for (const k of Object.keys(datos)) {
    if (!Object.hasOwn(validar, k)) throw new TypeError('Parámetro desconocido: ' + k);
    validar[k](datos[k]);
  }
  if (completos) for (const k of claves) {
    if (!Object.hasOwn(datos, k)) throw new TypeError('Parámetro general faltante: ' + k);
  }
  return Object.freeze({ ...datos });
}
export function crearCatalogo({ generales, familias }) {
  const base = parametros(generales, true);
  if (!Array.isArray(familias)) throw new TypeError('familias debe ser un arreglo');
  const ids = new Set();
  const res = familias.map(f => {
    registroSimple(f, 'familia');
    const id = idEstable(f.id, 'familia');
    if (ids.has(id)) throw new Error('Familia repetida: ' + id);
    ids.add(id);
    const cantidad = enteroNatural(f.cantidad, 'cantidad', 10_000);
    if (cantidad === 0) throw new RangeError('La familia debe tener al menos una entidad');
    const propio = parametros(f.parametros ?? {});
    const mapa = new Map();
    if (!Array.isArray(f.excepciones ?? [])) throw new TypeError('excepciones debe ser un arreglo');
    for (const e of f.excepciones ?? []) {
      registroSimple(e, 'excepción');
      const nivel = enteroNatural(e.nivel, 'nivel', cantidad);
      if (!nivel || mapa.has(nivel)) throw new Error('Nivel inválido o excepción repetida: ' + nivel);
      mapa.set(nivel, parametros(e.parametros));
    }
    const entidades = rango(1, cantidad).map(nivel => {
      const excepcion = mapa.get(nivel) ?? {};
      const valores = {};
      const fuentes = {};
      for (const k of claves) {
        if (Object.hasOwn(excepcion, k)) {
          valores[k] = excepcion[k]; fuentes[k] = 'entidad:' + id + ':' + nivel;
        } else if (Object.hasOwn(propio, k)) {
          valores[k] = propio[k]; fuentes[k] = 'familia:' + id;
        } else {
          valores[k] = base[k]; fuentes[k] = 'general';
        }
      }
      return Object.freeze({ id: id + ':' + nivel, nivel, parametros: Object.freeze(valores), fuentes: Object.freeze(fuentes) });
    });
    return Object.freeze({ id, entidades: Object.freeze(entidades) });
  });
  return Object.freeze({ familias: Object.freeze(res) });
}

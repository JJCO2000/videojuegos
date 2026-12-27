// Sistema original. La cardinalidad viene del catálogo, no de un segundo número.
import { naturalExacto } from '../../../datos/generales/validacion.mjs';
import { produccionPorTiempo, validarResto } from '../../../formulas/dominios/produccion/tasa.mjs';
export function crearEstadoFamilia(familia) {
  return Object.freeze(familia.entidades.map(e => Object.freeze({ id: e.id, producido: 0n, resto: 0n })));
}
export function validarCorrespondencia(familia, estado) {
  if (!Array.isArray(estado) || estado.length !== familia.entidades.length) throw new Error('Cardinalidad incompatible');
  estado.forEach((u, i) => {
    if (u.id !== familia.entidades[i].id) throw new Error('Entidad incompatible: ' + u.id);
    naturalExacto(u.producido, 'producido');
    validarResto(u.resto);
  });
}
export function avanzarFamilia(familia, estado, ms) {
  validarCorrespondencia(familia, estado);
  return Object.freeze(estado.map((u, i) => {
    const paso = produccionPorTiempo(familia.entidades[i].parametros.tasa, ms, u.resto);
    return Object.freeze({ id: u.id, producido: u.producido + paso.cantidad, resto: paso.resto });
  }));
}

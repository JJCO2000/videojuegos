// Proyección original de solo lectura. Sin fórmulas de producción ni mutaciones.
import { validarCorrespondencia } from '../../sistemas/produccion/unidades/estado-unidades.mjs';
export function proyectarFamilia(familia, estado) {
  validarCorrespondencia(familia, estado);
  return Object.freeze(estado.map((u, i) => Object.freeze({
    id: u.id,
    nivel: familia.entidades[i].nivel,
    producido: u.producido.toString(),
    tasa: familia.entidades[i].parametros.tasa.toString(),
  })));
}

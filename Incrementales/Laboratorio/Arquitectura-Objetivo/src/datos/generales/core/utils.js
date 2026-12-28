// Stuff to be loaded into global before anything else

import "../../../adaptadores/plataforma/core/polyfill.js";
import "./extensions";

import "../../../adaptadores/plataforma/core/crash.js";
import "../../../motor/tiempo/core/timespan.js";
import "../../../interfaz/proyecciones/core/format.js";
import "./constants";
import "../../../formulas/generales/core/math.js";
import "../../../adaptadores/plataforma/core/async-utils.js";
import "../../../motor/comandos/core/event-hub.js";

export * from "../../../sistemas/progresion/desbloqueos/core/game-mechanics/index.js";

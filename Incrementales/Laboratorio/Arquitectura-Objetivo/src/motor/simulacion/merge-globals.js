/* eslint-disable import/newline-after-import, import/first, import/order */
function mergeIntoGlobal(object) {
  for (const key in object) {
    if (key === "default") {
      // Skip default exports
      continue;
    }
    const value = object[key];
    const existingValue = window[key];
    if (existingValue !== undefined) {
      throw `Property ${key} already exists in global context`;
    }

    window[key] = value;
  }
}

import * as Utils from "../../datos/generales/core/utils.js";
mergeIntoGlobal(Utils);

import "@/interfaz/proyecciones/core/format.js";
import "@/interfaz/proyecciones/core/presentation-adapters.js";
import "@/interfaz/proyecciones/core/functional-presentation-adapter.js";
import "@/interfaz/proyecciones/core/catalogo-dominio/index.js";

import * as GameDB from "../../datos/generales/core/secret-formula/index.js";
mergeIntoGlobal(GameDB);

// This is a list of legacy stuff, please don't add
// any more globals to the component files

import * as AutomatorBlockEditor from "@/interfaz/componentes/tabs/automator/AutomatorBlockEditor.vue";
mergeIntoGlobal(AutomatorBlockEditor);

import * as AutomatorBlocks from "@/interfaz/componentes/tabs/automator/AutomatorBlocks.vue";
mergeIntoGlobal(AutomatorBlocks);

import * as AutomatorTextEditor from "@/interfaz/componentes/tabs/automator/AutomatorTextEditor.vue";
mergeIntoGlobal(AutomatorTextEditor);

import * as PerksTab from "@/interfaz/componentes/tabs/perks/PerksTab.vue";
mergeIntoGlobal(PerksTab);

// End of legacy stuff

import * as core from "./core/globals";
mergeIntoGlobal(core);

import * as game from "./game";
mergeIntoGlobal(game);

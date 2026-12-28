import { multiplierTabTree, multiplierTabValues } from "../../../../formulas/dominios/produccion/core/secret-formula/multiplier-tab/index.js";

import { achievements } from "../../../dominios/progresion/core/secret-formula/achievements/index.js";
import { awayProgressTypes } from "../../../../interfaz/proyecciones/core/secret-formula/away-progress-types.js";
import { catchupResources } from "../../../../interfaz/proyecciones/core/secret-formula/catchup-resources.js";
import { celestials } from "../../../dominios/progresion/core/secret-formula/celestials/index.js";
import { celestialPresentationData } from "@/interfaz/proyecciones/core/secret-formula/celestials/presentation-data.js";
import { challenges } from "../../../dominios/progresion/core/secret-formula/challenges/index.js";
import { changelog } from "../../../../interfaz/proyecciones/core/secret-formula/changelog.js";
import { confirmationTypes } from "../../../../interfaz/proyecciones/core/secret-formula/confirmation-types.js";
import { credits } from "../../../../interfaz/proyecciones/core/secret-formula/credits.js";
import { discordRichPresence } from "../../../../interfaz/proyecciones/core/secret-formula/discord-rich-presence.js";
import { eternity } from "../../../dominios/progresion/core/secret-formula/eternity/index.js";
import { h2p } from "../../../../interfaz/proyecciones/core/secret-formula/h2p.js";
import { infinity } from "../../../dominios/progresion/core/secret-formula/infinity/index.js";
import { news } from "../../../../interfaz/proyecciones/core/secret-formula/news.js";
import { progressStages } from "../../../dominios/progresion/core/secret-formula/progress-checker.js";
import { reality } from "../../../dominios/progresion/core/secret-formula/reality/index.js";
import { shopPurchases } from "../../../dominios/economia/core/secret-formula/shop-purchases.js";
import { sidebarResources } from "../../../../interfaz/proyecciones/core/secret-formula/sidebar-resources.js";
import { speedrunMilestones } from "../../../dominios/progresion/core/secret-formula/speedrun-milestones.js";
import { tabNotifications } from "../../../../interfaz/proyecciones/core/secret-formula/tab-notifications.js";
import { tabs } from "../../../../interfaz/proyecciones/core/secret-formula/tabs.js";

export const GameDatabase = {
  achievements,
  awayProgressTypes,
  catchupResources,
  celestials: { ...celestials, ...celestialPresentationData },
  challenges,
  changelog,
  confirmationTypes,
  credits,
  discordRichPresence,
  eternity,
  h2p,
  infinity,
  multiplierTabTree,
  multiplierTabValues,
  news,
  progressStages,
  reality,
  sidebarResources,
  shopPurchases,
  speedrunMilestones,
  tabNotifications,
  tabs
};

window.GameDatabase = GameDatabase;

window.mapGameData = function mapGameData(gameData, mapFn) {
  const result = [];
  for (const data of gameData) {
    result[data.id] = mapFn(data);
  }
  return result;
};

window.mapGameDataToObject = function mapGameDataToObject(gameData, mapFun) {
  const array = Object.entries(gameData);
  const out = {};
  for (let idx = 0; idx < array.length; idx++) {
    out[array[idx][0]] = mapFun(array[idx][1]);
  }
  return {
    all: Object.values(out),
    ...out
  };
};

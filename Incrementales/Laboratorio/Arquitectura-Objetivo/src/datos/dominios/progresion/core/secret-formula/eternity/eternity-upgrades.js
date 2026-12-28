import { domainPresentation } from "@/motor/comandos/core/data-presentation.js";

import Decimal from "break_infinity.js";

import { DC } from "../../../../../generales/core/constants.js";

export const eternityUpgrades = {
  idMultEP: {
    id: 1,
    cost: 5,
    description: () => domainPresentation("eternity-upgrades:001:description")(),
    effect: () => Currency.eternityPoints.value.plus(1),
    formatEffect: value => domainPresentation("eternity-upgrades:002:formatEffect")(value)
  },
  idMultEternities: {
    id: 2,
    cost: 10,
    description: () => domainPresentation("eternity-upgrades:003:description")(),
    effect() {
      const log4 = Math.log4;
      const eterPreCap = Currency.eternities.value.clampMax(1e5).toNumber();
      const base = eterPreCap / 200 + 1;
      const pow = Math.log(eterPreCap * 2 + 1) / log4;
      const multPreCap = Math.pow(base, pow);
      const eterPostCap = Currency.eternities.value.sub(1e5);
      const mult1 = eterPostCap.divide(200).plus(1);
      const mult2 = eterPostCap.times(2).plus(1).log(Math.E) / log4;
      const multPostCap = mult1.times(mult2).clampMin(1);
      return multPostCap.times(multPreCap);
    },
    formatEffect: value => domainPresentation("eternity-upgrades:004:formatEffect")(value)
  },
  idMultICRecords: {
    id: 3,
    cost: 5e4,
    description: "Infinity Dimension multiplier based on sum of Infinity Challenge times",
    // The cap limits this at a lower value, but we also need an explicit cap here because very old versions have
    // allowed EC12 to make all the challenge records sum to zero (causing a division by zero here)
    effect: () => DC.D2.pow(30 / Math.clampMin(Time.infinityChallengeSum.totalSeconds, 0.1)),
    cap: DC.D2P30D0_61,
    formatEffect: value => domainPresentation("eternity-upgrades:005:formatEffect")(value)
  },
  tdMultAchs: {
    id: 4,
    cost: 1e16,
    description: "Your Achievement bonus affects Time Dimensions",
    effect: () => Achievements.power,
    formatEffect: value => domainPresentation("eternity-upgrades:006:formatEffect")(value)
  },
  tdMultTheorems: {
    id: 5,
    cost: 1e40,
    description: "Time Dimensions are multiplied by your unspent Time Theorems",
    effect: () => Decimal.max(Currency.timeTheorems.value, 1),
    formatEffect: value => domainPresentation("eternity-upgrades:007:formatEffect")(value)
  },
  tdMultRealTime: {
    id: 6,
    cost: 1e50,
    description: () => (Pelle.isDoomed
      ? "Time Dimensions are multiplied by days played in this Armageddon"
      : "Time Dimensions are multiplied by days played"
    ),
    effect: () => (Pelle.isDoomed ? 1 + Time.thisReality.totalDays : Math.max(Time.totalTimePlayed.totalDays, 1)),
    formatEffect: value => domainPresentation("eternity-upgrades:008:formatEffect")(value)
  }
};

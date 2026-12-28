import { registerDomainPresentation } from "@/motor/comandos/core/data-presentation.js";

registerDomainPresentation({
  "speedrun-milestones:001:name": {
    get name() { return `${format(5e11)} IP Upgrade`; }
  },
  "speedrun-milestones:002:description": {
    description: () => `Purchase the ${formatPercents(0.5)} stronger Galaxies upgrade`
  },
  "speedrun-milestones:003:description": {
    description: () => `Complete ${formatInt(36)} V-Achievements`
  }
});

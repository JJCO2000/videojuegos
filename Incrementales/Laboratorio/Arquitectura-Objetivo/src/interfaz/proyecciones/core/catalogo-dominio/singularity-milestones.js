import { registerDomainPresentation } from "@/motor/comandos/core/data-presentation.js";

registerDomainPresentation({
  "singularity-milestones:001:effectFormat": {
    effectFormat: x => formatX(1 + x, 2, 2)
  },
  "singularity-milestones:002:effectFormat": {
    effectFormat: x => formatX(x, 2, 2)
  },
  "singularity-milestones:003:effectFormat": {
    effectFormat: x => formatX(x, 2)
  },
  "singularity-milestones:004:effectFormat": {
    effectFormat: x => `/ ${format(1 / x, 2, 2)}`
  },
  "singularity-milestones:005:effectFormat": {
    effectFormat: x => formatX(x, 2, 0)
  },
  "singularity-milestones:006:effectFormat": {
    effectFormat: x => `/ ${format(1 / x, 2, 2)}`
  },
  "singularity-milestones:007:effectFormat": {
    effectFormat: x => formatX(POWER_DM_PER_ASCENSION + x, 1, 0)
  },
  "singularity-milestones:008:effectFormat": {
    effectFormat: x => `×${formatInt(x)}`
  },
  "singularity-milestones:009:effectFormat": {
    effectFormat: x => `Cap ${formatX(x, 2, 2)}`
  },
  "singularity-milestones:010:effectFormat": {
    effectFormat: x => (x === 0 ? "Instant" : `${formatInt(x)}s`)
  },
  "singularity-milestones:011:effectFormat": {
    effectFormat: x => formatX(x, 2, 2)
  },
  "singularity-milestones:012:effectFormat": {
    effectFormat: x => `${formatX(x)}`
  },
  "singularity-milestones:013:effectFormat": {
    effectFormat: x => `${formatPow(x, 2, 2)}`
  },
  "singularity-milestones:014:effectFormat": {
    effectFormat: x => formatX(x, 2, 2)
  },
  "singularity-milestones:015:effectFormat": {
    effectFormat: x => formatX(x, 2, 2)
  },
  "singularity-milestones:016:effectFormat": {
    effectFormat: x => `${formatX(2)} ➜ ${formatX(2 * Math.clampMin(x, 1), 2, 2)}`
  },
  "singularity-milestones:017:effectFormat": {
    effectFormat: x => formatX(x, 2, 2)
  },
  "singularity-milestones:018:effectFormat": {
    effectFormat: x => formatX(x, 2, 2)
  },
  "singularity-milestones:019:effectFormat": {
    effectFormat: x => formatX(x, 2, 2)
  },
  "singularity-milestones:020:effectFormat": {
    effectFormat: x => `${format(x, 2, 1)}/s`
  },
  "singularity-milestones:021:effectFormat": {
    effectFormat: x => formatX(x, 2, 2)
  },
  "singularity-milestones:022:effectFormat": {
    effectFormat: x => formatPow(x, 2, 3)
  },
  "singularity-milestones:023:effectFormat": {
    effectFormat: x => formatX(x, 2, 2)
  },
  "singularity-milestones:024:effectFormat": {
    effectFormat: x => formatX(Math.clampMin(x, 1), 2, 2)
  },
  "singularity-milestones:025:effectFormat": {
    effectFormat: x => formatX(x, 2, 2)
  },
  "singularity-milestones:026:effectFormat": {
    effectFormat: x => formatPow(x, 2, 3)
  },
  "singularity-milestones:027:effectFormat": {
    effectFormat: x => formatX(Math.clampMin(x, 1), 2, 2)
  }
});

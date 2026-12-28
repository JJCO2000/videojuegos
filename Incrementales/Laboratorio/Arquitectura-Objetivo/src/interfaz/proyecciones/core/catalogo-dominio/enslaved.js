import { registerDomainPresentation } from "@/motor/comandos/core/data-presentation.js";

registerDomainPresentation({
  "enslaved:001:condition": {
    condition: () => `Spent more than ${formatInt(5)} real-time hours inside the Reality without completing it;
        time outside the Reality counts for ${formatPercents(0.4)} as much. The timer starts once the
        Reality is unlocked, but accumulates continuously.`
  },
  "enslaved:002:condition": {
    condition: () => `Gained more than ${formatInt(5)} completions of Eternity Challenge 1 at once`
  },
  "enslaved:003:condition": {
    condition: () => `Entered Eternity Challenge 6 again after completing it ${formatInt(5)} times in order
        to use its cheaper Replicanti Galaxies`
  },
  "enslaved:004:condition": {
    condition: () => `Clicked the secret Time Study and gained an extra ${formatInt(100)} Time Theorems`
  }
});

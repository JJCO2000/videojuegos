import { registerDomainPresentation } from "@/motor/comandos/core/data-presentation.js";

registerDomainPresentation({
  "secret-achievements:001:description": {
    get description() { return `Save ${formatInt(100)} times without refreshing.`; }
  },
  "secret-achievements:002:description": {
    get description() {
      return `Use a "painful" notation for ${formatInt(10)} real-time minutes
      after doing an Eternity.`;
    }
  },
  "secret-achievements:003:description": {
    get description() {
      return `You have a ${formatInt(1)}/${formatInt(1e5)} chance of getting this achievement every second.`;
    }
  },
  "secret-achievements:004:description": {
    get description() { return `Buy ${formatInt(1e5)} Antimatter Galaxies in total while using emoji notation.`; }
  },
  "secret-achievements:005:description": {
    get description() {
      return `Fail Eternity Challenges ${formatInt(10)} times without refreshing.
      What are you doing with your life...`;
    }
  },
  "secret-achievements:006:description": {
    get description() { return `Set your update rate to ${formatInt(200)}ms.`; }
  },
  "secret-achievements:007:description": {
    get description() {
      return `Get a fastest infinity or eternity time of less than or equal to ${format(0.001, 3, 3)} seconds.`;
    }
  },
  "secret-achievements:008:description": {
    get description() { return `Buy single Tickspeed upgrades ${formatInt(1e5)} times.`; }
  },
  "secret-achievements:009:description": {
    get description() { return `Stare intently at the statistics tab for ${formatInt(15)} real-time minutes.`; }
  }
});

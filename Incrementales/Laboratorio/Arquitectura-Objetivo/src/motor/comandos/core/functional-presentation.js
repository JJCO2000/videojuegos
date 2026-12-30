// Neutral synchronous boundary. The adapter observes live UI state; the port stores no player or view data.
let implementation;
const operations = ["effectiveNotationIsPainful", "statisticsAreOpen", "requestGlyphWeightsPanel", "requestGlyphSidebarPanel"];
function adapter() {
  if (!implementation) throw new Error("Functional presentation adapter not registered");
  return implementation;
}
export const FunctionalPresentation = Object.freeze({
  register(provider) {
    if (implementation) throw new Error("Functional presentation adapter already registered");
    if (!provider || operations.some(key => typeof provider[key] !== "function")) {
      throw new Error("Invalid functional presentation adapter");
    }
    implementation = Object.freeze(Object.fromEntries(operations.map(key => [key, provider[key]])));
  },
  effectiveNotationIsPainful() { return adapter().effectiveNotationIsPainful(); },
  statisticsAreOpen() { return adapter().statisticsAreOpen(); },
  requestGlyphWeightsPanel() { adapter().requestGlyphWeightsPanel(); },
  requestGlyphSidebarPanel(mode) { adapter().requestGlyphSidebarPanel(mode); }
});

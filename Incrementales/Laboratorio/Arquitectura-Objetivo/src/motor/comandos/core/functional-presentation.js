// Neutral synchronous boundary. The adapter observes live UI state; the port stores no player or view data.
let implementation;
const operations = ["effectiveNotationIsPainful", "statisticsAreOpen", "requestGlyphWeightsPanel", "requestGlyphSidebarPanel", "tutorialEffectIsActive", "setTutorialActive", "advanceTutorialState", "getLastClickTime", "setLastClickTime", "isShiftDown", "automatorDraftLength", "automatorEditorIsActive", "applyAutomatorEditorText", "automatorBlockLineNumber", "saveAutomatorBlockDraft", "readAutomatorTextDraft", "scrollAutomatorToRawLine", "clearAutomatorHighlights", "clearAutomatorEditor"];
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
  requestGlyphSidebarPanel(mode) { adapter().requestGlyphSidebarPanel(mode); },
  tutorialEffectIsActive(atState) { return adapter().tutorialEffectIsActive(atState); },
  setTutorialActive(active) { adapter().setTutorialActive(active); },
  advanceTutorialState() { adapter().advanceTutorialState(); },
  getLastClickTime() { return adapter().getLastClickTime(); },
  setLastClickTime(time) { adapter().setLastClickTime(time); },
  isShiftDown() { return adapter().isShiftDown(); },
  automatorDraftLength(mode) { return adapter().automatorDraftLength(mode); },
  automatorEditorIsActive() { return adapter().automatorEditorIsActive(); },
  applyAutomatorEditorText(mode, content) { return adapter().applyAutomatorEditorText(mode, content); },
  automatorBlockLineNumber(line) { return adapter().automatorBlockLineNumber(line); },
  saveAutomatorBlockDraft() { return adapter().saveAutomatorBlockDraft(); },
  readAutomatorTextDraft() { return adapter().readAutomatorTextDraft(); },
  scrollAutomatorToRawLine(line) { return adapter().scrollAutomatorToRawLine(line); },
  clearAutomatorHighlights() { return adapter().clearAutomatorHighlights(); },
  clearAutomatorEditor(mode) { return adapter().clearAutomatorEditor(mode); }
});

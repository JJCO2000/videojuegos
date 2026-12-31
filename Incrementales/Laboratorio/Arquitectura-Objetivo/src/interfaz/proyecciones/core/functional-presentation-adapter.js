import { FunctionalPresentation } from "@/motor/comandos/core/functional-presentation.js";
import { GlyphSidebarSelection } from "@/motor/estado/core/glyph-sidebar-selection.js";

// Resolve the existing UI authorities at call time, after legacy composition, not during registration.
FunctionalPresentation.register({
  effectiveNotationIsPainful: () => Notations.current.isPainful,
  statisticsAreOpen: () => Tab.statistics.isOpen,
  requestGlyphWeightsPanel() {
    ui.view.tabs.reality.openGlyphWeights = true;
    Tab.reality.glyphs.show();
  },
  requestGlyphSidebarPanel(mode) { GlyphSidebarSelection.select(mode); },
  // View projection only: persistent state, guards and tutorial transitions stay in the motor.
  tutorialEffectIsActive: atState => ui.view.tutorialState === atState && ui.view.tutorialActive,
  setTutorialActive(active) { ui.view.tutorialActive = active; },
  advanceTutorialState() { ui.view.tutorialState++; },
  // Use the existing live UI input state; never keep another timestamp or modifier state.
  getLastClickTime: () => ui.lastClickTime,
  setLastClickTime(time) { ui.lastClickTime = time; },
  isShiftDown: () => ui.view.shiftDown,
  // Live editor projection only. Limits, history, persistence and mode transitions remain in AutomatorData/Backend.
  automatorDraftLength: mode => mode === AUTOMATOR_TYPE.TEXT
    ? AutomatorTextUI.editor?.getDoc().getValue().length ?? 0
    : BlockAutomator.parseLines(BlockAutomator.lines).join("\n").length,
  automatorEditorIsActive: () => Tabs.current._currentSubtab.name === "Automator",
  applyAutomatorEditorText(mode, content) {
    if (mode === AUTOMATOR_TYPE.TEXT) AutomatorTextUI.editor.setValue(content);
    else BlockAutomator.updateEditor(content);
  },
  automatorBlockLineNumber: line => BlockAutomator.lineNumber(line),
  saveAutomatorBlockDraft: () => BlockAutomator.parseTextFromBlocks(),
  readAutomatorTextDraft: () => AutomatorTextUI.editor.getDoc().getValue(),
  scrollAutomatorToRawLine: line => AutomatorScroller.scrollToRawLine(line),
  clearAutomatorHighlights: () => AutomatorHighlighter.clearAllHighlightedLines(),
  clearAutomatorEditor(mode) {
    if (mode === AUTOMATOR_TYPE.BLOCK) BlockAutomator.clearEditor();
    else AutomatorTextUI.clearEditor();
  }
});

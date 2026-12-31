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
  isShiftDown: () => ui.view.shiftDown
});

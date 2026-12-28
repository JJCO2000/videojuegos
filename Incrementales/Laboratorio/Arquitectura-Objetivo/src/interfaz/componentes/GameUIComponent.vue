<script>
import BackgroundAnimations from "@/interfaz/componentes/BackgroundAnimations.vue";
import ClassicUi from "@/interfaz/componentes/ui-modes/classic/ClassicUi.vue";
import GameUiComponentFixed from "@/interfaz/componentes/GameUiComponentFixed.vue";
import ModernUi from "@/interfaz/componentes/ui-modes/modern/ModernUi.vue";
import TabComponents from "@/interfaz/componentes/tabs/index.js";

import S12DesktopIcons from "@/interfaz/componentes/ui-modes/s12/DesktopIcons.vue";
import S12Ui from "@/interfaz/componentes/ui-modes/s12/S12Ui.vue";
import S12UiFixed from "@/interfaz/componentes/ui-modes/s12/S12UiFixed.vue";

export default {
  name: "GameUIComponent",
  components: {
    ...TabComponents,
    ClassicUi,
    ModernUi,
    GameUiComponentFixed,
    BackgroundAnimations,
    S12Ui,
    S12UiFixed,
    S12DesktopIcons,
  },
  computed: {
    view() {
      return this.$viewModel;
    },
    isThemeS12() {
      return this.view.theme === "S12";
    },
    uiLayout() {
      if (this.isThemeS12) return "S12Ui";
      return this.view.newUI ? "ModernUi" : "ClassicUi";
    },
    containerClass() {
      return this.view.newUI ? "new-ui" : "old-ui";
    },
    page() {
      const subtab = Tabs.current[this.$viewModel.subtab];
      return subtab.config.component;
    },
    themeCss() {
      return `stylesheets/theme-${this.view.theme}.css`;
    }
  }
};
</script>

<template>
  <div
    v-if="view.initialized"
    id="ui-container"
    :class="containerClass"
    class="ui-wrapper"
  >
    <div
      id="ui"
      class="c-game-ui"
    >
      <component :is="uiLayout">
        <component
          :is="page"
          class="c-game-tab"
        />
      </component>
      <S12DesktopIcons v-if="isThemeS12" />
      <link
        v-if="view.theme !== 'Normal'"
        type="text/css"
        rel="stylesheet"
        :href="themeCss"
      >
    </div>
    <GameUiComponentFixed v-if="!isThemeS12" />
    <BackgroundAnimations v-if="!isThemeS12" />
    <S12UiFixed v-if="isThemeS12" />
  </div>
</template>

<style scoped>
.ui-wrapper {
  display: flex;
  position: relative;
  justify-content: center;
}
</style>

<script>
import CelestialQuoteHistoryDisplay from "@/interfaz/componentes/modals/celestial-quotes/CelestialQuoteHistoryDisplay.vue";
import CelestialQuoteModal from "@/interfaz/componentes/modals/celestial-quotes/CelestialQuoteModal.vue";
import CreditsContainer from "@/interfaz/componentes/tabs/celestial-pelle/CreditsContainer.vue";
import FadeAway from "@/interfaz/componentes/tabs/celestial-pelle/FadeAway.vue";
import ModalProgressBar from "@/interfaz/componentes/modals/ModalProgressBar.vue";
import NewGame from "@/interfaz/componentes/tabs/celestial-pelle/NewGame.vue";
import PopupModal from "@/interfaz/componentes/modals/PopupModal.vue";
import SpectateGame from "@/interfaz/componentes/SpectateGame.vue";

import S12Taskbar from "./S12Taskbar";

export default {
  name: "S12UiFixed",
  components: {
    PopupModal,
    ModalProgressBar,
    CelestialQuoteModal,
    CelestialQuoteHistoryDisplay,
    FadeAway,
    CreditsContainer,
    SpectateGame,
    NewGame,
    S12Taskbar,
  },
  data() {
    return {
      ending: false
    };
  },
  computed: {
    view() {
      return this.$viewModel;
    }
  },
  methods: {
    update() {
      this.ending = GameEnd.endState >= END_STATE_MARKERS.FADE_AWAY && !GameEnd.creditsClosed;
    }
  }
};
</script>


<template>
  <span>
    <div class="c-game-ui--fixed">
      <ModalProgressBar v-if="view.modal.progressBar" />
      <CelestialQuoteModal
        v-else-if="view.quotes.current"
        :quote="view.quotes.current"
      />
      <CelestialQuoteHistoryDisplay
        v-else-if="view.quotes.history"
        :quotes="view.quotes.history"
      />
      <PopupModal
        v-else-if="view.modal.current"
        :modal="view.modal.current"
      />
      <FadeAway v-if="ending" />
      <CreditsContainer v-if="ending" />
      <NewGame v-if="ending" />
      <SpectateGame />
    </div>
    <S12Taskbar />
  </span>
</template>

<style scoped>
.c-game-ui--fixed {
  display: flex;
  width: 100%;
  height: 100%;
  position: fixed;
  top: 0;
  left: 0;
  z-index: 5;
  justify-content: center;
  pointer-events: none;
}
</style>

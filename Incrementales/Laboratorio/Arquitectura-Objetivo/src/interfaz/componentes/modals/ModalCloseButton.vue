<script>
import PrimaryButton from "@/interfaz/componentes/PrimaryButton.vue";

export default {
  name: "ModalCloseButton",
  components: {
    PrimaryButton
  }
};
</script>

<template>
  <PrimaryButton
    class="o-primary-btn--modal-close c-modal__close-btn"
    @click="emitClick"
  >
    &times;
  </PrimaryButton>
</template>

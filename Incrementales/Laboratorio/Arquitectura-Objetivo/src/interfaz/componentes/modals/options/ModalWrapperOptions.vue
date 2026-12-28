<script>
import ModalWrapper from "@/interfaz/componentes/modals/ModalWrapper.vue";

export default {
  name: "ModalWrapperOptions",
  components: {
    ModalWrapper
  }
};
</script>

<template>
  <ModalWrapper class="c-modal-options l-modal-options">
    <template #header>
      <slot name="header" />
    </template>
    <slot />
  </ModalWrapper>
</template>

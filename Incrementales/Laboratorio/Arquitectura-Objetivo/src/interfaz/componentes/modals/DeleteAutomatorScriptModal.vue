<script>
import ModalWrapperChoice from "@/interfaz/componentes/modals/ModalWrapperChoice.vue";

export default {
  name: "DeleteAutomatorScriptModal",
  components: {
    ModalWrapperChoice
  },
  props: {
    scriptID: {
      type: [String, Number],
      required: true
    }
  },
  methods: {
    handleYesClick() {
      AutomatorBackend.deleteScript(this.scriptID);
    },
  },
};
</script>

<template>
  <ModalWrapperChoice @confirm="handleYesClick">
    <template #header>
      Delete this script
    </template>
    <div class="c-modal-message__text">
      Please confirm your desire to delete this Automator script.
    </div>
    <template #confirm-text>
      Delete
    </template>
  </ModalWrapperChoice>
</template>

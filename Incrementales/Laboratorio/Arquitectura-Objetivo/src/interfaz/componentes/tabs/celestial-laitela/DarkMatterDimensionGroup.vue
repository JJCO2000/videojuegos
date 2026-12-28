<script>
import { DARK_MATTER_DIMENSION_COUNT } from "@/datos/dominios/produccion/cardinalidad-dimensiones.js";
import DarkMatterDimensionRow from "./DarkMatterDimensionRow";

export default {
  name: "DarkMatterDimensionGroup",
  computed: {
    dimensionCount: () => DARK_MATTER_DIMENSION_COUNT
  },
  components: {
    DarkMatterDimensionRow
  }
};
</script>

<template>
  <span>
    <DarkMatterDimensionRow
      v-for="tier in dimensionCount"
      :key="tier"
      :tier="tier"
    />
  </span>
</template>

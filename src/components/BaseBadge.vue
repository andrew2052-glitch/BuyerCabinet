<script setup lang="ts">
defineProps<{ tone: 'accent' | 'warning' | 'success' }>()
</script>

<template>
  <span :class="tone"><slot /></span>
</template>

<style scoped lang="scss">
span {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 7px;
  font-size: 0.875rem;
  font-weight: 650;
  white-space: nowrap;
}
.accent {
  background: var(--blue);
  color: white;
}
.warning {
  background: #fff0c8;
  color: #854700;
}
.success {
  background: #dcf7ed;
  color: #096142;
}
</style>

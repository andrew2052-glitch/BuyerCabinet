<template>
  <section class="card"><slot /></section>
</template>

<style scoped lang="scss">
.card {
  padding: var(--inset);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: white;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
</style>

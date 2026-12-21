<script setup lang="ts">
import { initialOrder as order } from '@/data/order'
import { Package } from 'lucide-vue-next'
</script>

<template>
  <header><Package aria-hidden="true" /> Кабинет покупателя</header>
  <main>
    <h1>Заявка № {{ order.number }}</h1>
    <p>{{ order.payer.name }}</p>
  </main>
</template>

<style scoped lang="scss">
header,
main {
  max-width: 1160px;
  margin: auto;
  padding: 1rem;
  font:
    1rem/1.5 system-ui,
    sans-serif;
  color: #141928;
}

header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  border-bottom: 1px solid #dfe3eb;
  font-weight: 700;

  svg {
    color: #1245ee;
  }
}
</style>

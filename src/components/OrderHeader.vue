<script setup lang="ts">
import { ChevronDown } from 'lucide-vue-next'
import type { Order } from '@/types/order'
defineProps<{ order: Order }>()
</script>

<template>
  <div>
    <h1>Заявка № {{ order.number }}</h1>
    <div class="buyer">
      <strong>{{ order.payer.name }}</strong>
      <details>
        <summary>Реквизиты <ChevronDown :size="18" aria-hidden="true" /></summary>
        <dl>
          <dt>ИНН</dt>
          <dd>{{ order.payer.inn }}</dd>
          <dt>КПП</dt>
          <dd>{{ order.payer.kpp }}</dd>
          <dt>Адрес</dt>
          <dd>{{ order.payer.address }}</dd>
          <dt>Почта</dt>
          <dd>{{ order.payer.email }}</dd>
        </dl>
      </details>
    </div>
  </div>
</template>

<style scoped lang="scss">
.buyer {
  margin-top: 6px;
  color: var(--muted);
  display: flex;
  flex-wrap: wrap;
  gap: 0 16px;
  align-items: baseline;
}
strong {
  font-weight: 550;
  font-size: clamp(1rem, 2vw, 1.25rem);
}
summary {
  color: var(--blue);
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding-block: 8px;
  font-weight: 600;
  &::-webkit-details-marker {
    display: none;
  }
  &:hover {
    color: var(--blue-hover);
  }
}
details[open] svg {
  transform: rotate(180deg);
}
dl {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 4px 16px;
  overflow-wrap: anywhere;
}
dd {
  color: var(--ink);
}
</style>

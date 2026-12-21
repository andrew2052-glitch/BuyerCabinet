<script setup lang="ts">
import { Download } from 'lucide-vue-next'
import type { Order } from '@/types/order'
import { formatMoney } from '@/utils/currency'
import BaseCard from './BaseCard.vue'
import BaseBadge from './BaseBadge.vue'

defineProps<{ order: Order; matched: number; total: number; totalKopecks: number | null }>()
const countFormat = new Intl.PluralRules('ru')
function positions(count: number) {
  switch (countFormat.select(count)) {
    case 'one':
      return 'позицию'
    case 'few':
      return 'позиции'
    default:
      return 'позиций'
  }
}
</script>

<template>
  <BaseCard aria-labelledby="invoice">
    <div class="heading">
      <h2 id="invoice">
        {{ order.invoice ? 'Счёт' : 'Предложение'
        }}<template v-if="matched"> за {{ matched }} {{ positions(matched) }}</template>
      </h2>
      <BaseBadge v-if="order.paymentStatus === 'unpaid'" tone="warning">Не оплачен</BaseBadge>
      <BaseBadge v-else-if="order.paymentStatus === 'paid'" tone="success">Оплачено</BaseBadge>
    </div>
    <div>
      <strong v-if="totalKopecks !== null">{{ formatMoney(totalKopecks) }}</strong>
      <p v-else>Сумма уточняется</p>
      <p v-if="matched && matched < total">После подбора сумма может измениться</p>
    </div>
    <div v-if="order.invoice">
      <a :href="order.invoice.url" :download="order.invoice.filename">
        <Download :size="20" aria-hidden="true" />Скачать счёт · PDF
      </a>
      <small>{{ order.invoice.note }}</small>
    </div>
    <p v-else-if="order.stage === 'ready'">Готовим обновлённый счёт</p>
    <p v-else-if="order.paymentStatus === 'notIssued'">Счёт ещё не выставлен</p>
  </BaseCard>
</template>

<style scoped lang="scss">
.heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
h2 {
  font-size: clamp(1.125rem, 2vw, 1.375rem);
}
strong {
  font-weight: 760;
  font-size: clamp(2rem, 3.6vw, 2.625rem);
  letter-spacing: -0.04em;
  line-height: 1.2;
}
p,
small {
  color: var(--muted);
}
p {
  margin-top: 4px;
  font-size: 0.9375rem;
}
a {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  background: var(--blue);
  color: white;
  border-radius: 8px;
  min-height: 48px;
  font-weight: 650;
  text-decoration: none;
  &:hover {
    background: var(--blue-hover);
  }
}
small {
  display: block;
  text-align: center;
  margin-top: 8px;
}
</style>

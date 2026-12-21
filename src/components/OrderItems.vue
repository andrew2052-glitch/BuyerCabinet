<script setup lang="ts">
import type { ItemFilter, OrderItem } from '@/types/order'
import type { summarizeOrder } from '@/utils/order'
import { formatMoney } from '@/utils/currency'
import BaseCard from './BaseCard.vue'
import BaseBadge from './BaseBadge.vue'

defineProps<{
  items: readonly OrderItem[]
  summary: ReturnType<typeof summarizeOrder>
  hasInvoice: boolean
  filter: ItemFilter
}>()
defineEmits<{ 'update:filter': [value: ItemFilter] }>()

function formatProductName(name: string) {
  return name.replace(/(\d) (мм?)(?=\s|$|,)/g, '$1\u00a0$2')
}

const filters = [
  { value: 'all', label: 'Все', count: 'totalCount' },
  { value: 'matched', label: 'Подобраны', count: 'matchedCount' },
  { value: 'pending', label: 'Ожидают подбора', count: 'pendingCount' },
] as const
</script>

<template>
  <BaseCard aria-labelledby="items-title" class="items">
    <h2 id="items-title">Состав заявки</h2>
    <div role="group" aria-label="Фильтр позиций" class="filters">
      <button
        v-for="option in filters"
        :key="option.value"
        type="button"
        :aria-pressed="filter === option.value"
        @click="$emit('update:filter', option.value)"
      >
        {{
          option.value === 'pending' && summary.pendingCount === 1
            ? 'Ожидает подбора'
            : option.label
        }}
        <span>{{ summary[option.count] }}</span>
      </button>
    </div>
    <table v-if="items.length" aria-labelledby="items-title">
      <thead>
        <tr>
          <th scope="col">Ваша заявка</th>
          <th scope="col">Предложение поставщика</th>
          <th scope="col" class="numeric">Кол-во</th>
          <th scope="col" class="numeric">Цена</th>
          <th scope="col" class="numeric">Сумма</th>
          <th scope="col">Отгрузка</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="item in items" :key="item.id">
          <th scope="row" class="full">
            <span class="label">Ваша заявка</span>{{ formatProductName(item.clientName) }}
          </th>
          <td class="full">
            <template v-if="item.status === 'matched'">
              <span class="label">Предложение поставщика</span>
              {{ formatProductName(item.supplierName) }}
              <small>{{ item.supplierSku }}</small>
            </template>
            <BaseBadge v-else tone="warning">Ожидает подбора</BaseBadge>
          </td>
          <td class="numeric">
            <span class="label">Кол-во</span>{{ item.quantity }}&nbsp;{{ item.unit }}
          </td>
          <template v-if="item.status === 'matched'">
            <td class="numeric">
              <span class="label">Цена</span>{{ formatMoney(item.unitPriceKopecks) }}
            </td>
            <td class="numeric">
              <span class="label">Сумма</span
              ><strong>{{ formatMoney(item.lineTotalKopecks) }}</strong>
            </td>
            <td class="full shipping">
              <span class="label">Отгрузка</span>{{ item.shippingEta ?? 'Срок уточняется' }}
            </td>
          </template>
          <td v-else colspan="3" class="full pending">
            Цена и срок уточняются.<template v-if="hasInvoice"> В счёт не входит.</template>
          </td>
        </tr>
      </tbody>
    </table>
    <p v-else role="status">Нет позиций с таким статусом.</p>
  </BaseCard>
</template>

<style scoped lang="scss">
.filters {
  display: flex;
  gap: 20px;
  border-bottom: 1px solid var(--border);
}
button {
  background: none;
  color: var(--muted);
  border: 0;
  border-bottom: 3px solid transparent;
  padding: 10px 6px;
  &:hover {
    color: var(--blue-hover);
  }
  &[aria-pressed='true'] {
    color: var(--blue);
    border-color: currentColor;
    font-weight: 650;
  }
}
table {
  border-collapse: collapse;
  text-align: left;
  font-size: 0.9375rem;
  line-height: 1.4;
}
th,
td {
  padding: 16px 10px;
  vertical-align: top;
  overflow-wrap: anywhere;
}
th {
  font-weight: 650;
}
thead {
  background: #f4f6fb;
  color: var(--muted);
  font-size: 0.875rem;
  th {
    padding-block: 12px;
  }
  th:first-child {
    width: 24%;
  }
  th:nth-child(2) {
    width: 29%;
  }
  th:last-child {
    width: 18%;
  }
}
tbody tr + tr {
  border-top: 1px solid var(--border);
}
.numeric {
  text-align: right;
  white-space: nowrap;
}
.shipping,
.pending,
small,
.label {
  color: var(--muted);
}
small {
  display: block;
  margin-top: 4px;
  font-size: 0.8125rem;
}
.label {
  display: none;
}
@media (max-width: 929px) {
  .items {
    background: transparent;
    border: none;
    padding: 0;
  }
  .filters {
    gap: 8px;
    justify-content: space-between;
  }
  button {
    padding: 8px 0;
    font-size: 0.875rem;
    line-height: 1.25;
    min-height: 44px;
    &:first-child {
      white-space: nowrap;
    }
    @media (max-width: 400px) {
      font-size: 0.8125rem;
    }
  }
  table {
    display: block;
  }
  thead {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  tbody {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr));
    gap: var(--gap);
  }
  tr {
    background: white;
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 16px;
    display: grid;
    grid-template-columns: auto 1fr auto;
    gap: 12px 8px;
    align-content: start;
  }
  th,
  td {
    padding: 0;
  }
  .full {
    grid-column: 1 / -1;
  }
  .label {
    display: block;
    font-weight: 400;
    font-size: 0.8125rem;
    margin-bottom: 3px;
  }
  .numeric {
    font-size: 0.875rem;
    font-weight: 550;
  }
  td:nth-child(3) {
    text-align: left;
  }
  td:nth-child(4) {
    text-align: center;
  }
  .pending,
  .shipping {
    border-top: 1px solid var(--border);
    padding-top: 10px;
    font-size: 0.875rem;
  }
}
</style>

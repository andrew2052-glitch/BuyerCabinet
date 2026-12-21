<script setup lang="ts">
import { computed } from 'vue'
import { Check } from 'lucide-vue-next'
import type { ProcessingStage } from '@/types/order'
import BaseCard from './BaseCard.vue'
import BaseBadge from './BaseBadge.vue'

const props = defineProps<{ stage: ProcessingStage; matched: number; total: number }>()
const stages = {
  received: [
    'Получена',
    'Заявка получена',
    'Скоро начнём подбор. От вас пока ничего не требуется.',
  ],
  processing: [
    'Подбор',
    'Подбираем товары',
    'Уточняем цены и сроки. От вас пока ничего не требуется.',
  ],
  ready: [
    'Предложение',
    'Предложение готово',
    'Проверьте товары, цены и сроки перед согласованием.',
  ],
  approved: [
    'Согласована',
    'Заявка согласована',
    'Состав заказа подтверждён. Сроки отгрузки указаны у товаров.',
  ],
} satisfies Record<ProcessingStage, string[]>
const current = computed(() => Object.keys(stages).indexOf(props.stage))
</script>

<template>
  <BaseCard aria-labelledby="progress">
    <div class="heading">
      <h2 id="progress">{{ stages[stage][1] }}</h2>
      <BaseBadge tone="accent">{{ matched }} из {{ total }}</BaseBadge>
    </div>
    <ol aria-label="Этапы обработки">
      <li
        v-for="(step, key, index) in stages"
        :key="key"
        :aria-current="key === stage ? 'step' : undefined"
        :class="{ done: index < current }"
      >
        <span
          ><Check v-if="index < current" :size="16" :stroke-width="3" aria-hidden="true"
        /></span>
        {{ step[0] }}
      </li>
    </ol>
    <p>
      {{
        stage === 'processing' && total - matched === 1
          ? 'Уточняем последнюю позицию. От вас пока ничего не требуется.'
          : stages[stage][2]
      }}
    </p>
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
ol {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  list-style: none;
  padding: 0;
  margin: auto 0;
}
li {
  position: relative;
  text-align: center;
  font-size: 0.875rem;
  color: var(--muted);
  span {
    display: grid;
    place-items: center;
    width: 26px;
    height: 26px;
    margin: 0 auto 10px;
    background: white;
    border: 3px solid var(--border);
    border-radius: 50%;
    position: relative;
    z-index: 1;
  }
  & + &::before {
    content: '';
    position: absolute;
    top: 12px;
    height: 3px;
    right: 50%;
    width: 100%;
    background: var(--border);
  }
  &.done,
  &[aria-current] {
    color: var(--ink);
    span {
      border-color: var(--blue);
    }
    &::before {
      background: var(--blue);
    }
  }
  &.done span {
    background: var(--blue);
    color: white;
  }
  &[aria-current] {
    font-weight: 700;
  }
}
p {
  color: var(--muted);
}
@media (max-width: 520px) {
  ol {
    grid-template-columns: 1fr;
  }
  li {
    display: flex;
    gap: 10px;
    align-items: center;
    padding: 5px 0;
    span {
      margin: 0;
      width: 22px;
      height: 22px;
    }
    & + &::before {
      left: 10px;
      top: -6px;
      height: 12px;
      width: 2px;
    }
  }
}
</style>

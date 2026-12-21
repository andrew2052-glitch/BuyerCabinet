<script setup lang="ts">
import { Package } from 'lucide-vue-next'
import { watch } from 'vue'
import { scenarios } from '@/data/scenarios'
import { useScenario } from '@/composables/useScenario'
import DemoSwitcher from '@/components/DemoSwitcher.vue'
import { useOrder } from '@/composables/useOrder'
import OrderItems from '@/components/OrderItems.vue'
import OrderHeader from '@/components/OrderHeader.vue'
import OrderProgress from '@/components/OrderProgress.vue'
import OrderSummary from '@/components/OrderSummary.vue'

const { stage, selectStage } = useScenario()
const { order, summary, filter, visibleItems } = useOrder(() => scenarios[stage.value])
watch(stage, () => {
  filter.value = 'all'
})
</script>

<template>
  <header>
    <div class="container">
      <Package aria-hidden="true" :size="30" /> Кабинет покупателя
      <DemoSwitcher :model-value="stage" @update:model-value="selectStage" />
    </div>
  </header>
  <main class="container">
    <OrderHeader :order="order" />
    <div class="overview">
      <OrderProgress
        :stage="order.stage"
        :matched="summary.matchedCount"
        :total="summary.totalCount"
      />
      <OrderSummary
        :order="order"
        :matched="summary.matchedCount"
        :total="summary.totalCount"
        :total-kopecks="summary.totalKopecks"
      />
    </div>
    <OrderItems
      v-model:filter="filter"
      :items="visibleItems"
      :has-invoice="order.invoice !== null"
      :summary="summary"
    />
  </main>
</template>

<style scoped lang="scss">
header {
  background: white;
  border-bottom: 1px solid var(--border);
  .container {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 68px;
    font-size: clamp(1.125rem, 2vw, 1.375rem);
    font-weight: 750;
    letter-spacing: -0.03em;
  }
  @media (max-width: 420px) {
    .container {
      min-height: 58px;
      font-size: clamp(0.875rem, 4.3vw, 1rem);
      gap: 6px;
    }
    svg {
      width: 22px;
    }
  }
  svg {
    color: var(--blue);
  }
}
main {
  padding-block: clamp(20px, 3vw, 40px);
}
.overview {
  display: grid;
  gap: var(--gap);
  margin-block: var(--gap);
  @media (min-width: 930px) {
    grid-template-columns: 3fr 2fr;
  }
}
</style>

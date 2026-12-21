import { computed, ref, toValue, type MaybeRefOrGetter } from 'vue'
import type { ItemFilter, Order } from '@/types/order'
import { filterItems, summarizeOrder } from '@/utils/order'

export function useOrder(source: MaybeRefOrGetter<Order>) {
  const order = computed(() => toValue(source))
  const filter = ref<ItemFilter>('all')
  const summary = computed(() => summarizeOrder(order.value.items))
  const visibleItems = computed(() => filterItems(order.value.items, filter.value))
  return { order, filter, summary, visibleItems }
}

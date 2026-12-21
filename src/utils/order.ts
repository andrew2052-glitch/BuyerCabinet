import type { ItemFilter, OrderItem } from '@/types/order'

export function summarizeOrder(items: readonly OrderItem[]) {
  let matchedCount = 0
  let sum = 0
  for (const item of items) {
    if (item.status === 'matched') {
      matchedCount++
      sum += item.lineTotalKopecks
    }
  }
  return {
    totalCount: items.length,
    matchedCount,
    pendingCount: items.length - matchedCount,
    totalKopecks: matchedCount > 0 ? sum : null,
  }
}

export function filterItems(items: readonly OrderItem[], filter: ItemFilter) {
  return filter === 'all' ? items : items.filter((item) => item.status === filter)
}

import { shallowRef } from 'vue'
import { expect, test } from 'vitest'
import source from '../../materials/order.json'
import { initialOrder } from '@/data/order'
import { useOrder } from './useOrder'
import { formatMoney } from '@/utils/currency'
import { summarizeOrder } from '@/utils/order'

test('сумма и количество совпадают с контрольными значениями заявки', () => {
  const result = summarizeOrder(initialOrder.items)
  expect(result).toEqual({
    totalCount: 10,
    matchedCount: 9,
    pendingCount: 1,
    totalKopecks: 13178600,
  })
  expect(result.totalKopecks).toBe(source.totalKopecks)
  expect(result.matchedCount).toBe(source.processedCount)
  expect(result.totalCount).toBe(source.totalCount)
})

test('фильтр меняет только видимые строки', () => {
  const { filter, visibleItems, summary } = useOrder(initialOrder)
  expect(visibleItems.value).toHaveLength(10)
  filter.value = 'pending'
  expect(visibleItems.value).toEqual([
    expect.objectContaining({ id: 10, quantity: 4, lineTotalKopecks: null }),
  ])
  expect(summary.value.totalKopecks).toBe(13178600)
  filter.value = 'matched'
  expect(visibleItems.value).toHaveLength(9)
  expect(visibleItems.value.some((item) => item.id === 10)).toBe(false)
  expect(summary.value.pendingCount).toBe(1)
})

test('при смене заявки различает неизвестную сумму и нулевую цену', () => {
  const source = shallowRef(initialOrder)
  const { summary, visibleItems } = useOrder(source)
  expect(summary.value.totalKopecks).toBe(13178600)
  source.value = {
    ...initialOrder,
    items: initialOrder.items.filter((item) => item.status === 'pending'),
  }
  expect(summary.value.totalKopecks).toBeNull()
  expect(visibleItems.value).toHaveLength(1)
  const matched = initialOrder.items.find((item) => item.status === 'matched')
  if (!matched) throw new Error('В заявке нет подобранных позиций')
  source.value = {
    ...initialOrder,
    items: [{ ...matched, unitPriceKopecks: 0, lineTotalKopecks: 0 }],
  }
  expect(summary.value.totalKopecks).toBe(0)
})

test('целые рубли выводятся без копеек, дробные — с двумя знаками', () => {
  expect(formatMoney(13178600)).toBe('131\u00a0786\u00a0₽')
  expect(formatMoney(105)).toBe('1,05\u00a0₽')
  expect(formatMoney(0)).toBe('0\u00a0₽')
})

import invoiceUrl from '../../materials/invoice-demo.pdf?url'
import source from '../../materials/order.json'
import type { Order, OrderItem } from '@/types/order'

function readItem(item: (typeof source.items)[number]): OrderItem {
  const {
    status,
    supplierName,
    supplierSku,
    unitPriceKopecks,
    lineTotalKopecks,
    shippingEta,
    ...requested
  } = item
  if (
    status === 'pending' &&
    supplierName === null &&
    supplierSku === null &&
    unitPriceKopecks === null &&
    lineTotalKopecks === null &&
    shippingEta === null
  ) {
    return {
      ...requested,
      status,
      supplierName,
      supplierSku,
      unitPriceKopecks,
      lineTotalKopecks,
      shippingEta,
    }
  }
  if (
    status === 'matched' &&
    supplierName !== null &&
    supplierSku !== null &&
    unitPriceKopecks !== null &&
    lineTotalKopecks !== null &&
    Number.isSafeInteger(unitPriceKopecks) &&
    Number.isSafeInteger(lineTotalKopecks) &&
    unitPriceKopecks * item.quantity === lineTotalKopecks
  ) {
    return {
      ...requested,
      status,
      supplierName,
      supplierSku,
      unitPriceKopecks,
      lineTotalKopecks,
      shippingEta,
    }
  }
  throw new Error(`Проверьте статус и данные позиции № ${item.id}`)
}

if (source.currency !== 'RUB' || source.paymentStatus !== 'unpaid') {
  throw new Error('Для учебного счёта ожидается неоплаченная заявка в рублях')
}

export const initialOrder: Order = {
  number: source.number,
  currency: source.currency,
  stage: 'processing',
  paymentStatus: source.paymentStatus,
  payer: source.payer,
  invoice: { ...source.invoice, url: invoiceUrl },
  items: source.items.map(readItem),
}

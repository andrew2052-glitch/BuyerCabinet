import completeInvoiceUrl from '@/assets/invoice-complete.pdf?url'
import { initialOrder } from './order'
import type { Invoice, Order, OrderItem, ProcessingStage } from '@/types/order'

const requested = initialOrder.items.map<OrderItem>(({ id, clientName, quantity, unit }) => ({
  id,
  clientName,
  quantity,
  unit,
  status: 'pending',
  supplierName: null,
  supplierSku: null,
  unitPriceKopecks: null,
  lineTotalKopecks: null,
  shippingEta: null,
}))

// Учебное предложение для десятой позиции отсутствует в исходной заявке.
const complete = initialOrder.items.map<OrderItem>((item) => {
  if (item.id !== 10) return item
  const unitPriceKopecks = 145000
  return {
    ...item,
    status: 'matched',
    supplierName: 'Тройник ПВХ для наружной канализации DN160/110, 45°',
    supplierSku: 'DEMO-010',
    unitPriceKopecks,
    lineTotalKopecks: item.quantity * unitPriceKopecks,
    shippingEta: '5-7 рабочих дней после оплаты',
  }
})

const completeInvoice: Invoice = {
  number: 'DEMO-853933-2',
  filename: 'invoice-complete.pdf',
  url: completeInvoiceUrl,
  isTraining: true,
  note: 'Учебный счёт. Не для реальных платежей.',
}

export const scenarios: Record<ProcessingStage, Order> = {
  received: {
    ...initialOrder,
    stage: 'received',
    paymentStatus: 'notIssued',
    invoice: null,
    items: requested,
  },
  processing: initialOrder,
  ready: {
    ...initialOrder,
    stage: 'ready',
    paymentStatus: 'unpaid',
    invoice: completeInvoice,
    items: complete,
  },
  approved: {
    ...initialOrder,
    stage: 'approved',
    paymentStatus: 'paid',
    invoice: completeInvoice,
    items: complete,
  },
}

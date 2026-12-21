export type ProcessingStage = 'received' | 'processing' | 'ready' | 'approved'
export type PaymentStatus = 'notIssued' | 'unpaid' | 'paid'

interface RequestedItem {
  id: number
  clientName: string
  quantity: number
  unit: string
}

export type OrderItem = RequestedItem &
  (
    | {
        status: 'matched'
        supplierName: string
        supplierSku: string
        unitPriceKopecks: number
        lineTotalKopecks: number
        shippingEta: string | null
      }
    | {
        status: 'pending'
        supplierName: null
        supplierSku: null
        unitPriceKopecks: null
        lineTotalKopecks: null
        shippingEta: null
      }
  )

export type ItemFilter = 'all' | OrderItem['status']

export interface Invoice {
  number: string
  filename: string
  url: string
  isTraining: boolean
  note: string
}

export interface Order {
  number: string
  currency: 'RUB'
  stage: ProcessingStage
  paymentStatus: PaymentStatus
  payer: {
    name: string
    inn: string
    kpp: string
    address: string
    email: string
    isFictional: boolean
    note: string
  }
  invoice: Invoice | null
  items: readonly OrderItem[]
}

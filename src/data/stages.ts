import type { ProcessingStage } from '@/types/order'

export const stages = {
  received: {
    label: 'Получена',
    title: 'Заявка получена',
    hint: 'Скоро начнём подбор. От вас пока ничего не требуется.',
  },
  processing: {
    label: 'Подбор',
    title: 'Подбираем товары',
    hint: 'Уточняем цены и сроки. От вас пока ничего не требуется.',
  },
  ready: {
    label: 'Предложение',
    title: 'Предложение готово',
    hint: 'Проверьте товары, цены и сроки перед согласованием.',
  },
  approved: {
    label: 'Согласована',
    title: 'Заявка согласована',
    hint: 'Состав заказа подтверждён. Сроки отгрузки указаны у товаров.',
  },
} satisfies Record<ProcessingStage, { label: string; title: string; hint: string }>

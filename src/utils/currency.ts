const rubles = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})

const rublesWithKopecks = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
})

export function formatMoney(kopecks: number) {
  const formatter = kopecks % 100 === 0 ? rubles : rublesWithKopecks
  return formatter.format(kopecks / 100)
}

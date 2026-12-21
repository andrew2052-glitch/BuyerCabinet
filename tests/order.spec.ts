import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'
import source from '../materials/order.json' with { type: 'json' }

async function checkInvoice(page: Page, path: string) {
  const filename = path.split('/').pop()
  const pending = page.waitForEvent('download')
  await page.getByRole('link', { name: /Скачать счёт/ }).click()
  const download = await pending
  expect(download.suggestedFilename()).toBe(filename)
  expect((await readFile(await download.path())).equals(await readFile(path))).toBe(true)
}

test('открывается заявка без горизонтальной прокрутки', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Заявка № 853933' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

test('показывает этапы и реквизиты, скачивает исходный учебный счёт', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('listitem')).toHaveCount(4)
  await expect(page.locator('[aria-current="step"]')).toHaveText('Подбор')
  await expect(page.getByText('9 из 10')).toBeVisible()
  await expect(page.getByText('131 786 ₽')).toBeVisible()
  await page.getByText('Реквизиты').click()
  const { name, inn, kpp, address, email } = source.payer
  for (const value of [name, inn, kpp, address, email]) {
    await expect(page.getByText(value, { exact: true })).toBeVisible()
  }
  await checkInvoice(page, 'materials/invoice-demo.pdf')
})

test('все позиции соответствуют заявке и предложению поставщика', async ({ page }) => {
  await page.goto('/')
  const rows = page.locator('tbody tr')
  await expect(rows).toHaveCount(source.items.length)
  const rubles = new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: 0,
  })
  for (const [index, item] of source.items.entries()) {
    const row = rows.nth(index)
    await expect(row.locator('th')).toContainText(item.clientName)
    const cells = row.locator('td')
    await expect(cells.nth(1)).toContainText(`${item.quantity} ${item.unit}`)
    if (item.status === 'pending') {
      await expect(cells.first()).toContainText('Ожидает подбора')
      await expect(row).not.toContainText('₽')
      continue
    }
    const { supplierName, supplierSku, unitPriceKopecks, lineTotalKopecks, shippingEta } = item
    if (!supplierName || !supplierSku || unitPriceKopecks === null || lineTotalKopecks === null) {
      throw new Error(`Нет данных предложения для позиции № ${item.id}`)
    }
    await expect(cells.first()).toContainText(supplierName)
    await expect(cells.first()).toContainText(supplierSku)
    await expect(cells.nth(2)).toContainText(rubles.format(unitPriceKopecks / 100))
    await expect(cells.nth(3)).toContainText(rubles.format(lineTotalKopecks / 100))
    await expect(cells.nth(4)).toContainText(shippingEta ?? 'Срок уточняется')
  }
})

test('фильтры сохраняют итог и связь товаров с исходными позициями', async ({ page }) => {
  await page.goto('/')
  const rows = page.locator('tbody tr')
  await expect(rows).toHaveCount(10)
  const pending = page.getByRole('button', { name: /Ожидает подбора/ })
  await pending.click()
  await expect(pending).toHaveAttribute('aria-pressed', 'true')
  await expect(rows).toHaveCount(1)
  await expect(rows).toContainText('Тройник DN160/110 45°')
  await expect(rows).toContainText('4 шт.')
  await expect(rows).toContainText('В счёт не входит')
  await expect(rows).not.toContainText('₽')
  await expect(page.getByText('131 786 ₽')).toBeVisible()
  await expect(page.getByText('9 из 10')).toBeVisible()
  await page.getByRole('button', { name: /Подобраны/ }).click()
  await expect(rows).toHaveCount(9)
  await page.getByRole('button', { name: /Все 10/ }).click()
  await expect(rows).toHaveCount(10)
})

test('длинные названия и суммы помещаются на границах адаптивной вёрстки', async ({
  page,
}, testInfo) => {
  await page.goto('/')
  await expect(page.locator('tbody tr')).toHaveCount(10)
  await page.evaluate(() => document.fonts.ready.then(() => true))
  for (const width of testInfo.project.name === 'mobile'
    ? [320, 375, 409, 410, 520, 521, 768]
    : [929, 930, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 })
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      String(width),
    ).toBe(true)
    expect(
      await page
        .locator('tbody th, tbody td')
        .evaluateAll((cells) =>
          cells
            .filter((cell) => cell.scrollWidth > cell.clientWidth + 1)
            .map((cell) => cell.textContent),
        ),
      String(width),
    ).toEqual([])
  }
})

test('демо меняет предложение и доступность счёта, сохраняя этап в адресе', async ({ page }) => {
  await page.goto('/?scenario=unknown')
  const demo = page.getByRole('combobox', { name: 'Демонстрационный сценарий' })
  const pdf = page.getByRole('link', { name: /Скачать счёт/ })
  const rows = page.locator('tbody tr')
  await expect(demo).toHaveValue('processing')
  await page.getByRole('button', { name: /Подобраны/ }).click()
  await demo.selectOption('received')
  await expect(page).toHaveURL(/scenario=received/)
  await expect(rows).toHaveCount(10)
  await expect(page.getByText('0 из 10')).toBeVisible()
  await expect(page.getByText('Сумма уточняется')).toBeVisible()
  await expect(page.getByText('Счёт ещё не выставлен')).toBeVisible()
  await expect(page.locator('main')).not.toContainText('₽')
  await expect(page.locator('tbody')).not.toContainText('В счёт не входит')
  await expect(pdf).toHaveCount(0)

  await demo.selectOption('ready')
  await expect(page.getByText('10 из 10')).toBeVisible()
  await expect(rows.last()).toContainText('DEMO-010')
  await expect(rows.last()).toContainText('5 800 ₽')
  await expect(page.getByText('137 586 ₽')).toBeVisible()
  await expect(page.getByText('Не оплачен', { exact: true })).toBeVisible()
  await checkInvoice(page, 'src/assets/invoice-complete.pdf')

  await demo.selectOption('approved')
  await page.reload()
  await expect(page.getByText('Оплачен', { exact: true })).toBeVisible()
  await expect(page.getByText('137 586 ₽')).toBeVisible()
  await checkInvoice(page, 'src/assets/invoice-complete.pdf')
  await page.goBack()
  await expect(demo).toHaveValue('ready')
  await page.goForward()
  await expect(demo).toHaveValue('approved')
  await demo.selectOption('processing')
  await checkInvoice(page, 'materials/invoice-demo.pdf')
  await expect(page.getByText('131 786 ₽')).toBeVisible()
  await expect(rows.last()).toContainText('Ожидает подбора')
})

test('с клавиатуры доступны реквизиты, счёт и фильтры', async ({ page }) => {
  await page.goto('/')
  const demo = page.getByRole('combobox')
  await expect(demo).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(demo).toBeFocused()
  await page.keyboard.press('Tab')
  const details = page.locator('summary')
  await expect(details).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByText('buyer@example.com')).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: /Скачать счёт/ })).toBeFocused()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Space')
  await expect(page.getByRole('button', { name: /Подобраны/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(page.locator('tbody tr')).toHaveCount(9)
})

import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'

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
  await expect(page.getByText('buyer@example.com')).toBeVisible()
  const pending = page.waitForEvent('download')
  await page.getByRole('link', { name: /Скачать счёт/ }).click()
  const download = await pending
  expect(download.suggestedFilename()).toBe('invoice-demo.pdf')
  expect(
    (await readFile(await download.path())).equals(await readFile('materials/invoice-demo.pdf')),
  ).toBe(true)
})

test('фильтры сохраняют итог и связь товаров с исходными позициями', async ({ page }) => {
  await page.goto('/')
  const rows = page.locator('tbody tr')
  await expect(rows).toHaveCount(10)
  const first = rows.first()
  for (const text of [
    'Труба НПВХ',
    'Sinikon',
    'DEMO-001',
    '8 шт.',
    '2 038 ₽',
    '16 304 ₽',
    '2-3 рабочих дня после оплаты',
  ]) {
    await expect(first).toContainText(text)
  }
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
  for (const width of testInfo.project.name === 'mobile'
    ? [320, 375, 520, 768]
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

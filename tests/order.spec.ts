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

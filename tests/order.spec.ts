import { expect, test } from '@playwright/test'

test('открывается заявка без горизонтальной прокрутки', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Заявка № 853933' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

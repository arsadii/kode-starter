import { expect, test } from '@playwright/test'

test.describe('Frontend', () => {
  test('homepage renders the marketing shell', async ({ page }) => {
    await page.goto('/')

    await expect(page).toHaveTitle(/Acme/)
    await expect(
      page.getByRole('heading', { level: 1, name: /foundation that already works/i }),
    ).toBeVisible()
    await expect(page.getByRole('link', { name: 'Get started' }).first()).toBeVisible()
    await expect(page.getByRole('link', { name: 'Pricing' }).first()).toBeVisible()
  })

  test('pricing page switches billing period', async ({ page }) => {
    await page.goto('/pricing')

    await expect(page.getByRole('heading', { level: 1 })).toContainText('Pricing')
    await expect(page.getByText('$29')).toBeVisible()

    await page.getByRole('switch', { name: 'Toggle annual billing' }).click()
    await expect(page.getByText('$24')).toBeVisible()
  })
})

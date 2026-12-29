import { expect, test } from '@playwright/test'

test.describe('Authentication', () => {
  test('redirects signed-out visitors from the dashboard to sign-in', async ({ page }) => {
    await page.goto('/dashboard')

    await expect(page).toHaveURL(/\/sign-in/)
  })

  test('renders the sign-in page', async ({ page }) => {
    await page.goto('/sign-in')

    await expect(page).toHaveURL(/\/sign-in/)
  })
})

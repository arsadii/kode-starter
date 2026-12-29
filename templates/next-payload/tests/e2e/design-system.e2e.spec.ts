import { expect, test } from '@playwright/test'

test.describe('Design system catalog', () => {
  test('renders every category and opens a dialog', async ({ page }) => {
    await page.goto('/design-system')

    await expect(
      page.getByRole('heading', { level: 1, name: /the whole surface, in one place/i }),
    ).toBeVisible()

    for (const category of [
      'Foundations',
      'Actions',
      'Forms',
      'Data display',
      'Feedback',
      'Layout',
      'Navigation',
      'Overlays',
    ]) {
      await expect(page.getByRole('heading', { level: 2, name: category, exact: true })).toBeVisible()
    }

    await expect(page.getByRole('heading', { level: 3, name: 'Buttons', exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { level: 3, name: 'Text fields', exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { level: 3, name: 'Table', exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { level: 3, name: 'Alerts', exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { level: 3, name: 'Dialog', exact: true })).toBeVisible()

    await page.getByRole('button', { name: 'Open dialog' }).click()

    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('heading', { name: 'Edit profile' })).toBeVisible()

    await dialog.getByRole('button', { name: 'Close' }).click()
    await expect(dialog).not.toBeVisible()
  })

  test('stays readable on a narrow viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await page.goto('/design-system')

    await expect(
      page.getByRole('heading', { level: 1, name: /the whole surface, in one place/i }),
    ).toBeVisible()
    await expect(
      page.getByRole('navigation', { name: 'Design system sections' }),
    ).toBeVisible()
    await expect(page.getByRole('heading', { level: 2, name: 'Actions', exact: true })).toBeVisible()
  })
})

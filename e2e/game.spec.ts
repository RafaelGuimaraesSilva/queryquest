import { expect, test } from '@playwright/test'

async function writeQuery(page: import('@playwright/test').Page, sql: string) {
  const editor = page.locator('.cm-content')
  await expect(editor).toBeVisible()
  await editor.click()
  await page.keyboard.press('Control+A')
  await page.keyboard.type(sql)
}

test('mostra a campanha com níveis e boss', async ({ page }) => {
  await page.goto('/')

  await expect(page.getByText('QueryQuest')).toBeVisible()
  await expect(page.getByText('MAPA DA JORNADA')).toBeVisible()
  await expect(page.getByText(/desafios dominados/)).toBeVisible()
  await expect(page.getByText('O Censo do Conselho').first()).toBeVisible()
  await expect(page.getByText('ARENA · DESAFIO 1')).toBeVisible()
})

test('resolve o primeiro desafio e vence o boss', async ({ page }) => {
  await page.goto('/')
  await writeQuery(page, 'SELECT name, level FROM adventurers;')
  await page.getByRole('button', { name: /conjurar/i }).click()

  await expect(page.getByText(/Feitiço perfeito/).first()).toBeVisible({ timeout: 20_000 })
  await expect(page.getByText(/VITÓRIA/)).toBeVisible()
})

test('cláusula errada gera contra-ataque e mostra o diff', async ({ page }) => {
  await page.goto('/')
  await writeQuery(page, 'SELECT name FROM adventurers WHERE level >= 2;')
  await page.getByRole('button', { name: /conjurar/i }).click()

  await expect(page.getByText(/esperado:/).first()).toBeVisible({ timeout: 20_000 })
  await expect(page.getByText('Seu HP')).toBeVisible()
})

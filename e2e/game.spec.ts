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

test('erro de sintaxe mostra a mensagem do SQLite', async ({ page }) => {
  await page.goto('/')
  await writeQuery(page, 'SELEC name FROM adventurers;')
  await page.getByRole('button', { name: /conjurar/i }).click()

  await expect(page.getByRole('alert')).toContainText(/syntax error/i, {
    timeout: 20_000,
  })
})

test('pedir dica custa HP e revela a dica', async ({ page }) => {
  await page.goto('/')
  const playerHp = page.getByRole('progressbar', { name: 'Seu HP' })
  await expect(playerHp).toHaveAttribute('aria-valuenow', '100')

  await page.getByRole('button', { name: /pedir dica/i }).click()

  await expect(playerHp).toHaveAttribute('aria-valuenow', '85')
  await expect(page.locator('#challenge-hint')).toContainText(
    /SELECT name, level FROM adventurers/,
  )
})

test('resolver o primeiro desafio libera o proximo', async ({ page }) => {
  await page.goto('/')
  await writeQuery(page, 'SELECT name, level FROM adventurers;')
  await page.getByRole('button', { name: /conjurar/i }).click()

  const next = page.getByRole('button', { name: /pr.ximo desafio/i })
  await expect(next).toBeVisible({ timeout: 20_000 })
  await next.click()

  await expect(page.getByRole('heading', { name: /Veteranos/i })).toBeVisible()
  await expect(page.getByText('ARENA · DESAFIO 2')).toBeVisible()
})

test('boss rush comeca zerado e pode ser abortado', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /boss rush/i }).click()

  await expect(page.getByText(/^BOSS RUSH · 0\/18$/)).toBeVisible()
  await page.getByRole('button', { name: /abortar/i }).click()

  await expect(page.getByRole('button', { name: /boss rush/i })).toBeVisible()
})

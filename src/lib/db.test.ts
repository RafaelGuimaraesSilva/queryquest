import { describe, expect, it } from 'vitest'
import { getDb, preloadDb, runQuery } from './db'

describe('runQuery', () => {
  it('devolve colunas e linhas de uma query válida', async () => {
    const result = await runQuery('SELECT name, level FROM adventurers ORDER BY id;')

    expect(result.columns).toEqual(['name', 'level'])
    expect(result.values).toHaveLength(5)
    expect(result.values[0]).toEqual(['Lyra', 7])
  })

  it('respeita a ordem definida no ORDER BY', async () => {
    const result = await runQuery('SELECT name FROM adventurers ORDER BY gold DESC;')

    expect(result.values.map((row) => row[0])).toEqual([
      'Lyra',
      'Mira',
      'Sora',
      'Kael',
      'Thorne',
    ])
  })

  it('devolve o último resultado de múltiplos statements', async () => {
    const result = await runQuery('SELECT 1; SELECT 2;')

    expect(result.columns).toEqual(['2'])
    expect(result.values).toEqual([[2]])
  })

  it('devolve resultado vazio quando a query não tem linhas', async () => {
    const result = await runQuery('SELECT name FROM adventurers WHERE level > 99;')

    expect(result).toEqual({ columns: [], values: [] })
  })

  it('rejeita query vazia com mensagem amigável', async () => {
    await expect(runQuery('   ')).rejects.toThrow('O grimório está em branco')
  })

  it('rejeita query inválida com o erro do SQLite', async () => {
    await expect(runQuery('SELECT * FROM tabela_inexistente;')).rejects.toThrow(
      /no such table/i,
    )
  })

  it('rejeita sintaxe inválida', async () => {
    await expect(runQuery('SELEKT name FROM adventurers;')).rejects.toThrow()
  })
})

describe('getDb', () => {
  it('reaproveita a mesma instância do banco', async () => {
    const first = await getDb()
    const second = await getDb()

    expect(second).toBe(first)
  })
})

describe('preloadDb', () => {
  it('aquece o banco sem rejeitar', async () => {
    await expect(preloadDb()).resolves.toBeUndefined()
  })

  it('deixa a instância pronta para a primeira query', async () => {
    await preloadDb()

    const result = await runQuery('SELECT COUNT(*) AS total FROM adventurers;')

    expect(result.values).toEqual([[5]])
  })
})

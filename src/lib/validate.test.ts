import { describe, expect, it } from 'vitest'
import type { QueryResult } from './db'
import { compareResults } from './validate'

function result(columns: string[], values: QueryResult['values']): QueryResult {
  return { columns, values }
}

describe('compareResults', () => {
  it('aceita resultados idênticos', () => {
    const actual = result(['name', 'level'], [['Lyra', 7], ['Kael', 4]])
    const expected = result(['name', 'level'], [['Lyra', 7], ['Kael', 4]])

    expect(compareResults(actual, expected)).toEqual({ ok: true })
  })

  it('ignora a ordem das linhas por padrão', () => {
    const actual = result(['name'], [['Kael'], ['Lyra']])
    const expected = result(['name'], [['Lyra'], ['Kael']])

    expect(compareResults(actual, expected)).toEqual({ ok: true })
  })

  it('acusa a ordem quando orderMatters é true', () => {
    const actual = result(['name'], [['Kael'], ['Lyra']])
    const expected = result(['name'], [['Lyra'], ['Kael']])
    const verdict = compareResults(actual, expected, true)

    expect(verdict).toMatchObject({
      ok: false,
      kind: 'order',
      expectedRows: 2,
      actualRows: 2,
    })
  })

  it('aceita a mesma ordem quando orderMatters é true', () => {
    const actual = result(['name', 'gold'], [['Lyra', 320], ['Mira', 210]])
    const expected = result(['name', 'gold'], [['Lyra', 320], ['Mira', 210]])

    expect(compareResults(actual, expected, true)).toEqual({ ok: true })
  })

  it('acusa quantidade de colunas diferente antes das linhas', () => {
    const actual = result(['name'], [['Lyra']])
    const expected = result(['name', 'level'], [['Lyra', 7]])
    const verdict = compareResults(actual, expected)

    expect(verdict).toMatchObject({
      ok: false,
      kind: 'columns',
      expectedRows: 1,
      actualRows: 1,
    })
    if (!verdict.ok) expect(verdict.message).toContain('coluna')
  })

  it('acusa quantidade de linhas diferente', () => {
    const actual = result(['name'], [['Lyra']])
    const expected = result(['name'], [['Lyra'], ['Kael']])
    const verdict = compareResults(actual, expected)

    expect(verdict).toMatchObject({
      ok: false,
      kind: 'rows',
      expectedRows: 2,
      actualRows: 1,
    })
    if (!verdict.ok) expect(verdict.message).toContain('linha')
  })

  it('acusa valores diferentes com o mesmo formato', () => {
    const actual = result(['name'], [['Kael']])
    const expected = result(['name'], [['Lyra']])
    const verdict = compareResults(actual, expected)

    expect(verdict).toMatchObject({ ok: false, kind: 'rows' })
  })

  it('trata null como valor comparável', () => {
    const actual = result(['name'], [[null]])
    const expected = result(['name'], [['∅']])

    expect(compareResults(actual, expected)).toEqual({ ok: true })
  })

  it('distingue null de string vazia', () => {
    const actual = result(['name'], [['']])
    const expected = result(['name'], [[null]])
    const verdict = compareResults(actual, expected)

    expect(verdict).toMatchObject({ ok: false, kind: 'rows' })
  })
})

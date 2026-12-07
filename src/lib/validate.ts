import type { Cell, QueryResult } from './db'

export type Verdict =
  | { ok: true }
  | {
      ok: false
      kind: 'columns' | 'order' | 'rows'
      message: string
      expectedRows: number
      actualRows: number
    }

function normalize(cell: Cell): string {
  if (cell === null) return '∅'
  return String(cell)
}

function rowKey(row: Cell[]): string {
  return row.map(normalize).join('\u0000')
}

function sorted(rows: Cell[][]): Cell[][] {
  return [...rows].sort((a, b) => rowKey(a).localeCompare(rowKey(b)))
}

export function compareResults(
  actual: QueryResult,
  expected: QueryResult,
  orderMatters = false,
): Verdict {
  const base = { expectedRows: expected.values.length, actualRows: actual.values.length }

  if (actual.columns.length !== expected.columns.length) {
    return {
      ok: false,
      kind: 'columns',
      message: `Esperado ${expected.columns.length} coluna(s) (${expected.columns.join(', ')}), mas vieram ${actual.columns.length} (${actual.columns.join(', ')}).`,
      ...base,
    }
  }

  if (actual.values.length !== expected.values.length) {
    return {
      ok: false,
      kind: 'rows',
      message: `Esperado ${expected.values.length} linha(s), mas vieram ${actual.values.length}.`,
      ...base,
    }
  }

  const expectedRows = orderMatters ? expected.values : sorted(expected.values)
  const actualRows = orderMatters ? actual.values : sorted(actual.values)

  for (let i = 0; i < expectedRows.length; i++) {
    if (rowKey(expectedRows[i]) !== rowKey(actualRows[i])) {
      const unorderedMatch = rowKey(sorted(actual.values)[i]) === rowKey(sorted(expected.values)[i])
      if (!orderMatters && unorderedMatch) continue
      if (orderMatters && unorderedMatch) {
        return {
          ok: false,
          kind: 'order',
          message: 'As linhas estão certas, mas a ordem não. Lembre do ORDER BY.',
          ...base,
        }
      }
      return {
        ok: false,
        kind: 'rows',
        message: 'Os valores não batem com o esperado. Revise as colunas e os filtros.',
        ...base,
      }
    }
  }

  return { ok: true }
}

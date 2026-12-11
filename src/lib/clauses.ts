/**
 * Quebra uma query SQL em cláusulas canônicas e compara com a solução,
 * para o Boss Battle dar dano por cláusula certa e contra-ataque por errada.
 * Tudo é puro e testável; o SQLite continua sendo a fonte da verdade final.
 */

export type ClauseType =
  | 'SELECT'
  | 'FROM'
  | 'JOIN'
  | 'WHERE'
  | 'GROUP BY'
  | 'HAVING'
  | 'ORDER BY'
  | 'LIMIT'
  | 'UNION'

export interface ParsedClause {
  type: ClauseType
  body: string
}

export type ClauseStatus = 'hit' | 'wrong' | 'missing'

export interface ClauseCheck {
  type: ClauseType
  status: ClauseStatus
  expected: string
  actual: string | null
}

export interface ClauseEvaluation {
  checks: ClauseCheck[]
  hits: number
  wrongs: number
  missing: number
}

const CLAUSE_PATTERNS: Array<{ type: ClauseType; pattern: RegExp }> = [
  { type: 'SELECT', pattern: /^SELECT\b/i },
  { type: 'FROM', pattern: /^FROM\b/i },
  { type: 'JOIN', pattern: /^(LEFT|RIGHT|INNER|OUTER|CROSS|NATURAL)?\s*JOIN\b/i },
  { type: 'WHERE', pattern: /^WHERE\b/i },
  { type: 'GROUP BY', pattern: /^GROUP\s+BY\b/i },
  { type: 'HAVING', pattern: /^HAVING\b/i },
  { type: 'ORDER BY', pattern: /^ORDER\s+BY\b/i },
  { type: 'LIMIT', pattern: /^LIMIT\b/i },
  { type: 'UNION', pattern: /^UNION\b/i },
]

function stripComments(query: string): string {
  return query.replace(/--[^\n]*/g, ' ').replace(/\/\*[\s\S]*?\*\//g, ' ')
}

interface ClauseStart {
  type: ClauseType
  index: number
  length: number
}

/** Acha keywords de nível superior, ignorando strings e parênteses (subqueries). */
function findClauseStarts(query: string): ClauseStart[] {
  const starts: ClauseStart[] = []
  let depth = 0
  let quote: string | null = null

  for (let i = 0; i < query.length; i++) {
    const char = query[i]

    if (quote) {
      if (char === quote) quote = null
      continue
    }
    if (char === "'" || char === '"' || char === '`') {
      quote = char
      continue
    }
    if (char === '(') {
      depth++
      continue
    }
    if (char === ')') {
      depth = Math.max(0, depth - 1)
      continue
    }
    if (depth !== 0 || !/[A-Za-z]/.test(char)) continue
    if (i > 0 && /[A-Za-z0-9_]/.test(query[i - 1])) continue

    const rest = query.slice(i)
    for (const { type, pattern } of CLAUSE_PATTERNS) {
      const match = rest.match(pattern)
      if (match && match.index === 0) {
        starts.push({ type, index: i, length: match[0].length })
        i += match[0].length - 1
        break
      }
    }
  }
  return starts
}

/**
 * Em queries com `WITH`, as CTEs vivem entre parênteses e o bloco principal é o
 * primeiro `SELECT` de nível superior. Cortamos as CTEs para avaliar só o
 * resultado final; se não houver como distinguir, devolvemos a query inteira.
 */
function stripLeadingCtes(query: string): string {
  if (!/^\s*WITH\b/i.test(query)) return query
  const main = findClauseStarts(query).find((start) => start.type === 'SELECT')
  return main ? query.slice(main.index) : query
}

export function parseClauses(query: string): ParsedClause[] {
  const cleaned = stripLeadingCtes(stripComments(query))
  const starts = findClauseStarts(cleaned)
  return starts.map((start, i) => {
    const end = starts[i + 1]?.index ?? cleaned.length
    return {
      type: start.type,
      body: cleaned.slice(start.index + start.length, end).trim(),
    }
  })
}

function normalizeSpaces(value: string): string {
  return value
    .toLowerCase()
    .replace(/[`"']/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/;$/, '')
    .replace(/\s*([(),=<>!+*/.])\s*/g, '$1')
    .replace(/\s*-\s*/g, '-')
}

/** `a.id = b.a_id` e `b.a_id = a.id` viram a mesma coisa. */
function normalizeEquality(value: string): string {
  return value.replace(
    /([a-z0-9_.()]+)\s*=\s*([a-z0-9_.()]+)/gi,
    (_, left: string, right: string) => {
      const sides = [left.toLowerCase(), right.toLowerCase()].sort()
      return `${sides[0]}=${sides[1]}`
    },
  )
}

function splitTopLevel(value: string, separator: string): string[] {
  const parts: string[] = []
  let depth = 0
  let current = ''
  for (const char of value) {
    if (char === '(') depth++
    if (char === ')') depth--
    if (char === separator && depth === 0) {
      parts.push(current)
      current = ''
    } else {
      current += char
    }
  }
  parts.push(current)
  return parts.map((part) => part.trim()).filter(Boolean)
}

function normalizeSelect(body: string): string {
  return splitTopLevel(body, ',')
    .map((column) => column.replace(/\s+as\s+[a-z0-9_]+$/i, '').trim())
    .sort()
    .join(',')
}

export function normalizeClause(type: ClauseType, body: string): string {
  let value = normalizeSpaces(body)
  if (type === 'SELECT') return normalizeSelect(value)
  if (type === 'JOIN' || type === 'WHERE' || type === 'HAVING') {
    value = normalizeEquality(value)
  }
  return value
}

function tokens(value: string): Set<string> {
  return new Set(value.match(/[a-z_][a-z0-9_]*|\d+|[<>=!]+|[(),.*]/g) ?? [])
}

function jaccard(a: string, b: string): number {
  const setA = tokens(a)
  const setB = tokens(b)
  if (setA.size === 0 && setB.size === 0) return 1
  let intersection = 0
  for (const token of setA) if (setB.has(token)) intersection++
  const union = setA.size + setB.size - intersection
  return union === 0 ? 1 : intersection / union
}

export function clauseMatches(
  type: ClauseType,
  expected: string,
  actual: string,
): boolean {
  const normalizedExpected = normalizeClause(type, expected)
  const normalizedActual = normalizeClause(type, actual)
  if (normalizedExpected === normalizedActual) return true

  if (type === 'SELECT') {
    const expectedSet = new Set(normalizedExpected.split(','))
    const actualSet = new Set(normalizedActual.split(','))
    if (
      expectedSet.size === actualSet.size &&
      [...expectedSet].every((column) => actualSet.has(column))
    ) {
      return true
    }
  }

  return jaccard(normalizedExpected, normalizedActual) >= 0.72
}

export function evaluateClauses(
  playerQuery: string,
  solution: string,
): ClauseEvaluation {
  const expected = parseClauses(solution)
  const actual = parseClauses(playerQuery)
  const used = new Set<number>()
  const checks: ClauseCheck[] = []

  for (const clause of expected) {
    const index = actual.findIndex(
      (candidate, i) => !used.has(i) && candidate.type === clause.type,
    )
    if (index === -1) {
      checks.push({
        type: clause.type,
        status: 'missing',
        expected: clause.body,
        actual: null,
      })
      continue
    }
    used.add(index)
    const candidate = actual[index]
    checks.push({
      type: clause.type,
      status: clauseMatches(clause.type, clause.body, candidate.body)
        ? 'hit'
        : 'wrong',
      expected: clause.body,
      actual: candidate.body,
    })
  }

  // Cláusulas escritas a mais também contam como erro.
  actual.forEach((candidate, i) => {
    if (used.has(i)) return
    checks.push({
      type: candidate.type,
      status: 'wrong',
      expected: '(nenhuma)',
      actual: candidate.body,
    })
  })

  return {
    checks,
    hits: checks.filter((check) => check.status === 'hit').length,
    wrongs: checks.filter((check) => check.status === 'wrong').length,
    missing: checks.filter((check) => check.status === 'missing').length,
  }
}

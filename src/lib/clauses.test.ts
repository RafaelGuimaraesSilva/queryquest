import { describe, expect, it } from 'vitest'
import {
  clauseMatches,
  evaluateClauses,
  parseClauses,
} from './clauses'

describe('parseClauses', () => {
  it('quebra uma query em cláusulas na ordem', () => {
    const clauses = parseClauses(
      'SELECT name, level FROM adventurers WHERE level >= 5 ORDER BY level DESC LIMIT 2;',
    )

    expect(clauses.map((clause) => clause.type)).toEqual([
      'SELECT',
      'FROM',
      'WHERE',
      'ORDER BY',
      'LIMIT',
    ])
    expect(clauses[0].body).toBe('name, level')
    expect(clauses[2].body).toBe('level >= 5')
  })

  it('trata cada JOIN como uma cláusula', () => {
    const clauses = parseClauses(
      'SELECT a.name, q.title FROM adventurers a JOIN quests q ON q.adventurer_id = a.id JOIN items i ON i.quest_id = q.id;',
    )

    expect(clauses.filter((clause) => clause.type === 'JOIN')).toHaveLength(2)
  })

  it('ignora keywords dentro de subqueries e strings', () => {
    const clauses = parseClauses(
      "SELECT title FROM quests WHERE reward > (SELECT AVG(reward) FROM quests) AND title <> 'FROM WHERE';",
    )

    expect(clauses.map((clause) => clause.type)).toEqual(['SELECT', 'FROM', 'WHERE'])
  })

  it('ignora comentários', () => {
    const clauses = parseClauses(
      'SELECT name -- comentário FROM nada\nFROM adventurers /* WHERE fake */ WHERE level > 1;',
    )

    expect(clauses.map((clause) => clause.type)).toEqual(['SELECT', 'FROM', 'WHERE'])
  })

  it('avalia só o SELECT final em queries com CTE', () => {
    const clauses = parseClauses(
      'WITH ricos AS (SELECT * FROM adventurers WHERE level > 10) SELECT name FROM ricos;',
    )

    expect(clauses.map((clause) => clause.type)).toEqual(['SELECT', 'FROM'])
    expect(clauses[0].body).toBe('name')
  })

  it('separa as duas partes de um UNION [ALL]', () => {
    const clauses = parseClauses(
      'SELECT name FROM adventurers UNION ALL SELECT name FROM bosses;',
    )

    expect(clauses.map((clause) => clause.type)).toEqual([
      'SELECT',
      'FROM',
      'UNION',
      'SELECT',
      'FROM',
    ])
    expect(clauses[2].body).toBe('ALL')
  })
})

describe('clauseMatches', () => {
  it('aceita a ordem dos lados de uma igualdade invertida', () => {
    expect(
      clauseMatches('JOIN', 'quests ON quests.adventurer_id = adventurers.id', 'quests ON adventurers.id = quests.adventurer_id'),
    ).toBe(true)
  })

  it('aceita colunas em outra ordem no SELECT', () => {
    expect(clauseMatches('SELECT', 'name, level', 'level, name')).toBe(true)
  })

  it('tolera alias cosmético no SELECT', () => {
    expect(
      clauseMatches('SELECT', 'adventurers.name, SUM(quests.reward) AS total', 'adventurers.name, sum(quests.reward)'),
    ).toBe(true)
  })

  it('rejeita cláusulas diferentes', () => {
    expect(clauseMatches('WHERE', 'level >= 5', 'level >= 2')).toBe(false)
    expect(clauseMatches('FROM', 'adventurers', 'quests')).toBe(false)
  })
})

describe('evaluateClauses', () => {
  const solution = 'SELECT name, level FROM adventurers WHERE level >= 5 ORDER BY level DESC;'

  it('marca todas as cláusulas da solução como acerto', () => {
    const evaluation = evaluateClauses(solution, solution)

    expect(evaluation).toMatchObject({ hits: 4, wrongs: 0, missing: 0 })
  })

  it('conta cláusulas faltando', () => {
    const evaluation = evaluateClauses('SELECT name, level FROM adventurers;', solution)

    expect(evaluation.missing).toBe(2)
    expect(evaluation.hits).toBe(2)
  })

  it('conta cláusula errada quando o tipo existe mas o conteúdo não bate', () => {
    const evaluation = evaluateClauses(
      'SELECT name, level FROM adventurers WHERE level >= 2 ORDER BY level DESC;',
      solution,
    )

    expect(evaluation.wrongs).toBe(1)
    expect(evaluation.checks.find((check) => check.type === 'WHERE')?.status).toBe('wrong')
  })

  it('conta cláusula extra como erro', () => {
    const evaluation = evaluateClauses(
      `${solution.replace(';', '')} LIMIT 2;`,
      solution,
    )

    expect(evaluation.wrongs).toBe(1)
    expect(evaluation.checks.at(-1)).toMatchObject({ type: 'LIMIT', status: 'wrong' })
  })

  it('não explode com query vazia', () => {
    const evaluation = evaluateClauses('', solution)

    expect(evaluation.hits).toBe(0)
    expect(evaluation.missing).toBe(4)
  })

  it('trata a query com CTE pelo SELECT final da solução', () => {
    const cteSolution = 'SELECT name, level FROM ricos WHERE level >= 5 ORDER BY level DESC;'
    const evaluation = evaluateClauses(
      `WITH ricos AS (SELECT * FROM adventurers WHERE level > 0) ${cteSolution}`,
      cteSolution,
    )

    expect(evaluation).toMatchObject({ hits: 4, wrongs: 0, missing: 0 })
  })

  it('avalia UNION como cláusula própria', () => {
    const unionSolution =
      'SELECT name FROM adventurers UNION SELECT name FROM bosses;'
    const evaluation = evaluateClauses(unionSolution, unionSolution)

    expect(evaluation.checks.map((check) => check.type)).toEqual([
      'SELECT',
      'FROM',
      'UNION',
      'SELECT',
      'FROM',
    ])
    expect(evaluation).toMatchObject({ hits: 5, wrongs: 0, missing: 0 })
  })
})

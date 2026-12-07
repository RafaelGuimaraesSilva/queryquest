import { CHALLENGES } from '../src/lib/challenges'
import { runQuery } from '../src/lib/db'
import { compareResults } from '../src/lib/validate'

let failed = 0

for (const challenge of CHALLENGES) {
  try {
    const expected = await runQuery(challenge.solution)
    const actual = await runQuery(challenge.solution)
    const verdict = compareResults(actual, expected, challenge.orderMatters)
    if (!verdict.ok) {
      console.error(`✗ #${challenge.id} ${challenge.title}: solução não bate consigo mesma`)
      failed++
    } else {
      console.log(`✓ #${challenge.id} ${challenge.title} (${expected.values.length} linhas)`)
    }
  } catch (error) {
    console.error(`✗ #${challenge.id} ${challenge.title}: ${(error as Error).message}`)
    failed++
  }
}

for (const challenge of CHALLENGES) {
  try {
    const expected = await runQuery(challenge.solution)
    const starter = await runQuery(challenge.starter)
    const verdict = compareResults(starter, expected, challenge.orderMatters)
    if (verdict.ok) {
      console.error(`✗ #${challenge.id}: a query inicial já acerta o desafio`)
      failed++
    }
  } catch {
    /* erro de sintaxe na query inicial é esperado */
  }
}

if (failed > 0) {
  console.error(`\n${failed} problema(s) encontrado(s)`)
  process.exit(1)
}
console.log('\nTodos os desafios validados ⚔️')

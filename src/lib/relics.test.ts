import { describe, expect, it } from 'vitest'
import { RELICS, activeRelics, relicBonuses } from './relics'

describe('relics', () => {
  it('nenhuma relíquia no nível 1', () => {
    expect(activeRelics(1)).toEqual([])
    expect(relicBonuses(1)).toEqual({ hpBonus: 0, hitBonus: 0 })
  })

  it('desbloqueia pelo nível mínimo', () => {
    expect(activeRelics(2).map((relic) => relic.id)).toEqual(['vigor'])
    expect(activeRelics(3).map((relic) => relic.id)).toEqual(['vigor', 'lens'])
  })

  it('soma os bônus de todas as relíquias ativas', () => {
    expect(relicBonuses(5)).toEqual({
      hpBonus:
        (RELICS.find((relic) => relic.id === 'vigor')?.hpBonus ?? 0) +
        (RELICS.find((relic) => relic.id === 'golem-heart')?.hpBonus ?? 0),
      hitBonus:
        (RELICS.find((relic) => relic.id === 'lens')?.hitBonus ?? 0) +
        (RELICS.find((relic) => relic.id === 'sharp-grimoire')?.hitBonus ?? 0),
    })
  })
})

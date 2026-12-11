/**
 * Relíquias: bônus passivos desbloqueados pelo nível do jogador.
 * São aplicadas ao iniciar a batalha (HP máximo) e a cada cláusula certa (dano).
 */

export interface Relic {
  id: string
  name: string
  description: string
  minLevel: number
  hpBonus?: number
  hitBonus?: number
}

export const RELICS: Relic[] = [
  {
    id: 'vigor',
    name: 'Amuleto do Vigor',
    description: '+20 HP máximo',
    minLevel: 2,
    hpBonus: 20,
  },
  {
    id: 'lens',
    name: 'Lente Arcana',
    description: '+5 de dano por cláusula',
    minLevel: 3,
    hitBonus: 5,
  },
  {
    id: 'golem-heart',
    name: 'Coração de Golem',
    description: '+20 HP máximo',
    minLevel: 4,
    hpBonus: 20,
  },
  {
    id: 'sharp-grimoire',
    name: 'Grimório Afiado',
    description: '+5 de dano por cláusula',
    minLevel: 5,
    hitBonus: 5,
  },
]

export interface RelicBonuses {
  hpBonus: number
  hitBonus: number
}

export function activeRelics(level: number): Relic[] {
  return RELICS.filter((relic) => level >= relic.minLevel)
}

export function relicBonuses(level: number): RelicBonuses {
  return activeRelics(level).reduce<RelicBonuses>(
    (bonuses, relic) => ({
      hpBonus: bonuses.hpBonus + (relic.hpBonus ?? 0),
      hitBonus: bonuses.hitBonus + (relic.hitBonus ?? 0),
    }),
    { hpBonus: 0, hitBonus: 0 },
  )
}

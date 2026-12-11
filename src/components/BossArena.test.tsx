// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import axe from 'axe-core'
import { afterEach, describe, expect, it } from 'vitest'
import { createBattle, type DamageEvent } from '../lib/battle'
import { bossForChallenge } from '../lib/bosses'
import type { ClauseCheck } from '../lib/clauses'
import { BossArena } from './BossArena'

afterEach(cleanup)

const boss = bossForChallenge(2)
const baseProps = {
  boss,
  battle: createBattle(boss),
  events: [],
  checks: [] as ClauseCheck[],
  bossState: 'idle' as const,
  onRetry: () => {},
}

describe('BossArena', () => {
  it('mostra o nome do boss e o HP cheio', () => {
    render(<BossArena {...baseProps} />)

    expect(screen.getByText(boss.name)).toBeTruthy()
    expect(screen.getAllByText(`${boss.hp}/${boss.hp}`).length).toBeGreaterThan(0)
  })

  it('mostra o diff das cláusulas erradas e faltando', () => {
    const checks: ClauseCheck[] = [
      {
        type: 'WHERE',
        status: 'wrong',
        expected: 'level >= 5',
        actual: 'level >= 2',
      },
      { type: 'LIMIT', status: 'missing', expected: '3', actual: null },
    ]
    render(<BossArena {...baseProps} checks={checks} />)

    expect(screen.getByText('level >= 5')).toBeTruthy()
    expect(screen.getByText('level >= 2')).toBeTruthy()
    expect(screen.getByText(/não encontrado/)).toBeTruthy()
  })

  it('mostra a vitória com opção de lutar de novo', () => {
    render(
      <BossArena
        {...baseProps}
        battle={{ ...createBattle(boss), bossHp: 0, status: 'victory' }}
        bossState="dead"
      />,
    )

    expect(screen.getByText(/VITÓRIA/)).toBeTruthy()
    expect(screen.getByRole('button', { name: /lutar de novo/i })).toBeTruthy()
  })

  it('mostra a derrota com opção de renascer', () => {
    render(
      <BossArena
        {...baseProps}
        battle={{ ...createBattle(boss), playerHp: 0, status: 'defeat' }}
      />,
    )

    expect(screen.getByText(/VOCÊ CAIU/)).toBeTruthy()
    expect(screen.getByRole('button', { name: /renascer/i })).toBeTruthy()
  })

  it('anuncia o resultado do último turno e rotula o combo', () => {
    const events: DamageEvent[] = [
      { id: 'boss-0', target: 'boss', amount: 35, kind: 'hit', label: 'SELECT' },
      { id: 'player-0', target: 'player', amount: 20, kind: 'counter', label: 'WHERE' },
    ]
    render(
      <BossArena
        {...baseProps}
        events={events}
        battle={{ ...createBattle(boss), combo: 2 }}
      />,
    )

    expect(
      screen.getByText('Boss levou 35 de dano, Você levou 20 de dano'),
    ).toBeTruthy()
    expect(screen.getByLabelText('Combo x2')).toBeTruthy()
  })

  it('destaca o golpe final com texto e classe no boss', () => {
    const events: DamageEvent[] = [
      { id: 'boss-0', target: 'boss', amount: 40, kind: 'finisher', label: 'GOLPE FINAL' },
    ]
    const { container } = render(
      <BossArena
        {...baseProps}
        events={events}
        battle={{ ...createBattle(boss), bossHp: 0, status: 'victory' }}
        bossState="dead"
      />,
    )

    expect(screen.getByText('GOLPE FINAL')).toBeTruthy()
    expect(container.querySelector('.qq-boss--finisher')).toBeTruthy()
  })

  it('solta uma faísca por cláusula acertada', () => {
    const events: DamageEvent[] = [
      { id: 'boss-0', target: 'boss', amount: 15, kind: 'hit', label: 'SELECT' },
      { id: 'boss-1', target: 'boss', amount: 20, kind: 'hit', label: 'FROM' },
    ]
    const { container } = render(
      <BossArena {...baseProps} events={events} turnId={3} />,
    )

    expect(container.querySelectorAll('.qq-spark')).toHaveLength(2)
  })

  it('não tem violações de acessibilidade óbvias', async () => {
    const { container } = render(
      <BossArena
        {...baseProps}
        events={[
          { id: 'boss-0', target: 'boss', amount: 35, kind: 'hit', label: 'SELECT' },
        ]}
        battle={{ ...createBattle(boss), combo: 2 }}
      />,
    )
    const results = await axe.run(container, {
      rules: { 'color-contrast': { enabled: false } },
    })
    expect(results.violations.map((violation) => violation.id)).toEqual([])
  })
})

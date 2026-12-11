// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import axe from 'axe-core'
import { afterEach, describe, expect, it } from 'vitest'
import { Header } from './Header'

afterEach(cleanup)

describe('Header', () => {
  it('mostra nível, XP e o progresso do nível', () => {
    render(
      <Header
        level={3}
        levelProgress={0.25}
        xp={450}
        xpGain={null}
        muted
        onToggleMute={() => {}}
      />,
    )

    expect(screen.getByText('Nv. 3')).toBeTruthy()
    expect(screen.getByText('450 XP')).toBeTruthy()
    const bar = screen.getByRole('progressbar')
    expect(bar.getAttribute('aria-valuenow')).toBe('50')
    expect(bar.getAttribute('aria-valuemax')).toBe('200')
  })

  it('mostra o ganho de XP quando existe', () => {
    render(
      <Header
        level={1}
        levelProgress={0}
        xp={40}
        xpGain={{ amount: 40, id: 1 }}
        muted={false}
        onToggleMute={() => {}}
      />,
    )

    expect(screen.getByText('+40 XP')).toBeTruthy()
  })

  it('não tem violações de acessibilidade óbvias', async () => {
    const { container } = render(
      <Header
        level={2}
        levelProgress={0.5}
        xp={300}
        xpGain={{ amount: 40, id: 1 }}
        muted={false}
        onToggleMute={() => {}}
      />,
    )
    const results = await axe.run(container, {
      rules: { 'color-contrast': { enabled: false } },
    })
    expect(results.violations.map((violation) => violation.id)).toEqual([])
  })
})

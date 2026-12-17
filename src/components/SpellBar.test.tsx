// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { SpellBar } from './SpellBar'

afterEach(cleanup)

describe('SpellBar', () => {
  it('lista todas as runas', () => {
    render(<SpellBar active={new Set()} />)

    for (const keyword of ['SELECT', 'FROM', 'WHERE', 'JOIN', 'GROUP BY', 'ORDER BY', 'LIMIT']) {
      expect(screen.getByText(keyword)).toBeTruthy()
    }
  })

  it('acende só as runas ativas', () => {
    render(<SpellBar active={new Set(['SELECT', 'JOIN'])} />)

    expect(screen.getByText('SELECT').className).toContain('text-neon')
    expect(screen.getByText('JOIN').className).toContain('text-neon')
    expect(screen.getByText('WHERE').className).not.toContain('text-neon')
  })
})

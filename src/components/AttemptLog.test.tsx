// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { AttemptLog } from './AttemptLog'

afterEach(cleanup)

describe('AttemptLog', () => {
  it('não renderiza sem tentativas', () => {
    const { container } = render(<AttemptLog attempts={[]} />)
    expect(container.innerHTML).toBe('')
  })

  it('mostra query, veredito e resumo de cada tentativa', () => {
    render(
      <AttemptLog
        attempts={[
          {
            id: 2,
            query: 'SELECT name FROM adventurers',
            ok: false,
            summary: '1 erro(s) · 0 faltando',
          },
          {
            id: 1,
            query: 'SELECT name, level FROM adventurers',
            ok: true,
            summary: 'resolvido',
          },
        ]}
      />,
    )

    expect(screen.getByText('TENTATIVAS (2)')).toBeTruthy()
    expect(screen.getByText('SELECT name FROM adventurers')).toBeTruthy()
    expect(screen.getByText('1 erro(s) · 0 faltando')).toBeTruthy()
    expect(screen.getByText('resolvido')).toBeTruthy()
  })
})

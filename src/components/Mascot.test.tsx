// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { MascotPanel } from './Mascot'

afterEach(cleanup)

describe('MascotPanel', () => {
  it('mostra a fala do humor atual', () => {
    const { rerender } = render(<MascotPanel mood="idle" reaction={null} />)

    expect(screen.getByText('O mago aguarda seu feitiço...')).toBeTruthy()

    rerender(<MascotPanel mood="error" reaction={null} />)
    expect(screen.getByText('O feitiço saiu torto!')).toBeTruthy()
  })

  it('mostra o emote da reação', () => {
    render(<MascotPanel mood="typing" reaction={{ type: 'JOIN', id: 1 }} />)

    expect(screen.getByText(/JOIN · unir/)).toBeTruthy()
  })
})

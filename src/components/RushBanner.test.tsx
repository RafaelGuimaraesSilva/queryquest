// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { RushBanner } from './RushBanner'

afterEach(cleanup)

describe('RushBanner', () => {
  it('inicia o rush pelo botão quando inativo', () => {
    const onStart = vi.fn()
    render(
      <RushBanner
        rush={{ active: false, defeated: 0, startedAt: null }}
        elapsedMs={0}
        recordMs={null}
        total={18}
        onStart={onStart}
        onAbort={() => {}}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: /boss rush/i }))
    expect(onStart).toHaveBeenCalled()
  })

  it('mostra progresso, tempo e abortar quando ativo', () => {
    const onAbort = vi.fn()
    render(
      <RushBanner
        rush={{ active: true, defeated: 3, startedAt: 0 }}
        elapsedMs={12_000}
        recordMs={null}
        total={18}
        onStart={() => {}}
        onAbort={onAbort}
      />,
    )

    expect(screen.getByText(/BOSS RUSH · 3\/18/)).toBeTruthy()
    expect(screen.getByText('12.00s')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /abortar/i }))
    expect(onAbort).toHaveBeenCalled()
  })

  it('mostra o recorde quando existe', () => {
    render(
      <RushBanner
        rush={{ active: false, defeated: 0, startedAt: null }}
        elapsedMs={0}
        recordMs={95_000}
        total={18}
        onStart={() => {}}
        onAbort={() => {}}
      />,
    )

    expect(screen.getByText(/recorde 1:35/)).toBeTruthy()
  })
})

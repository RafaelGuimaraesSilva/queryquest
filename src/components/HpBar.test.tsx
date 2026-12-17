// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { HpBar } from './HpBar'

afterEach(cleanup)

describe('HpBar', () => {
  it('expõe o HP com role de progresso', () => {
    render(<HpBar label="Seu HP" current={50} max={100} color="#ff0000" />)

    const bar = screen.getByRole('progressbar', { name: 'Seu HP' })
    expect(bar.getAttribute('aria-valuenow')).toBe('50')
    expect(bar.getAttribute('aria-valuemax')).toBe('100')
    expect(screen.getByText('50/100')).toBeTruthy()
  })

  it('limita valores abaixo de zero', () => {
    render(<HpBar label="HP" current={-10} max={100} color="#ff0000" />)
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('0')
  })
})

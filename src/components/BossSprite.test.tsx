// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { BossSprite } from './BossSprite'

afterEach(cleanup)

describe('BossSprite', () => {
  it('aplica a classe do estado atual', () => {
    const { container, rerender } = render(<BossSprite accent="#ff0000" state="idle" />)
    const svg = () => container.querySelector('svg')

    expect(svg()?.getAttribute('class')).toContain('qq-boss--idle')

    rerender(<BossSprite accent="#ff0000" state="hit" />)
    expect(svg()?.getAttribute('class')).toContain('qq-boss--hit')

    rerender(<BossSprite accent="#ff0000" state="dead" />)
    expect(svg()?.getAttribute('class')).toContain('qq-boss--dead')
  })

  it('é decorativo para leitores de tela', () => {
    const { container } = render(<BossSprite accent="#ff0000" state="idle" />)
    expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
  })
})

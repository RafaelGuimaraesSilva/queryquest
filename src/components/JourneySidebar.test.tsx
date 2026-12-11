// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import axe from 'axe-core'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CHALLENGES } from '../lib/challenges'
import { JourneySidebar } from './JourneySidebar'

afterEach(cleanup)

const emptyProgress = { xp: 0, completed: [] as number[] }
const noop = () => {}

function journeyButtons(): HTMLElement[] {
  return within(screen.getByLabelText('Desafios da jornada')).getAllByRole(
    'button',
  ) as HTMLElement[]
}

function renderSidebar(progress = emptyProgress, index = 0, onSelect = noop) {
  return render(
    <JourneySidebar
      progress={progress}
      index={index}
      onSelect={onSelect}
      onReset={noop}
    />,
  )
}

describe('JourneySidebar', () => {
  it('deixa só o primeiro desafio desbloqueado no início', () => {
    renderSidebar()
    const buttons = journeyButtons()
    expect(buttons[0].hasAttribute('disabled')).toBe(false)
    expect(buttons[1].hasAttribute('disabled')).toBe(true)
  })

  it('libera o próximo quando o anterior é dominado', () => {
    renderSidebar({ xp: 40, completed: [1] }, 1)
    const buttons = journeyButtons()
    expect(buttons[1].hasAttribute('disabled')).toBe(false)
  })

  it('marca o desafio atual e chama onSelect ao clicar', () => {
    const onSelect = vi.fn()
    renderSidebar(emptyProgress, 0, onSelect)
    const first = journeyButtons()[0]
    expect(first.getAttribute('aria-current')).toBe('step')
    fireEvent.click(first)
    expect(onSelect).toHaveBeenCalledWith(0)
  })

  it('mostra o total de desafios dominados', () => {
    renderSidebar({ xp: 90, completed: [1, 2] })
    expect(
      screen.getByText(new RegExp(`2/${CHALLENGES.length} desafios dominados`)),
    ).toBeTruthy()
  })

  it('mostra as conquistas desbloqueadas', () => {
    renderSidebar({ xp: 200, completed: [1] })
    expect(screen.getByText('Primeiro Feitiço')).toBeTruthy()
    expect(screen.getByText('Aprendiz')).toBeTruthy()
    expect(screen.getByText('Lenda da Guilda')).toBeTruthy()
  })

  it('não tem violações de acessibilidade óbvias', async () => {
    const { container } = renderSidebar()
    const results = await axe.run(container, {
      rules: { 'color-contrast': { enabled: false } },
    })
    expect(results.violations.map((violation) => violation.id)).toEqual([])
  })
})

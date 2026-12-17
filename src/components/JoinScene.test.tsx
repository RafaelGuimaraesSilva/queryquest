// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { JoinScene } from './JoinScene'

afterEach(cleanup)

describe('JoinScene', () => {
  it('mostra a dica quando não há JOIN', () => {
    render(<JoinScene active={false} leftTable="adventurers" rightTable="quests" />)

    expect(screen.getByText(/Escreva um/)).toBeTruthy()
  })

  it('mostra as tabelas unidas quando o JOIN aparece', () => {
    render(<JoinScene active leftTable="adventurers" rightTable="quests" />)

    expect(screen.getByText('adventurers')).toBeTruthy()
    expect(screen.getByText('quests')).toBeTruthy()
    expect(screen.getAllByText('JOIN').length).toBeGreaterThan(0)
  })
})

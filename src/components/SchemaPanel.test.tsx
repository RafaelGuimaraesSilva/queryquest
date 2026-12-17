// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { SchemaPanel } from './SchemaPanel'

afterEach(cleanup)

describe('SchemaPanel', () => {
  it('lista as tabelas do reino', () => {
    render(<SchemaPanel query="" />)

    expect(screen.getByText('adventurers')).toBeTruthy()
    expect(screen.getByText('quests')).toBeTruthy()
    expect(screen.getByText('items')).toBeTruthy()
  })

  it('destaca a tabela mencionada na query', () => {
    render(<SchemaPanel query="SELECT * FROM adventurers" />)

    expect(screen.getByText('adventurers').className).toContain('text-neon')
    expect(screen.getByText('quests').className).toContain('text-ink')
  })
})

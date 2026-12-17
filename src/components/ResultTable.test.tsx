// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { ResultTable } from './ResultTable'

afterEach(cleanup)

describe('ResultTable', () => {
  it('convida a conjurar quando não há resultado', () => {
    render(<ResultTable result={null} runId={0} />)

    expect(screen.getByText(/Execute uma query/)).toBeTruthy()
  })

  it('mostra colunas e linhas do resultado', () => {
    render(
      <ResultTable
        result={{ columns: ['name', 'level'], values: [['Lyra', 7]] }}
        runId={1}
      />,
    )

    expect(screen.getByText('name')).toBeTruthy()
    expect(screen.getByText('level')).toBeTruthy()
    expect(screen.getByText('Lyra')).toBeTruthy()
    expect(screen.getByText('7')).toBeTruthy()
  })

  it('renderiza NULL quando a célula é nula', () => {
    render(
      <ResultTable result={{ columns: ['name'], values: [[null]] }} runId={2} />,
    )

    expect(screen.getByText('NULL')).toBeTruthy()
  })
})

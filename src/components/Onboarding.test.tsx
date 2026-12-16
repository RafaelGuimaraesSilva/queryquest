// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { Onboarding } from './Onboarding'

beforeEach(() => localStorage.clear())
afterEach(cleanup)

describe('Onboarding', () => {
  it('aparece na primeira visita e some ao começar', () => {
    render(<Onboarding />)

    expect(screen.getByText('BEM-VINDO À GUILDA')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /entendi/i }))

    expect(screen.queryByText('BEM-VINDO À GUILDA')).toBeNull()
    expect(localStorage.getItem('queryquest:onboarding:v1')).toBe('dismissed')
  })

  it('não aparece quando já foi dispensado', () => {
    localStorage.setItem('queryquest:onboarding:v1', 'dismissed')
    render(<Onboarding />)

    expect(screen.queryByText('BEM-VINDO À GUILDA')).toBeNull()
  })
})

// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { CHALLENGES } from '../lib/challenges'
import { ChallengeCard } from './ChallengeCard'

afterEach(cleanup)

const challenge = CHALLENGES[0]

function renderCard(overrides: Partial<Parameters<typeof ChallengeCard>[0]> = {}) {
  return render(
    <ChallengeCard
      challenge={challenge}
      completed={false}
      elapsedMs={0}
      running={false}
      recordMs={null}
      recordId={null}
      {...overrides}
    />,
  )
}

describe('ChallengeCard', () => {
  it('mostra número, título e missão do desafio', () => {
    renderCard()

    expect(screen.getByText(`DESAFIO ${challenge.id}`)).toBeTruthy()
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
      challenge.title,
    )
    expect(screen.getByText(challenge.mission)).toBeTruthy()
  })

  it('mostra o selo de dominado quando concluído', () => {
    renderCard({ completed: true })

    expect(screen.getByText('DOMINADO')).toBeTruthy()
  })

  it('não mostra o selo antes de concluir', () => {
    renderCard()

    expect(screen.queryByText('DOMINADO')).toBeNull()
  })
})

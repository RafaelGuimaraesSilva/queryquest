import { describe, expect, it } from 'vitest'
import { formatTime } from './speedrun'

describe('formatTime', () => {
  it('formata tempos abaixo de um minuto com duas casas', () => {
    expect(formatTime(0)).toBe('0.00s')
    expect(formatTime(1234)).toBe('1.23s')
    expect(formatTime(59999)).toBe('1:00.00')
  })

  it('formata tempos acima de um minuto como m:ss', () => {
    expect(formatTime(62000)).toBe('1:02.00')
    expect(formatTime(75450)).toBe('1:15.45')
  })
})

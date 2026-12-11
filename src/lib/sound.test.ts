import { beforeEach, describe, expect, it } from 'vitest'
import { isMuted, loadMuted, playSound, setMuted } from './sound'

function makeStorage(): Storage {
  const items = new Map<string, string>()
  return {
    get length() {
      return items.size
    },
    clear: () => items.clear(),
    getItem: (key) => items.get(key) ?? null,
    key: (index) => [...items.keys()][index] ?? null,
    removeItem: (key) => {
      items.delete(key)
    },
    setItem: (key, value) => {
      items.set(key, String(value))
    },
  }
}

describe('sound', () => {
  let storage: Storage

  beforeEach(() => {
    storage = makeStorage()
    Object.defineProperty(globalThis, 'localStorage', {
      value: storage,
      configurable: true,
    })
  })

  it('persiste o mute no localStorage', () => {
    setMuted(true)
    expect(isMuted()).toBe(true)
    expect(storage.getItem('queryquest:muted:v1')).toBe('true')

    setMuted(false)
    expect(isMuted()).toBe(false)
    expect(storage.getItem('queryquest:muted:v1')).toBe('false')
  })

  it('lê o mute salvo de uma sessão anterior', () => {
    storage.setItem('queryquest:muted:v1', 'true')
    expect(loadMuted()).toBe(true)
  })

  it('não quebra quando não há suporte a Web Audio', () => {
    setMuted(false)
    expect(() => playSound('success')).not.toThrow()
  })

  it('aceita os sons de combate sem AudioContext', () => {
    setMuted(false)
    expect(() => playSound('hit')).not.toThrow()
    expect(() => playSound('hurt')).not.toThrow()
  })

  it('fica em silêncio quando mutado', () => {
    setMuted(true)
    expect(() => playSound('hit')).not.toThrow()
    expect(() => playSound('hurt')).not.toThrow()
    setMuted(false)
  })
})

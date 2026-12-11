import { describe, expect, it } from 'vitest'
import { loadProgress, saveProgress, STORAGE_KEY } from './progress'
import { loadRushRecord, RUSH_RECORD_KEY, saveRushRecord } from './rush'
import {
  exportProgress,
  importProgress,
  SAVEFILE_VERSION,
  type SaveFile,
} from './savefile'
import {
  loadSpeedrunRecords,
  saveSpeedrunRecords,
} from './speedrun'

function memoryStorage(): Storage {
  const data = new Map<string, string>()
  return {
    get length() {
      return data.size
    },
    clear: () => data.clear(),
    getItem: (key: string) => data.get(key) ?? null,
    key: (index: number) => [...data.keys()][index] ?? null,
    removeItem: (key: string) => void data.delete(key),
    setItem: (key: string, value: string) => void data.set(key, value),
  }
}

const validSave: SaveFile = {
  version: SAVEFILE_VERSION,
  progress: { xp: 340, completed: [1, 2] },
  speedrun: { 1: 4200, 2: 8100 },
  rush: 61000,
}

describe('savefile', () => {
  it('exporta um save vazio com a versão atual', () => {
    expect(exportProgress(memoryStorage())).toEqual({
      version: SAVEFILE_VERSION,
      progress: { xp: 0, completed: [] },
      speedrun: {},
      rush: null,
    })
  })

  it('exporta progresso, speedrun e boss rush do storage', () => {
    const storage = memoryStorage()
    saveProgress({ xp: 120, completed: [1] }, storage)
    saveSpeedrunRecords({ 1: 3500 }, storage)
    saveRushRecord(42000, storage)

    expect(exportProgress(storage)).toEqual({
      version: SAVEFILE_VERSION,
      progress: { xp: 120, completed: [1] },
      speedrun: { 1: 3500 },
      rush: 42000,
    })
  })

  it('importa um save válido gravando tudo no storage', () => {
    const storage = memoryStorage()
    const result = importProgress(JSON.stringify(validSave), storage)

    expect(result).toEqual({ ok: true, data: validSave })
    expect(loadProgress(storage)).toEqual(validSave.progress)
    expect(loadSpeedrunRecords(storage)).toEqual(validSave.speedrun)
    expect(loadRushRecord(storage)).toBe(validSave.rush)
  })

  it('preserva o bônus diário ao importar e exportar', () => {
    const storage = memoryStorage()
    const save: SaveFile = {
      ...validSave,
      progress: {
        xp: 340,
        completed: [1, 2],
        dailyBonus: { date: '2026-12-11', applied: true },
      },
    }

    expect(importProgress(JSON.stringify(save), storage)).toEqual({
      ok: true,
      data: save,
    })
    expect(loadProgress(storage)).toEqual(save.progress)
    expect(exportProgress(storage).progress).toEqual(save.progress)
  })

  it('remove o recorde do rush quando o save importado não tem um', () => {
    const storage = memoryStorage()
    saveRushRecord(99000, storage)

    const result = importProgress(
      JSON.stringify({ ...validSave, rush: null }),
      storage,
    )

    expect(result.ok).toBe(true)
    expect(storage.getItem(RUSH_RECORD_KEY)).toBeNull()
  })

  it('recusa JSON malformado sem tocar no progresso existente', () => {
    const storage = memoryStorage()
    saveProgress({ xp: 200, completed: [1] }, storage)
    saveSpeedrunRecords({ 1: 5000 }, storage)

    const result = importProgress('{not json', storage)

    expect(result.ok).toBe(false)
    expect(loadProgress(storage)).toEqual({ xp: 200, completed: [1] })
    expect(loadSpeedrunRecords(storage)).toEqual({ 1: 5000 })
  })

  it('recusa um save com forma inesperada sem tocar no progresso existente', () => {
    const storage = memoryStorage()
    saveProgress({ xp: 200, completed: [1] }, storage)

    const result = importProgress(
      JSON.stringify({
        version: 1,
        progress: { xp: 'muito', completed: ['um'] },
        speedrun: {},
        rush: null,
      }),
      storage,
    )

    expect(result.ok).toBe(false)
    expect(loadProgress(storage)).toEqual({ xp: 200, completed: [1] })
    expect(storage.getItem(STORAGE_KEY)).toBe(
      JSON.stringify({ xp: 200, completed: [1] }),
    )
  })

  it('recusa save sem versão ou com recordes inválidos', () => {
    const storage = memoryStorage()

    expect(
      importProgress(
        JSON.stringify({ ...validSave, version: undefined }),
        storage,
      ).ok,
    ).toBe(false)
    expect(
      importProgress(
        JSON.stringify({ ...validSave, speedrun: { 1: 'rápido' } }),
        storage,
      ).ok,
    ).toBe(false)
    expect(
      importProgress(
        JSON.stringify({ ...validSave, rush: -1 }),
        storage,
      ).ok,
    ).toBe(false)
  })

  it('avisa quando o storage não está disponível', () => {
    const result = importProgress(JSON.stringify(validSave), null)

    expect(result.ok).toBe(false)
  })
})

/**
 * Exportação e importação do save: progresso, recordes de speedrun e do boss
 * rush. A validação roda antes de qualquer escrita, então um arquivo inválido
 * nunca zera o que já está no localStorage.
 */

import { getStorage, loadProgress, saveProgress, type Progress } from './progress'
import {
  loadRushRecord,
  RUSH_RECORD_KEY,
  saveRushRecord,
} from './rush'
import {
  loadSpeedrunRecords,
  saveSpeedrunRecords,
  type SpeedrunRecords,
} from './speedrun'

export const SAVEFILE_VERSION = 1

export interface SaveFile {
  version: number
  progress: Progress
  speedrun: SpeedrunRecords
  rush: number | null
}

export type ImportResult =
  | { ok: true; data: SaveFile }
  | { ok: false; error: string }

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function parseProgress(value: unknown): Progress | null {
  if (!isRecord(value)) return null
  if (
    typeof value.xp !== 'number' ||
    !Number.isFinite(value.xp) ||
    value.xp < 0 ||
    !Array.isArray(value.completed)
  ) {
    return null
  }
  const completed: number[] = []
  for (const id of value.completed) {
    if (typeof id !== 'number' || !Number.isFinite(id)) return null
    completed.push(id)
  }
  const progress: Progress = { xp: value.xp, completed }
  if (value.dailyBonus !== undefined) {
    if (
      !isRecord(value.dailyBonus) ||
      typeof value.dailyBonus.date !== 'string' ||
      typeof value.dailyBonus.applied !== 'boolean'
    ) {
      return null
    }
    progress.dailyBonus = {
      date: value.dailyBonus.date,
      applied: value.dailyBonus.applied,
    }
  }
  return progress
}

function parseSpeedrun(value: unknown): SpeedrunRecords | null {
  if (!isRecord(value)) return null
  const records: SpeedrunRecords = {}
  for (const [key, raw] of Object.entries(value)) {
    const id = Number(key)
    if (
      !Number.isFinite(id) ||
      typeof raw !== 'number' ||
      !Number.isFinite(raw) ||
      raw <= 0
    ) {
      return null
    }
    records[id] = raw
  }
  return records
}

/** `null` é um rush sem recorde; `undefined` significa valor inválido. */
function parseRush(value: unknown): number | null | undefined {
  if (value === null || value === undefined) return null
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
    return value
  }
  return undefined
}

export function exportProgress(storage: Storage | null = getStorage()): SaveFile {
  return {
    version: SAVEFILE_VERSION,
    progress: loadProgress(storage),
    speedrun: loadSpeedrunRecords(storage),
    rush: loadRushRecord(storage),
  }
}

export function importProgress(
  json: string,
  storage: Storage | null = getStorage(),
): ImportResult {
  let parsed: unknown
  try {
    parsed = JSON.parse(json)
  } catch {
    return { ok: false, error: 'Arquivo não é um JSON válido.' }
  }

  if (!isRecord(parsed)) {
    return { ok: false, error: 'Arquivo não parece um save do QueryQuest.' }
  }
  if (
    typeof parsed.version !== 'number' ||
    !Number.isInteger(parsed.version) ||
    parsed.version < 1
  ) {
    return { ok: false, error: 'Versão do save ausente ou inválida.' }
  }

  const progress = parseProgress(parsed.progress)
  if (!progress) {
    return { ok: false, error: 'Progresso ausente ou inválido.' }
  }

  const speedrun = parseSpeedrun(parsed.speedrun)
  if (!speedrun) {
    return { ok: false, error: 'Recordes de speedrun ausentes ou inválidos.' }
  }

  const rush = parseRush(parsed.rush)
  if (rush === undefined) {
    return { ok: false, error: 'Recorde do boss rush inválido.' }
  }

  if (!storage) {
    return { ok: false, error: 'Armazenamento indisponível neste navegador.' }
  }

  const data: SaveFile = { version: parsed.version, progress, speedrun, rush }
  saveProgress(data.progress, storage)
  saveSpeedrunRecords(data.speedrun, storage)
  if (data.rush === null) {
    try {
      storage.removeItem(RUSH_RECORD_KEY)
    } catch {
      /* storage indisponível: mantém o recorde antigo */
    }
  } else {
    saveRushRecord(data.rush, storage)
  }

  return { ok: true, data }
}

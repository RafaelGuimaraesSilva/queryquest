import { getStorage } from './progress'

/** Recordes de speedrun por id de desafio, em milissegundos. */
export type SpeedrunRecords = Record<number, number>

export const SPEEDRUN_KEY = 'queryquest:speedrun:v1'

export function loadSpeedrunRecords(
  storage: Storage | null = getStorage(),
): SpeedrunRecords {
  if (!storage) return {}
  try {
    const raw = storage.getItem(SPEEDRUN_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as unknown
      if (parsed && typeof parsed === 'object') {
        const records: SpeedrunRecords = {}
        for (const [key, value] of Object.entries(parsed)) {
          const id = Number(key)
          if (Number.isFinite(id) && typeof value === 'number' && Number.isFinite(value)) {
            records[id] = value
          }
        }
        return records
      }
    }
  } catch {
    /* recordes corrompidos: recomeça */
  }
  return {}
}

export function saveSpeedrunRecords(
  records: SpeedrunRecords,
  storage: Storage | null = getStorage(),
): void {
  if (!storage) return
  try {
    storage.setItem(SPEEDRUN_KEY, JSON.stringify(records))
  } catch {
    /* storage indisponível: mantém só em memória */
  }
}

/** Formata milissegundos como cronômetro: 3.42s ou 1:03.42 */
export function formatTime(ms: number): string {
  const totalSeconds = Math.round(ms / 10) / 100
  if (totalSeconds < 60) return `${totalSeconds.toFixed(2)}s`
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds - minutes * 60
  return `${minutes}:${seconds.toFixed(2).padStart(5, '0')}`
}

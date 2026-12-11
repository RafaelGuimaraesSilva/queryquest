/**
 * Progressão do jogador: XP, nível e desafios dominados.
 * Toda a lógica é pura para poder ser testada sem React; o hook useProgress
 * apenas guarda o estado e persiste no localStorage.
 */

export const STORAGE_KEY = 'queryquest:progress:v1'
export const XP_PER_LEVEL = 200
export const DAILY_BONUS_XP = 50

/** Bônus do desafio diário: qual dia recebeu e se já foi aplicado. */
export interface DailyBonus {
  /** Dia (UTC) no formato `YYYY-MM-DD`. */
  date: string
  applied: boolean
}

export interface Progress {
  xp: number
  completed: number[]
  /** Ausente em saves antigos, antes do bônus diário existir. */
  dailyBonus?: DailyBonus
}

export function dayKey(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10)
}

function parseDailyBonus(value: unknown): DailyBonus | undefined {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return undefined
  }
  const candidate = value as Record<string, unknown>
  if (
    typeof candidate.date !== 'string' ||
    typeof candidate.applied !== 'boolean'
  ) {
    return undefined
  }
  return { date: candidate.date, applied: candidate.applied }
}

export function getStorage(): Storage | null {
  try {
    if (typeof localStorage === 'undefined') return null
    return localStorage
  } catch {
    return null
  }
}

export function loadProgress(storage: Storage | null = getStorage()): Progress {
  if (storage) {
    try {
      const raw = storage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as Progress
        if (typeof parsed.xp === 'number' && Array.isArray(parsed.completed)) {
          const dailyBonus = parseDailyBonus(parsed.dailyBonus)
          return dailyBonus
            ? { xp: parsed.xp, completed: parsed.completed, dailyBonus }
            : { xp: parsed.xp, completed: parsed.completed }
        }
      }
    } catch {
      /* save corrompido: recomeça */
    }
  }
  return { xp: 0, completed: [] }
}

export function saveProgress(
  progress: Progress,
  storage: Storage | null = getStorage(),
): void {
  if (!storage) return
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(progress))
  } catch {
    /* storage indisponível: mantém só em memória */
  }
}

export function levelFromXp(xp: number): number {
  return Math.floor(xp / XP_PER_LEVEL) + 1
}

/** Fração (0 a 1) do XP já conquistado dentro do nível atual. */
export function progressWithinLevel(xp: number): number {
  return (xp % XP_PER_LEVEL) / XP_PER_LEVEL
}

export function isChallengeCompleted(progress: Progress, id: number): boolean {
  return progress.completed.includes(id)
}

/** Soma XP ao progresso; valores não positivos não alteram nada. */
export function grantXp(progress: Progress, xp: number): Progress {
  if (!Number.isFinite(xp) || xp <= 0) return progress
  return { ...progress, xp: progress.xp + xp }
}

/** Concede o XP do desafio uma única vez; repetir não altera o progresso. */
export function completeChallenge(progress: Progress, id: number, xp: number): Progress {
  if (progress.completed.includes(id)) return progress
  return {
    ...grantXp(progress, xp),
    completed: [...progress.completed, id],
  }
}

/** O bônus do dia já foi entregue? */
export function hasDailyBonus(progress: Progress, now: Date = new Date()): boolean {
  return (
    progress.dailyBonus?.date === dayKey(now) && progress.dailyBonus.applied === true
  )
}

/** Concede o bônus diário uma vez por dia; repetir no mesmo dia não altera nada. */
export function grantDailyBonus(
  progress: Progress,
  now: Date = new Date(),
  xp: number = DAILY_BONUS_XP,
): Progress {
  if (hasDailyBonus(progress, now)) return progress
  return {
    ...grantXp(progress, xp),
    dailyBonus: { date: dayKey(now), applied: true },
  }
}

/** Zera a jornada e persiste o novo estado. */
export function resetProgress(storage: Storage | null = getStorage()): Progress {
  const fresh: Progress = { xp: 0, completed: [] }
  saveProgress(fresh, storage)
  return fresh
}

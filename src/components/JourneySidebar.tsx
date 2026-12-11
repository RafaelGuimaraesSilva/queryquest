import {
  Check,
  ChevronRight,
  Download,
  Gem,
  Lock,
  Map,
  RotateCcw,
  Star,
  Sun,
  Trophy,
  Upload,
} from 'lucide-react'
import { ACHIEVEMENTS } from '../lib/achievements'
import { CATEGORIES, CHALLENGES } from '../lib/challenges'
import { dailyChallenge, dailyChallengeIndex } from '../lib/daily'
import { levelFromXp, type Progress } from '../lib/progress'
import { RELICS, activeRelics } from '../lib/relics'

interface SaveMessage {
  kind: 'success' | 'error'
  text: string
}

interface Props {
  progress: Progress
  index: number
  onSelect: (index: number) => void
  onReset: () => void
  onExport: () => void
  onImport: (file: File) => void
  saveMessage: SaveMessage | null
}

export function JourneySidebar({
  progress,
  index,
  onSelect,
  onReset,
  onExport,
  onImport,
  saveMessage,
}: Props) {
  const level = levelFromXp(progress.xp)
  const active = activeRelics(level)
  const daily = dailyChallenge()
  const dailyIndex = dailyChallengeIndex()
  return (
    <aside className="lg:sticky lg:top-16 lg:self-start">
      <div className="rounded-2xl border border-gold/30 bg-gold/5 p-3">
        <div className="qq-plaque mb-2">
          <Sun className="size-3.5" aria-hidden /> DESAFIO DIÁRIO
        </div>
        <button
          type="button"
          onClick={() => onSelect(dailyIndex)}
          className="w-full rounded-lg border border-gold/20 bg-panel/40 px-2 py-2 text-left transition-colors duration-150 hover:border-gold/50 hover:bg-panel-2/60"
        >
          <span className="block truncate text-xs text-ink">{daily.title}</span>
          <span className="mt-0.5 block text-[9px] text-muted">
            {'★'.repeat(daily.difficulty)} · {daily.xp} XP
          </span>
        </button>
      </div>

      <div className="mt-3 rounded-2xl border border-line bg-panel/60 p-3">
        <div className="qq-plaque mb-2 px-1">
          <Map className="size-3.5" aria-hidden /> MAPA DA JORNADA
        </div>
        <div className="space-y-3" aria-label="Desafios da jornada">
          {CATEGORIES.map((category) => {
            const entries = CHALLENGES.map((item, i) => ({ item, i })).filter(
              ({ item }) => item.category === category.id,
            )
            if (entries.length === 0) return null
            const completedInCategory = entries.filter(({ item }) =>
              progress.completed.includes(item.id),
            ).length
            return (
              <div key={category.id}>
                <div className="mb-1 flex items-baseline justify-between gap-2 px-1">
                  <span className="font-display text-[10px] tracking-wider text-gold">
                    {category.name}
                  </span>
                  <span className="truncate text-[9px] text-muted/70">
                    {completedInCategory}/{entries.length} · {category.subtitle}
                  </span>
                </div>
                <ol className="relative space-y-1 before:absolute before:bottom-2 before:left-[21px] before:top-2 before:w-px before:bg-line/60">
                  {entries.map(({ item, i }) => {
                    const done = progress.completed.includes(item.id)
                    const unlocked =
                      i === 0 || progress.completed.includes(CHALLENGES[i - 1].id)
                    const current = i === index
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => unlocked && onSelect(i)}
                          disabled={!unlocked}
                          aria-current={current ? 'step' : undefined}
                          aria-label={`Desafio ${item.id}: ${item.title}${
                            done ? ', dominado' : !unlocked ? ', bloqueado' : ''
                          }${current ? ', desafio atual' : ''}`}
                          className={`flex w-full items-center gap-2 rounded-lg border px-2 py-2 text-left text-xs transition-colors duration-150 ${
                            current
                              ? 'border-neon/50 bg-neon/5 text-ink'
                              : unlocked
                                ? 'border-transparent text-muted hover:border-line hover:bg-panel-2/60'
                                : 'cursor-not-allowed border-transparent text-muted/40'
                          }`}
                        >
                          <span
                            className={`relative z-10 flex size-6 shrink-0 items-center justify-center rounded-md border bg-panel font-mono text-[10px] ${
                              done
                                ? 'border-neon/50 text-neon'
                                : current
                                  ? 'border-neon/50 text-neon'
                                  : 'border-line text-muted/60'
                            }`}
                          >
                            {done ? (
                              <Check className="size-3.5" aria-hidden />
                            ) : unlocked ? (
                              item.id
                            ) : (
                              <Lock className="size-3" aria-hidden />
                            )}
                          </span>
                          <span className="min-w-0 flex-1 truncate">
                            {item.title}
                          </span>
                          {current && (
                            <ChevronRight
                              className="size-3.5 shrink-0 text-neon"
                              aria-hidden
                            />
                          )}
                        </button>
                      </li>
                    )
                  })}
                </ol>
              </div>
            )
          })}
        </div>
      </div>
      <div className="mt-3 flex items-center gap-2 rounded-2xl border border-line bg-panel/60 p-3 text-[11px] text-muted">
        <Trophy className="size-4 text-gold" aria-hidden />
        {progress.completed.length}/{CHALLENGES.length} desafios dominados
        <button
          type="button"
          onClick={() => {
            if (window.confirm('Zerar todo o progresso da jornada?')) onReset()
          }}
          aria-label="Zerar progresso"
          className="ml-auto flex size-6 items-center justify-center rounded border border-line text-muted/70 transition-colors duration-150 hover:border-rose/50 hover:text-rose"
        >
          <RotateCcw className="size-3" aria-hidden />
        </button>
      </div>

      <div className="mt-3 rounded-2xl border border-line bg-panel/60 p-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onExport}
            aria-label="Exportar progresso"
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-line px-2 py-1.5 font-display text-[10px] text-muted transition-colors duration-150 hover:border-neon/40 hover:text-ink"
          >
            <Download className="size-3.5" aria-hidden /> EXPORTAR
          </button>
          <label className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-line px-2 py-1.5 font-display text-[10px] text-muted transition-colors duration-150 hover:border-neon/40 hover:text-ink">
            <Upload className="size-3.5" aria-hidden /> IMPORTAR
            <input
              type="file"
              accept=".json,application/json"
              aria-label="Importar progresso"
              className="sr-only"
              onChange={(event) => {
                const file = event.currentTarget.files?.[0]
                if (file) onImport(file)
                event.currentTarget.value = ''
              }}
            />
          </label>
        </div>
        {saveMessage && (
          <p
            role="status"
            className={`mt-2 text-[10px] ${
              saveMessage.kind === 'error' ? 'text-rose' : 'text-neon'
            }`}
          >
            {saveMessage.text}
          </p>
        )}
      </div>

      <div className="mt-3 rounded-2xl border border-line bg-panel/60 p-3">
        <div className="qq-plaque mb-2">
          <Star className="size-3.5" aria-hidden /> CONQUISTAS
        </div>
        <ul className="space-y-1.5">
          {ACHIEVEMENTS.map((achievement) => {
            const unlocked = achievement.check(progress)
            return (
              <li
                key={achievement.id}
                className={`flex items-start gap-2 text-[10px] ${
                  unlocked ? 'text-ink' : 'text-muted/40'
                }`}
              >
                <span
                  className={`mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-sm border ${
                    unlocked
                      ? 'border-gold/50 bg-gold/10 text-gold'
                      : 'border-line text-muted/50'
                  }`}
                >
                  {unlocked ? (
                    <Star className="size-2.5" aria-hidden />
                  ) : (
                    <Lock className="size-2.5" aria-hidden />
                  )}
                </span>
                <span className="min-w-0">
                  <span className="block truncate">{achievement.name}</span>
                  <span className="block truncate text-[9px] text-muted/60">
                    {achievement.description}
                  </span>
                </span>
              </li>
            )
          })}
        </ul>
      </div>

      <details className="mt-3 rounded-2xl border border-line bg-panel/60 p-3">
        <summary className="qq-plaque cursor-pointer list-none">
          <Gem className="size-3.5" aria-hidden /> RELÍQUIAS ({active.length}/{RELICS.length})
        </summary>
        <ul className="mt-2 space-y-1.5">
          {RELICS.map((relic) => {
            const unlocked = level >= relic.minLevel
            return (
              <li
                key={relic.id}
                className={`flex items-start gap-2 text-[10px] ${
                  unlocked ? 'text-ink' : 'text-muted/40'
                }`}
              >
                <span
                  className={`mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-sm border ${
                    unlocked
                      ? 'border-gold/50 bg-gold/10 text-gold'
                      : 'border-line text-muted/50'
                  }`}
                >
                  {unlocked ? (
                    <Gem className="size-2.5" aria-hidden />
                  ) : (
                    <Lock className="size-2.5" aria-hidden />
                  )}
                </span>
                <span className="min-w-0">
                  <span className="block truncate">{relic.name}</span>
                  <span className="block truncate text-[9px] text-muted/60">
                    {unlocked
                      ? relic.description
                      : `Nv. ${relic.minLevel} · ${relic.description}`}
                  </span>
                </span>
              </li>
            )
          })}
        </ul>
      </details>
    </aside>
  )
}

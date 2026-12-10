import { motion } from 'framer-motion'
import {
  Check,
  ChevronRight,
  Lightbulb,
  Lock,
  Map,
  Play,
  RotateCcw,
  Star,
  Swords,
  Terminal,
  Trophy,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { CodeEditor } from './components/CodeEditor'
import { Confetti } from './components/Confetti'
import { BossArena } from './components/BossArena'
import type { BossVisualState } from './components/BossSprite'
import { Feedback, type FeedbackState } from './components/Feedback'
import { JoinScene } from './components/JoinScene'
import { MascotPanel, type MascotMood, type MascotReaction, type ReactionType } from './components/Mascot'
import { ResultTable } from './components/ResultTable'
import { SchemaPanel } from './components/SchemaPanel'
import { SoundToggle } from './components/SoundToggle'
import { SpeedrunTimer } from './components/SpeedrunTimer'
import { SpellBar } from './components/SpellBar'
import {
  HINT_COST,
  createBattle,
  resolveSyntaxError,
  resolveTurn,
  spendHint,
  type BattleState,
  type DamageEvent,
} from './lib/battle'
import { bossForChallenge } from './lib/bosses'
import { CHALLENGES, CATEGORIES, detectKeywords, detectReactions } from './lib/challenges'
import { evaluateClauses, type ClauseCheck } from './lib/clauses'
import { runQuery, type QueryResult } from './lib/db'
import { XP_PER_LEVEL } from './lib/progress'
import { isMuted, playSound, setMuted as setSoundMuted } from './lib/sound'
import { formatTime } from './lib/speedrun'
import { compareResults } from './lib/validate'
import { useProgress } from './hooks/useProgress'

const SPEEDRUN_KEY = 'queryquest:speedrun:v1'

type Records = Record<number, number>

function loadRecords(): Records {
  try {
    const raw = localStorage.getItem(SPEEDRUN_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as unknown
      if (parsed && typeof parsed === 'object') {
        const records: Records = {}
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

export default function App() {
  const { progress, level, levelProgress, complete } = useProgress()
  const [records, setRecords] = useState<Records>(loadRecords)
  const [muted, setMutedState] = useState(isMuted)
  const [index, setIndex] = useState(0)
  const challenge = CHALLENGES[index]

  const [elapsed, setElapsed] = useState(0)
  const [timing, setTiming] = useState(false)
  const [recordPulse, setRecordPulse] = useState<number | null>(null)
  const timerStart = useRef<number | null>(null)
  const timingRef = useRef(false)

  const [query, setQuery] = useState(challenge.starter)
  const [result, setResult] = useState<QueryResult | null>(null)
  const [runId, setRunId] = useState(0)
  const [feedback, setFeedback] = useState<FeedbackState | null>(null)
  const [shake, setShake] = useState(false)
  const [burst, setBurst] = useState(0)
  const [running, setRunning] = useState(false)
  const [showHint, setShowHint] = useState(false)
  const [xpGain, setXpGain] = useState<{ amount: number; id: number } | null>(null)
  const [reaction, setReaction] = useState<MascotReaction | null>(null)
  const previousReactions = useRef<Set<string>>(new Set())

  const boss = bossForChallenge(challenge.id)
  const [battle, setBattle] = useState<BattleState>(() =>
    createBattle(bossForChallenge(CHALLENGES[0].id)),
  )
  const [damageEvents, setDamageEvents] = useState<DamageEvent[]>([])
  const [lastChecks, setLastChecks] = useState<ClauseCheck[]>([])
  const [bossState, setBossState] = useState<BossVisualState>('idle')

  const keywords = useMemo(() => detectKeywords(query), [query])
  const reactions = useMemo(() => detectReactions(query), [query])

  const joinTables = useMemo(() => {
    const matchFrom = query.match(/\bFROM\s+["'`]?(\w+)/i)
    const matchJoin = query.match(/\bJOIN\s+["'`]?(\w+)/i)
    if (!matchJoin) return null
    return {
      left: matchFrom?.[1] ?? 'tabela A',
      right: matchJoin[1],
    }
  }, [query])

  useEffect(() => {
    const fresh = [...reactions].filter((kw) => !previousReactions.current.has(kw))
    previousReactions.current = reactions
    if (fresh.length > 0) {
      setReaction({
        type: fresh[fresh.length - 1] as ReactionType,
        id: Date.now(),
      })
    }
  }, [reactions])

  const mood: MascotMood =
    feedback?.kind === 'error'
      ? 'error'
      : feedback?.kind === 'success'
        ? 'success'
        : query.trim()
          ? 'typing'
          : 'idle'

  function handleQueryChange(value: string) {
    setQuery(value)
    if (feedback) setFeedback(null)
  }

  useEffect(() => {
    localStorage.setItem(SPEEDRUN_KEY, JSON.stringify(records))
  }, [records])

  useEffect(() => {
    if (!timing) return
    const id = window.setInterval(() => {
      if (timerStart.current !== null) {
        setElapsed(performance.now() - timerStart.current)
      }
    }, 50)
    return () => window.clearInterval(id)
  }, [timing])

  function selectChallenge(nextIndex: number) {
    setIndex(nextIndex)
    setQuery(CHALLENGES[nextIndex].starter)
    setResult(null)
    setFeedback(null)
    setShowHint(false)
    setBattle(createBattle(bossForChallenge(CHALLENGES[nextIndex].id)))
    setDamageEvents([])
    setLastChecks([])
    setBossState('idle')
    timerStart.current = null
    timingRef.current = false
    setTiming(false)
    setElapsed(0)
    setRecordPulse(null)
  }

  function triggerShake() {
    setShake(false)
    window.setTimeout(() => setShake(true), 10)
    window.setTimeout(() => setShake(false), 300)
  }

  function toggleMute() {
    const next = !muted
    setSoundMuted(next)
    setMutedState(next)
  }

  function handleHint() {
    if (showHint) {
      setShowHint(false)
      return
    }
    if (battle.status !== 'fighting') return
    const next = spendHint(battle)
    if (!next) return
    setBattle(next)
    setShowHint(true)
  }

  function retryBattle() {
    setBattle(createBattle(boss))
    setDamageEvents([])
    setLastChecks([])
    setBossState('idle')
    setFeedback(null)
  }

  function animateBoss(turn: { state: BattleState; events: DamageEvent[] }) {
    if (turn.state.status === 'victory') {
      setBossState('dead')
      return
    }
    const bossWasHit = turn.events.some((event) => event.target === 'boss')
    const playerWasHit = turn.events.some((event) => event.target === 'player')
    setBossState(bossWasHit ? 'hit' : playerWasHit ? 'attack' : 'idle')
    window.setTimeout(() => setBossState('idle'), 700)
  }

  async function execute() {
    if (running || battle.status !== 'fighting') return
    setRunning(true)
    playSound('cast')

    // O cronômetro começa na primeira execução do desafio atual.
    if (timerStart.current === null) {
      timerStart.current = performance.now()
      timingRef.current = true
      setElapsed(0)
      setTiming(true)
    }

    try {
      const actual = await runQuery(query)
      const expected = await runQuery(challenge.solution)
      const verdict = compareResults(actual, expected, challenge.orderMatters)

      setResult(actual)
      setRunId((n) => n + 1)

      const evaluation = evaluateClauses(query, challenge.solution)
      const turn = resolveTurn(battle, evaluation, verdict.ok, boss)
      setBattle(turn.state)
      setDamageEvents(turn.events)
      setLastChecks(evaluation.checks)
      animateBoss(turn)

      if (verdict.ok) {
        const firstTime = complete(challenge.id, challenge.xp)

        // O cronômetro para no acerto e o recorde é salvo se for o melhor.
        let timeText = ''
        if (timingRef.current && timerStart.current !== null) {
          const finalMs = performance.now() - timerStart.current
          timingRef.current = false
          setTiming(false)
          setElapsed(finalMs)

          const previous = records[challenge.id]
          if (previous === undefined || finalMs < previous) {
            setRecords((current) => ({ ...current, [challenge.id]: finalMs }))
            setRecordPulse(Date.now())
            timeText = ` Novo recorde: ${formatTime(finalMs)}!`
          } else {
            timeText = ` Tempo: ${formatTime(finalMs)}.`
          }
        }

        if (firstTime) {
          setXpGain({ amount: challenge.xp, id: Date.now() })
        }
        setBurst((n) => n + 1)
        playSound('success')
        setFeedback({
          kind: 'success',
          id: Date.now(),
          text:
            (firstTime
              ? `Feitiço perfeito! +${challenge.xp} XP`
              : 'Feitiço perfeito! Você já dominou este desafio.') + timeText,
        })
      } else {
        playSound('error')
        setFeedback({ kind: 'error', id: Date.now(), text: verdict.message })
        triggerShake()
      }
    } catch (error) {
      setResult(null)
      playSound('error')
      const turn = resolveSyntaxError(battle, boss)
      setBattle(turn.state)
      setDamageEvents(turn.events)
      setLastChecks([])
      animateBoss(turn)
      setFeedback({
        kind: 'error',
        id: Date.now(),
        text:
          error instanceof Error
            ? error.message
            : 'Um demônio corrompeu sua query. Tente de novo.',
      })
      triggerShake()
    } finally {
      setRunning(false)
    }
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        event.preventDefault()
        void execute()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  return (
    <div className="min-h-screen font-sans">
      <a
        href="#editor"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:border focus:border-neon/60 focus:bg-panel focus:px-3 focus:py-2 focus:font-display focus:text-xs focus:text-neon"
      >
        Pular para o editor de query
      </a>
      <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2.5">
          <span className="font-display text-2xl leading-none tracking-tight text-ink">
            Query<span className="text-gold">Quest</span>
          </span>
          <span className="hidden items-center gap-1 font-display text-[10px] tracking-wider text-muted sm:flex">
            <Swords className="size-3 text-gold" aria-hidden /> APRENDA SQL JOGANDO
          </span>
          <div className="ml-auto flex items-center gap-3">
            <div className="relative">
              <span className="rounded-md border border-gold/40 bg-gold/10 px-2 py-1 font-display text-xs text-gold">
                Nv. {level}
              </span>
              {xpGain && (
                <span
                  key={xpGain.id}
                  className="qq-float-up absolute -top-7 right-0 whitespace-nowrap font-display text-xs text-neon"
                >
                  +{xpGain.amount} XP
                </span>
              )}
            </div>
            <div className="h-2 w-24 overflow-hidden rounded-full bg-panel-2 sm:w-40">
              <div
                className="qq-xp-fill qq-xp-stripes h-full w-full rounded-full"
                style={{ transform: `scaleX(${levelProgress})` }}
                role="progressbar"
                aria-label={`Progresso de XP no nível ${level}`}
                aria-valuemin={0}
                aria-valuemax={XP_PER_LEVEL}
                aria-valuenow={progress.xp % XP_PER_LEVEL}
                aria-valuetext={`${progress.xp % XP_PER_LEVEL} de ${XP_PER_LEVEL} XP para o próximo nível`}
              />
            </div>
            <span className="font-mono text-[11px] text-muted">
              {progress.xp} XP
            </span>
            <SoundToggle muted={muted} onToggle={toggleMute} />
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-4 px-4 py-5 lg:grid-cols-[250px_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-16 lg:self-start">
          <div className="rounded-2xl border border-line bg-panel/60 p-3">
            <div className="mb-2 flex items-center gap-2 px-1 font-display text-xs text-muted">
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
                    <ol className="space-y-1">
                      {entries.map(({ item, i }) => {
                        const done = progress.completed.includes(item.id)
                        const unlocked =
                          i === 0 || progress.completed.includes(CHALLENGES[i - 1].id)
                        const current = i === index
                        return (
                          <li key={item.id}>
                            <button
                              type="button"
                              onClick={() => unlocked && selectChallenge(i)}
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
                                className={`flex size-6 shrink-0 items-center justify-center rounded-md border font-mono text-[10px] ${
                                  done
                                    ? 'border-neon/50 bg-neon/10 text-neon'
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
          </div>
        </aside>

        <section className="relative min-w-0">
          <Confetti burstId={burst} />

          <article className="qq-frame relative overflow-hidden rounded-2xl border border-line bg-panel/70 p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md border border-gold/40 bg-gold/10 px-2 py-0.5 font-display text-[10px] text-gold">
                DESAFIO {challenge.id}
              </span>
              <span
                className="flex items-center gap-0.5 text-gold"
                role="img"
                aria-label={`Dificuldade ${challenge.difficulty} de 3`}
              >
                {Array.from({ length: 3 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`size-3 ${
                      i < challenge.difficulty ? 'fill-gold' : 'opacity-25'
                    }`}
                    aria-hidden
                  />
                ))}
              </span>
              {progress.completed.includes(challenge.id) && (
                <span className="flex items-center gap-1 rounded-md border border-neon/40 bg-neon/10 px-2 py-0.5 font-display text-[10px] text-neon">
                  <Check className="size-3" aria-hidden /> DOMINADO
                </span>
              )}
              <SpeedrunTimer
                elapsedMs={elapsed}
                running={timing}
                recordMs={records[challenge.id] ?? null}
                recordId={recordPulse}
              />
            </div>
            <h1 className="mt-2 font-display text-2xl text-ink sm:text-3xl">
              {challenge.title}
            </h1>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
              {challenge.mission}
            </p>
          </article>

          <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1fr)_290px]">
            <div className="min-w-0 space-y-3">
              <BossArena
                boss={boss}
                battle={battle}
                events={damageEvents}
                checks={lastChecks}
                bossState={bossState}
                onRetry={retryBattle}
              />

              <div className="rounded-2xl border border-line bg-panel/70 p-3">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-muted">
                    <Terminal className="size-3.5" aria-hidden /> GRIMÓRIO SQL
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setQuery(challenge.starter)
                        setResult(null)
                        setFeedback(null)
                      }}
                      className="flex size-8 items-center justify-center rounded-lg border border-line text-muted transition-colors duration-150 hover:text-ink"
                      aria-label="Restaurar query inicial"
                    >
                      <RotateCcw className="size-3.5" aria-hidden />
                    </button>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      onClick={() => void execute()}
                      disabled={running || battle.status !== 'fighting'}
                      aria-busy={running}
                      aria-label="Conjurar query (Ctrl+Enter)"
                      className="flex items-center gap-1.5 rounded-lg border border-neon/60 bg-neon/15 px-3 py-1.5 font-display text-xs text-neon transition-colors duration-150 hover:bg-neon/25 disabled:opacity-50"
                    >
                      <Play className="size-3.5" aria-hidden />
                      {running ? 'CONJURANDO...' : 'CONJURAR'}
                    </motion.button>
                  </div>
                </div>

                <SpellBar active={keywords} />

                <div id="editor" tabIndex={-1} className="mt-2 rounded-xl">
                  <CodeEditor value={query} onChange={handleQueryChange} shake={shake} />
                </div>

                <div className="mt-2 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={handleHint}
                    disabled={
                      !showHint &&
                      (battle.status !== 'fighting' || battle.playerHp <= HINT_COST)
                    }
                    aria-expanded={showHint}
                    aria-controls="challenge-hint"
                    className="flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[11px] text-gold/90 transition-colors duration-150 hover:bg-gold/10 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Lightbulb className="size-3.5" aria-hidden />
                    {showHint ? 'esconder dica' : `pedir dica (−${HINT_COST} HP)`}
                  </button>
                  <span id="editor-hint" className="font-mono text-[10px] text-muted/60">
                    Ctrl+Enter para conjurar · Esc sai do editor
                  </span>
                </div>

                {showHint && (
                  <p
                    id="challenge-hint"
                    className="mt-2 rounded-lg border border-gold/30 bg-gold/5 px-3 py-2 text-xs text-gold/90"
                  >
                    {challenge.hint}
                  </p>
                )}
              </div>

              <Feedback feedback={feedback} />

              {feedback?.kind === 'success' && index < CHALLENGES.length - 1 && (
                <button
                  type="button"
                  onClick={() => selectChallenge(index + 1)}
                  className="flex items-center gap-1.5 rounded-lg border border-gold/50 bg-gold/10 px-3 py-1.5 font-display text-xs text-gold transition-colors duration-150 hover:bg-gold/20"
                >
                  PRÓXIMO DESAFIO <ChevronRight className="size-3.5" aria-hidden />
                </button>
              )}

              <ResultTable result={result} runId={runId} />
            </div>

            <div className="space-y-3">
              <MascotPanel mood={mood} reaction={reaction} />
              <SchemaPanel query={query} />
              <JoinScene
                active={joinTables !== null}
                leftTable={joinTables?.left ?? 'tabela A'}
                rightTable={joinTables?.right ?? 'tabela B'}
              />
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}

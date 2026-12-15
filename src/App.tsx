import {
  Check,
  ChevronRight,
  Eye,
  Lightbulb,
  Play,
  RotateCcw,
  Star,
  Terminal,
} from 'lucide-react'
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { BossArena } from './components/BossArena'
import { Confetti } from './components/Confetti'
import { Feedback, type FeedbackState } from './components/Feedback'
import { Header } from './components/Header'
import { JoinScene } from './components/JoinScene'
import { JourneySidebar } from './components/JourneySidebar'
import { Onboarding } from './components/Onboarding'
import { MascotPanel, type MascotMood, type MascotReaction, type ReactionType } from './components/Mascot'
import { ResultTable } from './components/ResultTable'
import { RushBanner } from './components/RushBanner'
import { SchemaPanel } from './components/SchemaPanel'
import { SpeedrunTimer } from './components/SpeedrunTimer'
import { SpellBar } from './components/SpellBar'
import { HINT_COST } from './lib/battle'
import { bossForChallenge } from './lib/bosses'
import { CHALLENGES, detectKeywords, detectReactions } from './lib/challenges'
import { evaluateClauses } from './lib/clauses'
import { dailyChallenge } from './lib/daily'
import { preloadDb, runQuery, type QueryResult } from './lib/db'
import { relicBonuses } from './lib/relics'
import { exportProgress, importProgress } from './lib/savefile'
import {
  initialRush,
  isBetterRushRecord,
  loadRushRecord,
  registerRushVictory,
  rushElapsed,
  saveRushRecord,
  startRush as startRushState,
  stopRush,
  type RushState,
} from './lib/rush'
import { isMuted, playSound, setMuted as setSoundMuted } from './lib/sound'
import {
  formatTime,
  loadSpeedrunRecords,
  saveSpeedrunRecords,
  type SpeedrunRecords,
} from './lib/speedrun'
import { compareResults } from './lib/validate'
import { useBattle } from './hooks/useBattle'
import { useProgress } from './hooks/useProgress'

// CodeMirror é pesado: só carrega quando o editor aparece.
const CodeEditor = lazy(() =>
  import('./components/CodeEditor').then((module) => ({
    default: module.CodeEditor,
  })),
)

type Records = SpeedrunRecords

interface Attempt {
  id: number
  query: string
  ok: boolean
  summary: string
}

type SaveMessage = { kind: 'success' | 'error'; text: string }

export default function App() {
  const { progress, level, levelProgress, complete, claimDailyBonus, reset, reload } =
    useProgress()
  const [records, setRecords] = useState<Records>(loadSpeedrunRecords)
  const [muted, setMutedState] = useState(isMuted)
  const [saveMessage, setSaveMessage] = useState<SaveMessage | null>(null)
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
  const [attempts, setAttempts] = useState(0)
  const [attemptsLog, setAttemptsLog] = useState<Attempt[]>([])
  const [showHint, setShowHint] = useState(false)
  const [xpGain, setXpGain] = useState<{ amount: number; id: number } | null>(null)
  const [reaction, setReaction] = useState<MascotReaction | null>(null)
  const previousReactions = useRef<Set<string>>(new Set())
  const preloadRequested = useRef(false)

  const [rush, setRush] = useState<RushState>(initialRush)
  const [rushElapsedMs, setRushElapsedMs] = useState(0)
  const [rushRecord, setRushRecord] = useState<number | null>(() => loadRushRecord())
  const rushTimeout = useRef<number | null>(null)

  const boss = bossForChallenge(challenge.id)
  const battleApi = useBattle(boss, relicBonuses(level))
  const { battle, damageEvents, lastChecks, bossState } = battleApi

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

  // O foco no editor é o primeiro sinal de que o jogador vai conjurar:
  // pré-carregar o wasm aqui esconde o ~1s de boot da primeira query.
  function handleEditorFocus() {
    if (preloadRequested.current) return
    preloadRequested.current = true
    void preloadDb()
  }

  useEffect(() => {
    if (!rush.active) return
    const id = window.setInterval(() => {
      setRushElapsedMs(rushElapsed(rush, performance.now()))
    }, 100)
    return () => window.clearInterval(id)
  }, [rush])

  useEffect(() => {
    saveSpeedrunRecords(records)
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
    battleApi.reset(bossForChallenge(CHALLENGES[nextIndex].id))
    setAttempts(0)
    setAttemptsLog([])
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

  function handleExport() {
    try {
      const save = exportProgress()
      const blob = new Blob([JSON.stringify(save, null, 2)], {
        type: 'application/json',
      })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'queryquest-save.json'
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
      setSaveMessage({ kind: 'success', text: 'Progresso exportado.' })
    } catch {
      setSaveMessage({
        kind: 'error',
        text: 'Não foi possível exportar o progresso.',
      })
    }
  }

  function handleImport(file: File) {
    const reader = new FileReader()
    reader.onload = () => {
      const result = importProgress(String(reader.result ?? ''))
      if (!result.ok) {
        setSaveMessage({ kind: 'error', text: result.error })
        return
      }
      reload()
      setRecords(loadSpeedrunRecords())
      setRushRecord(loadRushRecord())
      setSaveMessage({ kind: 'success', text: 'Progresso importado!' })
    }
    reader.onerror = () => {
      setSaveMessage({ kind: 'error', text: 'Não foi possível ler o arquivo.' })
    }
    reader.readAsText(file)
  }

  function handleHint() {
    if (showHint) {
      setShowHint(false)
      return
    }
    if (battleApi.hint()) setShowHint(true)
  }

  function retryBattle() {
    battleApi.retry(boss)
    setFeedback(null)
  }

  function handleReset() {
    reset()
    selectChallenge(0)
  }

  function recordAttempt(summary: string, ok: boolean) {
    setAttemptsLog((log) =>
      [
        {
          id: Date.now(),
          query: query.trim().replace(/\s+/g, ' ') || '(vazio)',
          ok,
          summary,
        },
        ...log,
      ].slice(0, 5),
    )
  }

  function clearRushTimeout() {
    if (rushTimeout.current !== null) {
      window.clearTimeout(rushTimeout.current)
      rushTimeout.current = null
    }
  }

  function beginRush() {
    clearRushTimeout()
    selectChallenge(0)
    setRush(startRushState(performance.now()))
    setRushElapsedMs(0)
  }

  function abortRush() {
    clearRushTimeout()
    setRush((current) => stopRush(current))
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
      const status = battleApi.resolve(evaluation, verdict.ok, boss)
      if (rush.active && status === 'defeat') abortRush()
      recordAttempt(
        verdict.ok
          ? 'resolvido'
          : `${evaluation.wrongs} erro(s) · ${evaluation.missing} faltando`,
        verdict.ok,
      )

      // Sfx de combate: impacto no boss e dano no jogador espelham os eventos do turno.
      const bossTurnEvent = evaluation.hits > 0 || verdict.ok
      const playerTurnEvent =
        evaluation.wrongs > 0 ||
        (!verdict.ok && evaluation.hits === 0 && evaluation.wrongs === 0)
      if (bossTurnEvent) playSound('hit')
      if (playerTurnEvent) playSound('hurt')

      if (verdict.ok) {
        const firstTime = complete(challenge.id, challenge.xp)

        // O desafio do dia rende um bônus fixo, uma vez por dia.
        const now = new Date()
        const dailyBonusXp =
          dailyChallenge(now).id === challenge.id ? claimDailyBonus(now) : 0
        const gainedXp = (firstTime ? challenge.xp : 0) + dailyBonusXp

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

        if (gainedXp > 0) {
          setXpGain({ amount: gainedXp, id: Date.now() })
        }
        setBurst((n) => n + 1)
        playSound('success')
        const bonusText =
          dailyBonusXp > 0 ? ` Bônus diário: +${dailyBonusXp} XP.` : ''
        setFeedback({
          kind: 'success',
          id: Date.now(),
          text:
            (firstTime
              ? `Feitiço perfeito! +${challenge.xp} XP`
              : 'Feitiço perfeito! Você já dominou este desafio.') +
            bonusText +
            timeText,
        })

        if (rush.active) {
          const outcome = registerRushVictory(rush, CHALLENGES.length)
          setRush(outcome.state)
          if (outcome.finished) {
            const finalMs = rushElapsed(rush, performance.now())
            setRushElapsedMs(finalMs)
            if (isBetterRushRecord(finalMs, rushRecord)) {
              setRushRecord(finalMs)
              saveRushRecord(finalMs)
            }
            setFeedback({
              kind: 'success',
              id: Date.now(),
              text: `BOSS RUSH COMPLETO em ${formatTime(finalMs)}!`,
            })
          } else {
            rushTimeout.current = window.setTimeout(
              () => selectChallenge(index + 1),
              1600,
            )
          }
        }
      } else {
        playSound('error')
        setAttempts((n) => n + 1)
        setFeedback({ kind: 'error', id: Date.now(), text: verdict.message })
        triggerShake()
      }
    } catch (error) {
      setResult(null)
      playSound('error')
      playSound('hurt')
      setAttempts((n) => n + 1)
      const status = battleApi.fail(boss)
      if (rush.active && status === 'defeat') abortRush()
      recordAttempt('erro de sintaxe', false)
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
      <Header
        level={level}
        levelProgress={levelProgress}
        xp={progress.xp}
        xpGain={xpGain}
        muted={muted}
        onToggleMute={toggleMute}
      />

      <main className="mx-auto grid max-w-7xl gap-4 px-4 py-5 lg:grid-cols-[250px_minmax(0,1fr)]">
        <JourneySidebar
          progress={progress}
          index={index}
          onSelect={selectChallenge}
          onReset={handleReset}
          onExport={handleExport}
          onImport={handleImport}
          saveMessage={saveMessage}
        />

        <section className="relative min-w-0">
          <Confetti burstId={burst} />

          <Onboarding />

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
            <h1 className="qq-title mt-2 text-2xl text-ink sm:text-3xl">
              {challenge.title}
            </h1>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
              {challenge.mission}
            </p>
          </article>

          <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1fr)_290px]">
            <div className="min-w-0 space-y-3">
              <RushBanner
                rush={rush}
                elapsedMs={rushElapsedMs}
                recordMs={rushRecord}
                total={CHALLENGES.length}
                onStart={beginRush}
                onAbort={abortRush}
              />

              <BossArena
                boss={boss}
                battle={battle}
                events={damageEvents}
                checks={lastChecks}
                bossState={bossState}
                turnId={runId}
                onRetry={retryBattle}
              />

              <div className="rounded-2xl border border-line bg-panel/70 p-3">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div className="qq-label flex items-center gap-2">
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
                    <button
                      type="button"
                      onClick={() => void execute()}
                      disabled={running || battle.status !== 'fighting'}
                      aria-busy={running}
                      aria-label="Conjurar query (Ctrl+Enter)"
                      className="qq-btn flex items-center gap-1.5 rounded-lg border border-neon/60 bg-neon/15 px-3 py-1.5 font-display text-xs text-neon hover:bg-neon/25 disabled:opacity-50"
                    >
                      <Play className="size-3.5" aria-hidden />
                      {running ? 'CONJURANDO...' : 'CONJURAR'}
                    </button>
                  </div>
                </div>

                <SpellBar active={keywords} />

                <div id="editor" tabIndex={-1} className="mt-2 rounded-xl">
                  <Suspense
                    fallback={
                      <div className="h-[170px] animate-pulse rounded-xl border border-line bg-[#0e0c1f]" />
                    }
                  >
                    <CodeEditor
                      value={query}
                      onChange={handleQueryChange}
                      shake={shake}
                      onFocus={handleEditorFocus}
                    />
                  </Suspense>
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

              {attemptsLog.length > 0 && (
                <details className="rounded-xl border border-line bg-panel/60 p-3">
                  <summary className="qq-plaque cursor-pointer list-none">
                    TENTATIVAS ({attemptsLog.length})
                  </summary>
                  <ol className="mt-2 space-y-1">
                    {attemptsLog.map((attempt) => (
                      <li
                        key={attempt.id}
                        className="flex items-baseline gap-2 font-mono text-[10px]"
                      >
                        <span className={attempt.ok ? 'text-neon' : 'text-rose'}>
                          {attempt.ok ? '✓' : '✗'}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-muted">
                          {attempt.query}
                        </span>
                        <span
                          className={`shrink-0 ${attempt.ok ? 'text-neon' : 'text-rose'}`}
                        >
                          {attempt.summary}
                        </span>
                      </li>
                    ))}
                  </ol>
                </details>
              )}

              {attempts >= 3 && !progress.completed.includes(challenge.id) && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery(challenge.solution)
                    setFeedback(null)
                  }}
                  className="qq-btn flex items-center gap-1.5 rounded-lg border border-line bg-panel px-3 py-1.5 font-display text-xs text-muted hover:text-ink"
                >
                  <Eye className="size-3.5" aria-hidden />
                  REVELAR SOLUÇÃO ({attempts} TENTATIVAS)
                </button>
              )}

              {feedback?.kind === 'success' && index < CHALLENGES.length - 1 && (
                <button
                  type="button"
                  onClick={() => selectChallenge(index + 1)}
                  className="qq-btn flex items-center gap-1.5 rounded-lg border border-gold/50 bg-gold/10 px-3 py-1.5 font-display text-xs text-gold hover:bg-gold/20"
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

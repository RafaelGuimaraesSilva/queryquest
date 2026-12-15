export interface Attempt {
  id: number
  query: string
  ok: boolean
  summary: string
}

interface Props {
  attempts: Attempt[]
}

export function AttemptLog({ attempts }: Props) {
  if (attempts.length === 0) return null

  return (
    <details className="rounded-xl border border-line bg-panel/60 p-3">
      <summary className="qq-plaque cursor-pointer list-none">
        TENTATIVAS ({attempts.length})
      </summary>
      <ol className="mt-2 space-y-1">
        {attempts.map((attempt) => (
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
            <span className={`shrink-0 ${attempt.ok ? 'text-neon' : 'text-rose'}`}>
              {attempt.summary}
            </span>
          </li>
        ))}
      </ol>
    </details>
  )
}

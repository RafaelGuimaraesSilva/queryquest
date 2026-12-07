import { Database, Sparkles } from 'lucide-react'

interface Props {
  active: boolean
  leftTable: string
  rightTable: string
}

function TableCard({ name, side }: { name: string; side: 'left' | 'right' }) {
  return (
    <div
      className={`flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-violet/40 bg-panel-2 px-3 py-2 ${
        side === 'left' ? 'qq-join-left' : 'qq-join-right'
      }`}
    >
      <Database className="size-4 shrink-0 text-violet" aria-hidden />
      <span className="truncate font-mono text-xs text-ink">{name}</span>
    </div>
  )
}

export function JoinScene({ active, leftTable, rightTable }: Props) {
  if (!active) {
    return (
      <div className="rounded-xl border border-dashed border-line/70 px-3 py-4 text-center text-[11px] text-muted/70">
        Escreva um <span className="font-mono text-violet">JOIN</span> e veja as tabelas
        se unirem aqui.
      </div>
    )
  }

  return (
    <div className="relative overflow-hidden rounded-xl border border-violet/30 bg-violet/5 px-3 py-4">
      <div className="relative flex items-center gap-1">
        <TableCard name={leftTable} side="left" />
        <div className="relative z-10 flex shrink-0 items-center justify-center">
          <span className="qq-join-ring absolute size-10 rounded-full border border-neon/60" />
          <span className="qq-join-flash flex items-center gap-1 rounded-full border border-neon/60 bg-bg px-2 py-1 font-display text-[10px] text-neon">
            <Sparkles className="size-3" aria-hidden /> JOIN
          </span>
        </div>
        <TableCard name={rightTable} side="right" />
      </div>
      <p className="mt-3 text-center text-[10px] text-muted">
        as linhas se conectam pela chave em comum
      </p>
    </div>
  )
}

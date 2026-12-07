import { ScrollText } from 'lucide-react'

const TABLES = [
  {
    name: 'adventurers',
    columns: ['id', 'name', 'class', 'level', 'gold'],
  },
  {
    name: 'quests',
    columns: ['id', 'title', 'difficulty', 'reward', 'adventurer_id'],
  },
  {
    name: 'items',
    columns: ['id', 'name', 'price', 'rarity', 'quest_id'],
  },
]

interface Props {
  query: string
}

export function SchemaPanel({ query }: Props) {
  const upper = query.toUpperCase()

  return (
    <div className="rounded-xl border border-line bg-panel/70 p-3">
      <div className="mb-2 flex items-center gap-2 text-xs font-semibold tracking-wide text-muted">
        <ScrollText className="size-3.5" aria-hidden />
        GRIMÓRIO DE TABELAS
      </div>
      <div className="space-y-2">
        {TABLES.map((table) => {
          const mentioned = upper.includes(table.name.toUpperCase())
          return (
            <div
              key={table.name}
              className={`rounded-lg border px-2.5 py-2 transition-colors duration-150 ${
                mentioned
                  ? 'border-neon/50 bg-neon/5'
                  : 'border-line/70 bg-panel-2/40'
              }`}
            >
              <div
                className={`font-mono text-[11px] ${
                  mentioned ? 'text-neon' : 'text-ink'
                }`}
              >
                {table.name}
              </div>
              <div className="mt-0.5 flex flex-wrap gap-x-2 gap-y-0.5 font-mono text-[10px] text-muted">
                {table.columns.map((col) => (
                  <span key={col}>{col}</span>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

import type { QueryResult } from '../lib/db'

interface Props {
  result: QueryResult | null
  /** muda a cada execução para reiniciar a animação das linhas */
  runId: number
}

export function ResultTable({ result, runId }: Props) {
  if (!result) {
    return (
      <div
        className="flex h-28 items-center justify-center rounded-xl border border-dashed border-line/70 text-xs text-muted/70"
        role="status"
      >
        Execute uma query para invocar o pergaminho de resultados.
      </div>
    )
  }

  if (result.columns.length === 0) {
    return (
      <div
        className="flex h-28 items-center justify-center rounded-xl border border-line bg-panel/60 text-xs text-muted"
        role="status"
      >
        Query executada sem linhas de resultado.
      </div>
    )
  }

  return (
    <div
      className="overflow-hidden rounded-xl border border-line"
      key={runId}
      role="region"
      aria-label={`Resultado da query: ${result.values.length} linha(s) em ${result.columns.length} coluna(s)`}
    >
      <div className="max-h-64 overflow-auto">
        <table className="w-full border-collapse font-mono text-xs">
          <caption className="sr-only">
            Resultado da query, {result.values.length} linha(s) e{' '}
            {result.columns.length} coluna(s)
          </caption>
          <thead className="sticky top-0 bg-panel-2">
            <tr>
              {result.columns.map((col) => (
                <th
                  key={col}
                  scope="col"
                  className="border-b border-line px-3 py-2 text-left font-semibold text-violet"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {result.values.map((row, rowIndex) => (
              <tr
                key={rowIndex}
                className="qq-row-in odd:bg-panel/40 hover:bg-violet/5"
                style={{ animationDelay: `${Math.min(rowIndex, 14) * 40}ms` }}
              >
                {row.map((cell, cellIndex) => (
                  <td
                    key={cellIndex}
                    className="border-b border-line/40 px-3 py-1.5 text-ink"
                  >
                    {cell === null ? (
                      <span className="text-muted">NULL</span>
                    ) : (
                      String(cell)
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="border-t border-line bg-panel/60 px-3 py-1.5 text-[10px] text-muted">
        {result.values.length} linha(s) · {result.columns.length} coluna(s)
      </div>
    </div>
  )
}

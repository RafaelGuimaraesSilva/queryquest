/** Formata milissegundos como cronômetro: 3.42s ou 1:03.42 */
export function formatTime(ms: number): string {
  const totalSeconds = Math.round(ms / 10) / 100
  if (totalSeconds < 60) return `${totalSeconds.toFixed(2)}s`
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds - minutes * 60
  return `${minutes}:${seconds.toFixed(2).padStart(5, '0')}`
}

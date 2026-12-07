import { useMemo } from 'react'

const COLORS = ['#7cfc9a', '#a78bfa', '#fbbf24', '#fb7185', '#60a5fa']

/** PRNG determinístico: mesma seed, mesmo confetti (e nada de impureza no render). */
function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function makePieces(burstId: number) {
  const random = mulberry32(burstId * 7919 + 13)
  return Array.from({ length: 26 }, (_, i) => ({
    id: `${burstId}-${i}`,
    left: random() * 100,
    delay: random() * 0.25,
    duration: 0.9 + random() * 0.5,
    color: COLORS[i % COLORS.length],
    size: 4 + random() * 5,
    rotate: random() * 360,
  }))
}

interface Props {
  /** muda a cada acerto para reiniciar a animação */
  burstId: number
}

export function Confetti({ burstId }: Props) {
  const pieces = useMemo(() => makePieces(burstId), [burstId])

  if (!burstId) return null

  return (
    <div
      key={burstId}
      className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
      aria-hidden
    >
      {pieces.map((p) => (
        <span
          key={p.id}
          className="qq-confetti-piece absolute top-0 block rounded-[2px]"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size * 1.6,
            backgroundColor: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            transform: `rotate(${p.rotate}deg)`,
          }}
        />
      ))}
    </div>
  )
}

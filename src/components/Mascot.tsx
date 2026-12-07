import {
  ArrowUpDown,
  DoorOpen,
  Layers,
  Merge,
  Scissors,
  Search,
  Sparkles,
  type LucideIcon,
} from 'lucide-react'

export type MascotMood = 'idle' | 'typing' | 'error' | 'success'

export type ReactionType =
  | 'SELECT'
  | 'FROM'
  | 'WHERE'
  | 'JOIN'
  | 'GROUP BY'
  | 'ORDER BY'
  | 'LIMIT'

export interface MascotReaction {
  type: ReactionType
  id: number
}

const REACTIONS: Record<ReactionType, { icon: LucideIcon; label: string }> = {
  SELECT: { icon: Sparkles, label: 'SELECT · revelar' },
  FROM: { icon: DoorOpen, label: 'FROM · invocar' },
  WHERE: { icon: Search, label: 'WHERE · filtrar' },
  JOIN: { icon: Merge, label: 'JOIN · unir' },
  'GROUP BY': { icon: Layers, label: 'GROUP BY · agrupar' },
  'ORDER BY': { icon: ArrowUpDown, label: 'ORDER BY · ordenar' },
  LIMIT: { icon: Scissors, label: 'LIMIT · cortar' },
}

const MOOD_TEXT: Record<MascotMood, string> = {
  idle: 'O mago aguarda seu feitiço...',
  typing: 'O mago observa cada runa...',
  error: 'O feitiço saiu torto!',
  success: 'Feitiço perfeito!',
}

function star(cx: number, cy: number, radius: number): string {
  const points: string[] = []
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? radius : radius * 0.45
    const angle = (Math.PI / 5) * i - Math.PI / 2
    points.push(`${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`)
  }
  return `M${points.join(' L')} Z`
}

interface Props {
  mood: MascotMood
  reaction: MascotReaction | null
}

export function MascotPanel({ mood, reaction }: Props) {
  const reactionInfo = reaction ? REACTIONS[reaction.type] : null
  const ReactionIcon = reactionInfo?.icon

  return (
    <div className="rounded-xl border border-line bg-panel/70 p-3">
      <div className="mb-1 flex items-center gap-2 text-xs font-semibold tracking-wide text-muted">
        <Sparkles className="size-3.5" aria-hidden /> O MAGO QUERY
      </div>

      <div className="relative flex flex-col items-center pt-4">
        {reactionInfo && ReactionIcon && reaction && (
          <span
            key={reaction.id}
            className="qq-emote absolute -top-1 left-1/2 z-10 flex items-center gap-1 whitespace-nowrap rounded-full border border-neon/50 bg-bg px-2 py-0.5 font-display text-[9px] text-neon"
          >
            <ReactionIcon className="size-3" aria-hidden />
            {reactionInfo.label}
          </span>
        )}

        <svg
          viewBox="0 0 140 150"
          className={`h-32 w-auto ${
            mood === 'error' ? 'qq-mascot--error animate-shake' : ''
          }`}
          role="img"
          aria-label="Mago Query, o mascote que reage à sua query"
        >
          <defs>
            <linearGradient id="qq-cape" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6d57e0" />
              <stop offset="100%" stopColor="#3b2d8f" />
            </linearGradient>
            <filter id="qq-glow" x="-200%" y="-200%" width="400%" height="400%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <ellipse cx="70" cy="143" rx="30" ry="4.5" fill="rgba(0,0,0,0.35)" />

          <g className={mood === 'success' ? 'qq-mascot-jump' : ''}>
            <g className={mood === 'error' ? '' : 'qq-mascot-bob'}>
              {/* corpo / capa */}
              <path
                d="M48 96 Q70 86 92 96 L99 130 Q70 141 41 130 Z"
                fill="url(#qq-cape)"
              />
              <path
                d="M50 99 Q70 93 90 99 L89 105 Q70 99 51 105 Z"
                fill="#fbbf24"
                opacity="0.75"
              />

              {/* pés */}
              <ellipse cx="57" cy="136" rx="8" ry="4" fill="#241c4a" />
              <ellipse cx="83" cy="136" rx="8" ry="4" fill="#241c4a" />

              {/* cabeça */}
              <circle cx="70" cy="76" r="23" fill="#f7d8c4" />
              <circle cx="57" cy="84" r="3" fill="#f59e9e" opacity="0.5" />
              <circle cx="83" cy="84" r="3" fill="#f59e9e" opacity="0.5" />

              {/* olhos */}
              {mood === 'error' ? (
                <g stroke="#241c4a" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M58 72 L66 80 M66 72 L58 80" />
                  <path d="M74 72 L82 80 M82 72 L74 80" />
                </g>
              ) : mood === 'success' ? (
                <g fill="#fbbf24">
                  <path d={star(62, 76, 5)} />
                  <path d={star(78, 76, 5)} />
                </g>
              ) : (
                <g className="qq-mascot-eyes">
                  <ellipse cx="62" cy="76" rx="3.6" ry="4.2" fill="#241c4a" />
                  <ellipse cx="78" cy="76" rx="3.6" ry="4.2" fill="#241c4a" />
                  <circle cx="63.2" cy="74.6" r="1.1" fill="#fff" />
                  <circle cx="79.2" cy="74.6" r="1.1" fill="#fff" />
                </g>
              )}

              {/* boca */}
              <path
                d={
                  mood === 'error'
                    ? 'M66 89 Q70 85 74 89'
                    : mood === 'success'
                      ? 'M64 85 Q70 92 76 85'
                      : 'M66 86 Q70 89 74 86'
                }
                stroke="#b96a5d"
                strokeWidth="2"
                fill={mood === 'success' ? '#b96a5d' : 'none'}
                strokeLinecap="round"
              />

              {/* braço esquerdo */}
              <path
                d="M49 103 Q39 101 35 95"
                stroke="#f7d8c4"
                strokeWidth="6"
                strokeLinecap="round"
                fill="none"
              />
              <circle cx="34" cy="94" r="4" fill="#f7d8c4" />

              {/* braço com varinha */}
              <g
                key={reaction?.id ?? 'rest'}
                className={reaction ? 'qq-mascot-cast' : ''}
              >
                <path
                  d="M91 103 Q102 99 108 93"
                  stroke="#f7d8c4"
                  strokeWidth="6"
                  strokeLinecap="round"
                  fill="none"
                />
                <circle cx="109" cy="92" r="4" fill="#f7d8c4" />
                <line
                  x1="107"
                  y1="94"
                  x2="120"
                  y2="73"
                  stroke="#c99a3f"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <circle
                  cx="121"
                  cy="71"
                  r="4.5"
                  fill="#7cfc9a"
                  filter="url(#qq-glow)"
                />
              </g>

              {/* chapéu */}
              <g className="qq-mascot-hat">
                <ellipse cx="70" cy="58" rx="31" ry="7" fill="#41309c" />
                <path
                  d="M46 58 Q56 26 84 16 Q86 34 94 58 Q70 51 46 58 Z"
                  fill="#5540c9"
                />
                <path
                  d="M46 58 Q70 51 94 58 Q70 62 46 58 Z"
                  fill="#3b2d8f"
                  opacity="0.6"
                />
                <path d={star(76, 34, 4.5)} fill="#fbbf24" />
              </g>
            </g>
          </g>
        </svg>

        <p className="mt-1 min-h-[16px] text-center text-[11px] text-muted">
          {MOOD_TEXT[mood]}
        </p>
      </div>
    </div>
  )
}

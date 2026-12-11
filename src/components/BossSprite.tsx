export type BossVisualState = 'idle' | 'hit' | 'attack' | 'dead'

interface Props {
  accent: string
  state: BossVisualState
  finisher?: boolean
}

export function BossSprite({ accent, state, finisher = false }: Props) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={`qq-boss qq-boss--${state}${
        finisher ? ' qq-boss--finisher' : ''
      } h-24 w-24 sm:h-28 sm:w-28`}
      aria-hidden
    >
      <ellipse cx="60" cy="112" rx="30" ry="5" fill="rgba(0,0,0,0.4)" />
      <g className="qq-boss-float">
        {/* chifres */}
        <path d="M36 42 Q24 24 36 16 Q38 30 48 38 Z" fill={accent} opacity="0.85" />
        <path d="M84 42 Q96 24 84 16 Q82 30 72 38 Z" fill={accent} opacity="0.85" />

        {/* braços */}
        <path
          d="M32 72 Q16 74 12 86"
          stroke={accent}
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M88 72 Q104 74 108 86"
          stroke={accent}
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />

        {/* corpo */}
        <path
          d="M32 62 Q32 36 60 36 Q88 36 88 62 L86 92 Q86 106 60 106 Q34 106 34 92 Z"
          fill="#1b1738"
          stroke={accent}
          strokeWidth="2.5"
        />
        <path
          d="M42 80 Q60 72 78 80 L76 98 Q60 104 44 98 Z"
          fill={accent}
          opacity="0.12"
        />

        {/* olho */}
        <circle cx="60" cy="60" r="15" fill="#0b0918" stroke={accent} strokeWidth="2" />
        <circle cx="60" cy="60" r="7" fill={accent} />
        <circle cx="62.5" cy="57.5" r="2.2" fill="#fff" />

        {/* boca dentada */}
        <path
          d="M46 86 Q60 94 74 86"
          stroke={accent}
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M50 88 L54 92 L58 89 L62 93 L66 89 L70 92 L74 88"
          stroke={accent}
          strokeWidth="1.2"
          fill="none"
        />

        {/* núcleo */}
        <circle cx="60" cy="100" r="3" fill={accent} />

        {/* partículas de dados */}
        <rect x="18" y="40" width="3" height="3" fill={accent} opacity="0.6" className="qq-boss-particle" />
        <rect x="98" y="52" width="2.5" height="2.5" fill={accent} opacity="0.5" className="qq-boss-particle" />
        <rect x="24" y="56" width="2" height="2" fill={accent} opacity="0.4" className="qq-boss-particle" />
      </g>
    </svg>
  )
}

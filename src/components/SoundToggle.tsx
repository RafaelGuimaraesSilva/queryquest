import { motion, useReducedMotion } from 'framer-motion'
import { Volume2, VolumeX } from 'lucide-react'

interface Props {
  muted: boolean
  onToggle: () => void
}

export function SoundToggle({ muted, onToggle }: Props) {
  const reduce = useReducedMotion()

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={muted}
      aria-label={muted ? 'Ativar efeitos sonoros' : 'Silenciar efeitos sonoros'}
      className="flex size-8 items-center justify-center rounded-lg border border-line text-muted transition-colors duration-150 hover:text-ink"
    >
      <motion.span
        key={muted ? 'off' : 'on'}
        initial={reduce ? false : { scale: 0.6, rotate: -18, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 480, damping: 22 }}
        className="flex items-center justify-center"
        aria-hidden
      >
        {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
      </motion.span>
    </button>
  )
}

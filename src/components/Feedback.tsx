import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { CheckCircle2, XCircle } from 'lucide-react'

export interface FeedbackState {
  kind: 'success' | 'error'
  text: string
  id: number
}

interface Props {
  feedback: FeedbackState | null
}

export function Feedback({ feedback }: Props) {
  const reduce = useReducedMotion()

  return (
    <div
      className="min-h-[44px]"
      role={feedback?.kind === 'error' ? 'alert' : 'status'}
      aria-live={feedback?.kind === 'error' ? 'assertive' : 'polite'}
      aria-atomic="true"
    >
      <AnimatePresence mode="wait">
        {feedback && (
          <motion.div
            key={feedback.id}
            initial={{ opacity: 0, transform: reduce ? 'none' : 'translateY(-4px)' }}
            animate={{ opacity: 1, transform: 'translateY(0px)' }}
            exit={{ opacity: 0, transform: reduce ? 'none' : 'translateY(-2px)' }}
            transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
            className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-xs ${
              feedback.kind === 'success'
                ? 'border-neon/50 bg-neon/10 text-neon'
                : 'border-rose/50 bg-rose/10 text-rose'
            }`}
          >
            {feedback.kind === 'success' ? (
              <CheckCircle2 className="mt-px size-4 shrink-0" aria-hidden />
            ) : (
              <XCircle className="mt-px size-4 shrink-0" aria-hidden />
            )}
            <span>{feedback.text}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

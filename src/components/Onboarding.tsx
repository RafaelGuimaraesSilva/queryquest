import { Sparkles } from 'lucide-react'
import { useState } from 'react'

const KEY = 'queryquest:onboarding:v1'

function wasDismissed(): boolean {
  try {
    return localStorage.getItem(KEY) === 'dismissed'
  } catch {
    return false
  }
}

export function Onboarding() {
  const [visible, setVisible] = useState(() => !wasDismissed())

  if (!visible) return null

  function dismiss() {
    try {
      localStorage.setItem(KEY, 'dismissed')
    } catch {
      /* storage indisponível: só fecha nesta sessão */
    }
    setVisible(false)
  }

  return (
    <div className="qq-frame relative mb-4 overflow-hidden rounded-2xl border border-gold/30 bg-gold/5 p-4">
      <div className="qq-plaque mb-2">
        <Sparkles className="size-3.5" aria-hidden /> BEM-VINDO À GUILDA
      </div>
      <p className="text-sm text-ink">
        Sua arma é SQL. Escreva a query, conjure e derrote o boss.
      </p>
      <ul className="mt-2 grid gap-1 text-xs text-muted sm:grid-cols-3">
        <li>
          1. Cláusula certa: <span className="text-neon">dano no boss</span>
        </li>
        <li>
          2. Cláusula errada: <span className="text-rose">contra-ataque</span>
        </li>
        <li>
          3. Resultado correto: <span className="text-gold">golpe final</span>
        </li>
      </ul>
      <button
        type="button"
        onClick={dismiss}
        className="qq-btn mt-3 rounded-lg border border-gold/50 bg-gold/10 px-3 py-1.5 font-display text-xs text-gold hover:bg-gold/20"
      >
        ENTENDI, COMEÇAR
      </button>
    </div>
  )
}

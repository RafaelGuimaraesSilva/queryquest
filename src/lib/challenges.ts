import challengeData from '../data/challenges.json'

export type CategoryId = 'fundamentos' | 'agregacao' | 'juncoes' | 'mestria'

export interface ChallengeCategory {
  id: CategoryId
  name: string
  subtitle: string
}

export const CATEGORIES: ChallengeCategory[] = [
  { id: 'fundamentos', name: 'Nível I', subtitle: 'Fundamentos do SELECT' },
  { id: 'agregacao', name: 'Nível II', subtitle: 'Agregação & grupos' },
  { id: 'juncoes', name: 'Nível III', subtitle: 'Junções entre mundos' },
  { id: 'mestria', name: 'Nível IV', subtitle: 'Mestria arcana' },
]

export interface Challenge {
  id: number
  title: string
  mission: string
  xp: number
  difficulty: 1 | 2 | 3
  category: CategoryId
  starter: string
  solution: string
  hint: string
  /** true quando a ordem das linhas faz parte da resposta (ORDER BY) */
  orderMatters?: boolean
}

/** O conteúdo da campanha vive em src/data/challenges.json (fácil de contribuir). */
export const CHALLENGES = challengeData as Challenge[]

export const KEYWORDS = ['SELECT', 'FROM', 'WHERE', 'JOIN', 'GROUP BY', 'ORDER BY', 'LIMIT']

export function detectKeywords(query: string): Set<string> {
  const upper = query.toUpperCase()
  const found = new Set<string>()
  for (const kw of KEYWORDS) {
    const pattern = new RegExp(`\\b${kw.replace(' ', '\\s+')}\\b`)
    if (pattern.test(upper)) found.add(kw)
  }
  return found
}

export const REACTION_KEYWORDS = [...KEYWORDS, 'HAVING', 'DISTINCT', 'AS']

export function detectReactions(query: string): Set<string> {
  const upper = query.toUpperCase()
  const found = new Set<string>()
  for (const kw of REACTION_KEYWORDS) {
    const pattern = new RegExp(`\\b${kw.replace(' ', '\\s+')}\\b`)
    if (pattern.test(upper)) found.add(kw)
  }
  if (/\(\s*SELECT\b/.test(upper)) found.add('SUBQUERY')
  return found
}

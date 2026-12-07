export interface Challenge {
  id: number
  title: string
  mission: string
  xp: number
  difficulty: 1 | 2 | 3
  starter: string
  solution: string
  hint: string
  /** true quando a ordem das linhas faz parte da resposta (ORDER BY) */
  orderMatters?: boolean
}

export const CHALLENGES: Challenge[] = [
  {
    id: 1,
    title: 'O Censo do Conselho',
    mission:
      'O Conselho de Eldoria precisa saber quem são seus heróis. Liste o nome e o nível de todos os aventureiros da guilda.',
    xp: 40,
    difficulty: 1,
    starter: 'SELECT \nFROM adventurers;',
    solution: 'SELECT name, level FROM adventurers;',
    hint: 'Use SELECT name, level FROM adventurers;',
  },
  {
    id: 2,
    title: 'Só os Veteranos',
    mission:
      'A porta da Cripta só abre para veteranos. Mostre o nome e a classe dos aventureiros de nível 5 ou mais.',
    xp: 50,
    difficulty: 1,
    starter: 'SELECT \nFROM adventurers\nWHERE ;',
    solution: 'SELECT name, class FROM adventurers WHERE level >= 5;',
    hint: 'WHERE level >= 5 filtra os aventureiros experientes.',
  },
  {
    id: 3,
    title: 'A Relíquia Mais Cara',
    mission:
      'O leilão da guilda começa em breve. Descubra o nome e o preço dos 3 itens mais caros, do mais caro para o mais barato.',
    xp: 60,
    difficulty: 2,
    starter: 'SELECT \nFROM items\nORDER BY \nLIMIT ;',
    solution: 'SELECT name, price FROM items ORDER BY price DESC LIMIT 3;',
    hint: 'ORDER BY price DESC + LIMIT 3.',
    orderMatters: true,
  },
  {
    id: 4,
    title: 'O Mapa das Missões',
    mission:
      'O cartógrafo quer um resumo: quantas missões existem para cada dificuldade? Mostre a dificuldade e a contagem, ordenado pela dificuldade.',
    xp: 70,
    difficulty: 2,
    starter: 'SELECT \nFROM quests\nGROUP BY ;',
    solution:
      'SELECT difficulty, COUNT(*) FROM quests GROUP BY difficulty ORDER BY difficulty;',
    hint: 'COUNT(*) conta as linhas de cada grupo: SELECT difficulty, COUNT(*) FROM quests GROUP BY difficulty ORDER BY difficulty.',
    orderMatters: true,
  },
  {
    id: 5,
    title: 'Quem Fez o Quê',
    mission:
      'Um bardo quer compor a saga da guilda. Una as tabelas e mostre o nome do aventureiro e o título da missão que ele completou.',
    xp: 90,
    difficulty: 3,
    starter:
      'SELECT \nFROM adventurers\nJOIN quests ON \n;',
    solution:
      'SELECT adventurers.name, quests.title FROM adventurers JOIN quests ON quests.adventurer_id = adventurers.id;',
    hint: 'Ligue as tabelas: ON quests.adventurer_id = adventurers.id.',
  },
  {
    id: 6,
    title: 'O Tesouro da Guilda',
    mission:
      'O banco da guilda vai fechar o balanço. Mostre o nome de cada aventureiro e a soma das recompensas que ele ganhou, do maior para o menor.',
    xp: 120,
    difficulty: 3,
    starter: 'SELECT \nFROM adventurers\nJOIN \nGROUP BY \nORDER BY ;',
    solution:
      'SELECT adventurers.name, SUM(quests.reward) AS total FROM adventurers JOIN quests ON quests.adventurer_id = adventurers.id GROUP BY adventurers.id ORDER BY total DESC;',
    hint: 'Junte adventurers com quests, agrupe por aventureiro e use SUM(quests.reward).',
    orderMatters: true,
  },
]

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

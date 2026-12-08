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

export const CHALLENGES: Challenge[] = [
  // ---------- Nível I: fundamentos do SELECT ----------
  {
    id: 1,
    title: 'O Censo do Conselho',
    mission:
      'O Conselho de Eldoria precisa saber quem são seus heróis. Liste o nome e o nível de todos os aventureiros da guilda.',
    xp: 40,
    difficulty: 1,
    category: 'fundamentos',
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
    category: 'fundamentos',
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
    category: 'fundamentos',
    starter: 'SELECT \nFROM items\nORDER BY \nLIMIT ;',
    solution: 'SELECT name, price FROM items ORDER BY price DESC LIMIT 3;',
    hint: 'ORDER BY price DESC + LIMIT 3.',
    orderMatters: true,
  },
  {
    id: 10,
    title: 'O Chamado dos Ricos',
    mission:
      'Nem todo herói vive de glória. Liste o nome e o ouro dos aventureiros com mais de 150 moedas, do mais rico ao mais pobre.',
    xp: 45,
    difficulty: 1,
    category: 'fundamentos',
    starter: 'SELECT \nFROM adventurers\nWHERE \nORDER BY ;',
    solution: 'SELECT name, gold FROM adventurers WHERE gold > 150 ORDER BY gold DESC;',
    hint: 'WHERE gold > 150 filtra; ORDER BY gold DESC ordena do maior para o menor.',
    orderMatters: true,
  },
  {
    id: 11,
    title: 'O Espelho Quebrado',
    mission:
      'O espelho da guilda reflete cada coisa só uma vez. Liste as raridades distintas dos itens da guilda.',
    xp: 50,
    difficulty: 1,
    category: 'fundamentos',
    starter: 'SELECT \nFROM items;',
    solution: 'SELECT DISTINCT rarity FROM items;',
    hint: 'DISTINCT remove repetições: SELECT DISTINCT rarity FROM items;',
  },
  {
    id: 12,
    title: 'O Preço Justo',
    mission:
      'O leilão aceita só relíquias entre 90 e 250 moedas. Mostre o nome e o preço dos itens nessa faixa, do mais barato ao mais caro.',
    xp: 55,
    difficulty: 2,
    category: 'fundamentos',
    starter: 'SELECT name, price\nFROM items\nWHERE \nORDER BY ;',
    solution: 'SELECT name, price FROM items WHERE price BETWEEN 90 AND 250 ORDER BY price;',
    hint: 'BETWEEN 90 AND 250 (inclusivo) + ORDER BY price.',
    orderMatters: true,
  },

  // ---------- Nível II: agregação ----------
  {
    id: 4,
    title: 'O Mapa das Missões',
    mission:
      'O cartógrafo quer um resumo: quantas missões existem para cada dificuldade? Mostre a dificuldade e a contagem, ordenado pela dificuldade.',
    xp: 70,
    difficulty: 2,
    category: 'agregacao',
    starter: 'SELECT \nFROM quests\nGROUP BY ;',
    solution:
      'SELECT difficulty, COUNT(*) FROM quests GROUP BY difficulty ORDER BY difficulty;',
    hint: 'COUNT(*) conta as linhas de cada grupo: SELECT difficulty, COUNT(*) FROM quests GROUP BY difficulty ORDER BY difficulty.',
    orderMatters: true,
  },
  {
    id: 7,
    title: 'O Contrato de Elite',
    mission:
      'A guilda só entrega contratos lendários a quem já provou seu valor. Mostre o nome de cada aventureiro e a soma das recompensas que ele conquistou, mas apenas para quem acumulou mais de 300 moedas. Do maior total para o menor.',
    xp: 130,
    difficulty: 3,
    category: 'agregacao',
    starter:
      'SELECT adventurers.name, SUM(quests.reward) AS total\nFROM adventurers\nJOIN quests ON \nGROUP BY \nHAVING \nORDER BY ;',
    solution:
      'SELECT adventurers.name, SUM(quests.reward) AS total FROM adventurers JOIN quests ON quests.adventurer_id = adventurers.id GROUP BY adventurers.id HAVING SUM(quests.reward) > 300 ORDER BY total DESC;',
    hint: 'WHERE filtra linhas; HAVING filtra grupos. Use HAVING SUM(quests.reward) > 300 depois do GROUP BY.',
    orderMatters: true,
  },
  {
    id: 13,
    title: 'O Titã da Média',
    mission:
      'Qual é o nível médio dos heróis da guilda? Mostre a média dos níveis dos aventureiros.',
    xp: 60,
    difficulty: 2,
    category: 'agregacao',
    starter: 'SELECT \nFROM adventurers;',
    solution: 'SELECT AVG(level) FROM adventurers;',
    hint: 'AVG(level) calcula a média.',
  },
  {
    id: 14,
    title: 'A Raridade do Poder',
    mission:
      'Some o preço dos itens de cada raridade. Mostre a raridade e o total, da mais valiosa para a menos valiosa.',
    xp: 70,
    difficulty: 2,
    category: 'agregacao',
    starter: 'SELECT rarity, \nFROM items\nGROUP BY \nORDER BY ;',
    solution: 'SELECT rarity, SUM(price) FROM items GROUP BY rarity ORDER BY SUM(price) DESC;',
    hint: 'SUM(price) com GROUP BY rarity e ORDER BY SUM(price) DESC.',
    orderMatters: true,
  },

  // ---------- Nível III: junções ----------
  {
    id: 5,
    title: 'Quem Fez o Quê',
    mission:
      'Um bardo quer compor a saga da guilda. Una as tabelas e mostre o nome do aventureiro e o título da missão que ele completou.',
    xp: 90,
    difficulty: 3,
    category: 'juncoes',
    starter: 'SELECT \nFROM adventurers\nJOIN quests ON \n;',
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
    category: 'juncoes',
    starter: 'SELECT \nFROM adventurers\nJOIN \nGROUP BY \nORDER BY ;',
    solution:
      'SELECT adventurers.name, SUM(quests.reward) AS total FROM adventurers JOIN quests ON quests.adventurer_id = adventurers.id GROUP BY adventurers.id ORDER BY total DESC;',
    hint: 'Junte adventurers com quests, agrupe por aventureiro e use SUM(quests.reward).',
    orderMatters: true,
  },
  {
    id: 15,
    title: 'O Arsenal dos Heróis',
    mission:
      'Um cronista quer saber qual herói ganhou qual item. Junte as três tabelas e mostre o nome do aventureiro e o nome do item.',
    xp: 100,
    difficulty: 3,
    category: 'juncoes',
    starter: 'SELECT \nFROM adventurers\nJOIN quests ON \nJOIN items ON ;',
    solution:
      'SELECT adventurers.name, items.name FROM adventurers JOIN quests ON quests.adventurer_id = adventurers.id JOIN items ON items.quest_id = quests.id;',
    hint: 'Primeiro ligue quests a adventurers, depois items a quests (items.quest_id = quests.id).',
  },
  {
    id: 16,
    title: 'O Tecelão de Destinos',
    mission:
      'Quantas missões cada aventureiro completou? Mostre o nome de cada um e a contagem de missões.',
    xp: 110,
    difficulty: 3,
    category: 'juncoes',
    starter: 'SELECT adventurers.name, \nFROM adventurers\nJOIN quests ON \nGROUP BY ;',
    solution:
      'SELECT adventurers.name, COUNT(*) FROM adventurers JOIN quests ON quests.adventurer_id = adventurers.id GROUP BY adventurers.id;',
    hint: 'GROUP BY adventurers.id + COUNT(*).',
  },

  // ---------- Nível IV: mestria ----------
  {
    id: 8,
    title: 'Acima da Média',
    mission:
      'O cronista quer destacar as missões mais generosas. Mostre o título e a recompensa das missões que pagam acima da recompensa média de todas as missões, da maior para a menor.',
    xp: 140,
    difficulty: 3,
    category: 'mestria',
    starter:
      'SELECT title, reward\nFROM quests\nWHERE reward > (\n  SELECT \n)\nORDER BY ;',
    solution:
      'SELECT title, reward FROM quests WHERE reward > (SELECT AVG(reward) FROM quests) ORDER BY reward DESC;',
    hint: 'Uma subquery entre parênteses calcula a média: (SELECT AVG(reward) FROM quests).',
    orderMatters: true,
  },
  {
    id: 9,
    title: 'O Ranking da Guilda',
    mission:
      'O torneio anual chegou ao fim. Mostre o nome e o ouro de cada aventureiro junto com sua posição no ranking por ouro (1 = mais rico), usando uma window function. Ordene do mais rico para o mais pobre.',
    xp: 160,
    difficulty: 3,
    category: 'mestria',
    starter:
      'SELECT name, gold,\n  RANK() OVER (\n    \n  ) AS posicao\nFROM adventurers\nORDER BY ;',
    solution:
      'SELECT name, gold, RANK() OVER (ORDER BY gold DESC) AS posicao FROM adventurers ORDER BY gold DESC;',
    hint: 'RANK() OVER (ORDER BY gold DESC) numera as linhas sem agrupar: adicione como coluna no SELECT.',
    orderMatters: true,
  },
  {
    id: 17,
    title: 'O Cérbero do Tesouro',
    mission:
      'O Cérbero guarda o item mais caro da guilda. Descubra o nome do herói que ficou com ele, juntando as tabelas e comparando com uma subquery.',
    xp: 150,
    difficulty: 3,
    category: 'mestria',
    starter:
      'SELECT adventurers.name\nFROM adventurers\nJOIN quests ON \nJOIN items ON \nWHERE items.price = (\n  SELECT \n);',
    solution:
      'SELECT adventurers.name FROM adventurers JOIN quests ON quests.adventurer_id = adventurers.id JOIN items ON items.quest_id = quests.id WHERE items.price = (SELECT MAX(price) FROM items);',
    hint: 'A subquery (SELECT MAX(price) FROM items) acha o preço do item mais caro.',
  },
  {
    id: 18,
    title: 'A Esfinge do Equilíbrio',
    mission:
      'A Esfinge só deixa passar heróis acima da média de ouro. Mostre o nome e o ouro de quem está acima da média, do mais rico ao menos rico.',
    xp: 160,
    difficulty: 3,
    category: 'mestria',
    starter: 'SELECT name, gold\nFROM adventurers\nWHERE gold > (\n  SELECT \n)\nORDER BY ;',
    solution:
      'SELECT name, gold FROM adventurers WHERE gold > (SELECT AVG(gold) FROM adventurers) ORDER BY gold DESC;',
    hint: '(SELECT AVG(gold) FROM adventurers) calcula a média de ouro.',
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

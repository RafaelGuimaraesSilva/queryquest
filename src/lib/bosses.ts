export interface Boss {
  id: number
  name: string
  epithet: string
  hp: number
  attack: number
  accent: string
  quote: string
  defeat: string
}

export const BOSSES: Record<number, Boss> = {
  1: {
    id: 1,
    name: 'O Golem de Pergaminhos',
    epithet: 'Guardião do Censo',
    hp: 120,
    attack: 12,
    accent: '#7cfc9a',
    quote: 'Nenhum herói passa sem se apresentar!',
    defeat: 'Minhas páginas... se desfazem...',
  },
  2: {
    id: 2,
    name: 'O Espectro do Filtro',
    epithet: 'O Crivo Eterno',
    hp: 130,
    attack: 12,
    accent: '#a78bfa',
    quote: 'Só atravessa quem passa pelo meu crivo!',
    defeat: 'Fui... filtrado...',
  },
  3: {
    id: 3,
    name: 'A Hidra Desordenada',
    epithet: 'Senhora do Caos',
    hp: 150,
    attack: 16,
    accent: '#fbbf24',
    quote: 'Ordem? Eu sou o caos em pessoa!',
    defeat: 'Minha ordem... ruiu...',
  },
  4: {
    id: 4,
    name: 'O Colosso dos Agrupadores',
    epithet: 'Aquele que Junta Tudo',
    hp: 160,
    attack: 16,
    accent: '#60a5fa',
    quote: 'Tudo em grupos! Todos iguais!',
    defeat: 'Meus grupos... se desfizeram...',
  },
  5: {
    id: 5,
    name: 'O Dragão de Duas Cabeças',
    epithet: 'Aquele que Une Mundos',
    hp: 180,
    attack: 20,
    accent: '#fb7185',
    quote: 'Dois mundos, um corpo: ninguém os separa!',
    defeat: 'Uma cabeça caiu... mas...',
  },
  6: {
    id: 6,
    name: 'O Sanguessuga de Recompensas',
    epithet: 'Devorador de Ouro',
    hp: 190,
    attack: 20,
    accent: '#f97316',
    quote: 'Cada moeda dessa guilda é minha!',
    defeat: 'Meu ouro... escorre...',
  },
  7: {
    id: 7,
    name: 'O Contador de Elite',
    epithet: 'Guardião do HAVING',
    hp: 200,
    attack: 20,
    accent: '#e879f9',
    quote: 'Só os elites me ferem!',
    defeat: 'Acima do meu limite...',
  },
  8: {
    id: 8,
    name: 'O Olho da Média',
    epithet: 'Observador de Subqueries',
    hp: 200,
    attack: 20,
    accent: '#22d3ee',
    quote: 'Está acima da média? Prove!',
    defeat: 'A média... me derrotou...',
  },
  9: {
    id: 9,
    name: 'O Rei do Ranking',
    epithet: 'Senhor das Window Functions',
    hp: 220,
    attack: 24,
    accent: '#fde047',
    quote: 'Todos têm seu lugar no meu ranking!',
    defeat: 'Meu trono... desaba...',
  },
}

export function bossForChallenge(id: number): Boss {
  return BOSSES[id] ?? BOSSES[1]
}

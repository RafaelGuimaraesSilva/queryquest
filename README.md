# ⚔️ QueryQuest

**Aprenda SQL jogando.** Uma aventura de RPG arcade onde cada query é um feitiço: você escreve SQL de verdade, roda contra um SQLite no navegador e vê o resultado em animações.

![status](https://img.shields.io/badge/status-em%20constru%C3%A7%C3%A3o-a78bfa)

## ✨ O que é

- **SQL real, não quiz**: cada desafio roda sua query contra um banco SQLite (via `sql.js`/WASM) com um reino de RPG (aventureiros, missões e itens).
- **Boss Battle**: cada missão é uma luta. Cláusulas certas ferem o boss, cláusulas erradas te machucam, combo aumenta o dano e a query certa desfere o golpe final. Um boss único por desafio, com HP, contra-ataque e dicas que custam HP.
- **Gamificação**: XP, níveis, progressão em 18 desafios organizados em 4 níveis (fundamentos, agregação, junções e mestria), dificuldade em estrelas e progresso salvo no navegador.
- **Editor com runas**: syntax highlight (CodeMirror) e runas de keywords que acendem conforme você digita.
- **JOIN visual**: ao escrever um `JOIN`, as duas tabelas se unem na tela.
- **Feedback animado**: erro faz o editor tremer, acerto solta confetti e XP flutuando.
- **Som opcional**: efeitos sintetizados com Web Audio API (conjurar, impacto, dano, acerto, erro) e mute persistido no navegador.
- **Acessível**: respeita `prefers-reduced-motion`.

## 🗺️ A jornada

A campanha é dividida em níveis: cada um libera o próximo quando você domina o anterior.

| Nível | # | Desafio | Conceito |
|---|---|---|---|
| I | 1 | O Censo do Conselho | `SELECT` |
| I | 2 | Só os Veteranos | `WHERE` |
| I | 3 | A Relíquia Mais Cara | `ORDER BY` + `LIMIT` |
| I | 10 | O Chamado dos Ricos | `WHERE` + `ORDER BY` |
| I | 11 | O Espelho Quebrado | `DISTINCT` |
| I | 12 | O Preço Justo | `BETWEEN` |
| II | 4 | O Mapa das Missões | `GROUP BY` + agregados |
| II | 7 | O Contrato de Elite | `HAVING` |
| II | 13 | O Titã da Média | `AVG` |
| II | 14 | A Raridade do Poder | `GROUP BY` + `SUM` |
| III | 5 | Quem Fez o Quê | `JOIN` |
| III | 6 | O Tesouro da Guilda | `JOIN` + `GROUP BY` |
| III | 15 | O Arsenal dos Heróis | `JOIN` de 3 tabelas |
| III | 16 | O Tecelão de Destinos | `JOIN` + `COUNT` |
| IV | 8 | Acima da Média | subquery escalar |
| IV | 9 | O Ranking da Guilda | window function (`RANK() OVER`) |
| IV | 17 | O Cérbero do Tesouro | subquery + `JOIN` |
| IV | 18 | A Esfinge do Equilíbrio | subquery no `WHERE` |

## ⚔️ Como funciona a batalha

Ao conjurar, a query é quebrada em cláusulas (`SELECT`, `FROM`, `JOIN`, `WHERE`, `GROUP BY`, `HAVING`, `ORDER BY`, `LIMIT`) e comparada com a solução:

- cláusula certa → dano no boss (com combo crescente)
- cláusula errada → contra-ataque no jogador
- erro de sintaxe → dano crítico
- resultado correto → golpe final

O HP do boss não chega a zero por dano parcial: o golpe final exige a query certa. Dicas custam 15 HP.

## 🎮 Modos extras

- **Boss Rush**: enfrente todos os desafios em sequência contra o relógio, com recorde salvo no navegador.
- **Desafio diário**: um desafio escolhido por dia (determinístico pela data), acessível direto pela sidebar.
- **Relíquias**: bônus passivos desbloqueados com o nível (+HP máximo, +dano por cláusula).
- **Conquistas**: metas que desbloqueiam conforme você avança.
- **Histórico de tentativas**: as últimas 5 queries e o veredito de cada uma, na sessão.

## 🚀 Rodando

```bash
npm install
npm run dev
```

```bash
npm run build        # build de produção
npm run verify       # valida todos os desafios contra o banco
npm test             # testes unitários e de componentes
npm run test:e2e     # fluxo do jogo no navegador (Playwright)
npm run check:bundle # falha se o entry passar de 550 KB
```

## 🛠️ Stack

- [Vite](https://vite.dev) + React + TypeScript
- [Tailwind CSS v4](https://tailwindcss.com)
- [CodeMirror 6](https://codemirror.net) (`@uiw/react-codemirror`)
- [sql.js](https://sql.js.org) — SQLite compilado para WebAssembly
- [Framer Motion](https://motion.dev) + CSS animations
- [lucide-react](https://lucide.dev) para ícones

## 📁 Estrutura

```
src/
  data/
    challenges.json  # os 18 desafios da campanha
  lib/
    db.ts            # banco do reino + execução de queries
    challenges.ts    # tipos do catálogo (lê o JSON)
    clauses.ts       # parser/avaliação de cláusulas do Boss Battle
    bosses.ts        # elenco de bosses e balanceamento
    battle.ts        # regras puras da batalha (dano, combo, vitória)
    relics.ts        # relíquias e bônus por nível
    rush.ts          # boss rush e recordes
    daily.ts         # desafio do dia
    achievements.ts  # conquistas
    progress.ts      # XP, nível e save no localStorage
    savefile.ts      # exportar/importar progresso
    sound.ts         # efeitos sonoros sintetizados (Web Audio API)
    validate.ts      # comparação do resultado do jogador com o esperado
  hooks/
    useProgress.ts   # estado e persistência do progresso
    useBattle.ts     # estado e regras da arena
  components/
    Header.tsx       # topo (nível, XP, som)
    JourneySidebar.tsx # mapa, diário, conquistas e relíquias
    CodeEditor.tsx   # editor SQL com tema CRT
    SpellBar.tsx     # runas de keywords
    JoinScene.tsx    # animação visual de JOIN
    BossArena.tsx    # arena do combate (HP, combo, dano)
    BossSprite.tsx   # sprite SVG do boss
    HpBar.tsx        # barra de HP segmentada
    Mascot.tsx       # Mago Query, o mascote
    SchemaPanel.tsx  # grimório de tabelas
    ResultTable.tsx  # resultado animado
    Confetti.tsx     # comemoração
    Feedback.tsx     # sucesso/erro
    Onboarding.tsx   # boas-vindas
  App.tsx            # orquestra a jornada
e2e/
  game.spec.ts       # fluxo do jogo no navegador
scripts/
  verify.ts          # sanidade: todas as soluções rodam e batem
  check-bundle.mjs   # teto de tamanho do entry
```

## ➕ Adicionando um desafio

Adicione um objeto em `src/data/challenges.json` com `title`, `mission`, `starter`, `solution`, `hint`, `xp`, `difficulty` e `category`. Rode `npm run verify` para garantir que a solução roda no banco. Veja o [CONTRIBUTING.md](CONTRIBUTING.md) para os detalhes.

---

Feito para aprender SQL na prática. ⚔️

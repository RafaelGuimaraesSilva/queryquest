# ⚔️ QueryQuest

**Aprenda SQL jogando.** Uma aventura de RPG arcade onde cada query é um feitiço: você escreve SQL de verdade, roda contra um SQLite no navegador e vê o resultado em animações.

![status](https://img.shields.io/badge/status-em%20constru%C3%A7%C3%A3o-a78bfa)

## ✨ O que é

- **SQL real, não quiz**: cada desafio roda sua query contra um banco SQLite (via `sql.js`/WASM) com um reino de RPG (aventureiros, missões e itens).
- **Gamificação**: XP, níveis, progressão em 9 desafios (SELECT → WHERE → ORDER BY → GROUP BY → JOIN → HAVING → subquery → window function), dificuldade em estrelas e progresso salvo no navegador.
- **Editor com runas**: syntax highlight (CodeMirror) e runas de keywords que acendem conforme você digita.
- **JOIN visual**: ao escrever um `JOIN`, as duas tabelas se unem na tela.
- **Feedback animado**: erro faz o editor tremer, acerto solta confetti e XP flutuando.
- **Som opcional**: efeitos sintetizados com Web Audio API (conjurar, acerto, erro) e mute persistido no navegador.
- **Acessível**: respeita `prefers-reduced-motion`.

## 🗺️ A jornada

| # | Desafio | Conceito |
|---|---------|----------|
| 1 | O Censo do Conselho | `SELECT` |
| 2 | Só os Veteranos | `WHERE` |
| 3 | A Relíquia Mais Cara | `ORDER BY` + `LIMIT` |
| 4 | O Mapa das Missões | `GROUP BY` + agregados |
| 5 | Quem Fez o Quê | `JOIN` |
| 6 | O Tesouro da Guilda | `JOIN` + `GROUP BY` + `ORDER BY` |
| 7 | O Contrato de Elite | `HAVING` |
| 8 | Acima da Média | subquery escalar |
| 9 | O Ranking da Guilda | window function (`RANK() OVER`) |

## 🚀 Rodando

```bash
npm install
npm run dev
```

```bash
npm run build     # build de produção
npm run verify    # valida todos os desafios contra o banco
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
  lib/
    db.ts          # banco do reino + execução de queries
    challenges.ts  # desafios, dicas e soluções
    sound.ts       # efeitos sonoros sintetizados (Web Audio API)
    validate.ts    # comparação do resultado do jogador com o esperado
  components/
    CodeEditor.tsx # editor SQL
    SpellBar.tsx   # runas de keywords
    JoinScene.tsx  # animação visual de JOIN
    SchemaPanel.tsx# grimório de tabelas
    ResultTable.tsx# resultado animado
    Confetti.tsx   # comemoração
    Feedback.tsx   # sucesso/erro
scripts/
  verify.ts        # sanidade: todas as soluções rodam e batem
```

## ➕ Adicionando um desafio

Adicione um objeto em `CHALLENGES` (`src/lib/challenges.ts`) com `title`, `mission`, `starter`, `solution`, `hint` e `xp`. Rode `npm run verify` para garantir que a solução roda no banco.

---

Feito para aprender SQL na prática. ⚔️

# Contribuindo com o QueryQuest

Valeu pelo interesse! Este guia cobre o essencial para rodar, testar e mandar mudanças.

## Setup

```bash
npm install
npm run dev
```

O `postinstall` copia o wasm do `sql.js` para `public/`, então a primeira conjuração funciona sem passos extras. Precisa de Node 22+.

## Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | servidor de desenvolvimento (Vite) |
| `npm run build` | typecheck + build de produção |
| `npm run lint` | oxlint |
| `npm test` | testes unitários e de componentes (Vitest) |
| `npm run test:e2e` | fluxo completo no navegador (Playwright) |
| `npm run verify` | roda todas as soluções dos desafios contra o SQLite |
| `npm run check:bundle` | falha se o chunk de entrada passar de 550 KB |

O E2E usa o Chrome instalado (`CHROME_PATH` sobrescreve o caminho) e sobe o dev server na porta 5199 sozinho. Na primeira vez, se não houver Chrome, instale o browser do Playwright: `npx playwright install chromium`.

## Estrutura

```
src/
  data/challenges.json  # a campanha (18 desafios)
  lib/                  # lógica pura: banco, batalha, cláusulas, progresso, rush...
  hooks/                # useProgress, useBattle
  components/           # UI (App.tsx só orquestra)
e2e/game.spec.ts        # fluxo do jogo
scripts/verify.ts       # sanidade das soluções
```

## Adicionando um desafio

1. Adicione um objeto em `src/data/challenges.json` com `id` único, `title`, `mission`, `xp`, `difficulty` (1–3), `category` (`fundamentos`, `agregacao`, `juncoes` ou `mestria`), `starter`, `solution` e `hint`. Use `orderMatters: true` quando a ordem das linhas importar.
2. Rode `npm run verify` para garantir que a solução roda no banco.
3. Se quiser um boss próprio, adicione uma entrada em `src/lib/bosses.ts` com o mesmo `id`.

## Padrões

- **Commits** convencionais e pequenos: `feat(arena): ...`, `fix(parser): ...`, `test(rush): ...`, `docs: ...`, `chore: ...`.
- **Sempre rode** `npm run lint`, `npm run build`, `npm run verify` e `npm test` antes de abrir um PR (e `npm run test:e2e` se mexer no fluxo de UI).
- **Não dê push em `main` sem revisão**: rate-limits combinados à parte, o repo é cuidado por uma pessoa.
- Acessibilidade: mantenha foco visível, labels de aria e o respeito a `prefers-reduced-motion` nas animações.
- Não introduza dependências pesadas sem necessidade: o bundle tem um teto no CI.

## Onde pedir ajuda

Abra uma issue descrevendo o problema ou o que quer construir. Bom jogo! ⚔️

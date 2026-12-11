# Melhorias de engenharia

Fila executada por `scripts/engineering-loop.ps1`: o loop pega o primeiro item
`- [ ]`, roda uma sessão autônoma do OpenCode com o bloco da tarefa como prompt,
marca `- [x]` quando termina (ou `- [!]` em caso de timeout) e repete até acabar
a fila ou bater o deadline.

Regras que valem para todas as tarefas: ler o README antes, seguir o estilo do
projeto, rodar `npm run lint`, `npm run build`, `npm run verify` e `npm test`
(e `npm run test:e2e` se mexer no fluxo de UI), commitar em passos pequenos e
nunca dar push.

## Fila

- [x] **Testes dos hooks useProgress e useBattle** · testes
  - Contexto: `src/hooks/useProgress.ts` e `src/hooks/useBattle.ts` não têm testes próprios. Já existe `@testing-library/react` com jsdom no projeto.
  - Faça: crie `src/hooks/useProgress.test.ts` e `src/hooks/useBattle.test.ts` usando `renderHook` e `act` do `@testing-library/react`.
  - useProgress: começa zerado, `complete` concede XP uma vez só, segundo `complete` do mesmo id não muda nada, `reset` zera, estado persiste no localStorage.
  - useBattle: `resolve` com cláusulas certas reduz HP do boss, `resolve` com erradas reduz HP do jogador, `hint` gasta HP e devolve false sem HP, `retry` restaura os dois lados, `resolve` retorna o status do turno.
  - Aceite: `npm test` verde com os novos arquivos.

- [x] **Mais cenários E2E** · testes
  - Contexto: `e2e/game.spec.ts` tem 3 cenários. Cada teste roda com localStorage limpo.
  - Faça: adicione cenários para (1) erro de sintaxe: digitar `SELEC name FROM adventurers;` e ver a mensagem de erro do SQLite; (2) dica: clicar em "pedir dica" e conferir que o HP do jogador caiu e a dica aparece; (3) avançar: resolver o desafio 1 e clicar em "PRÓXIMO DESAFIO" verificando que o desafio 2 aparece; (4) boss rush: clicar em "BOSS RUSH", ver o contador `0/18` e abortar.
  - Use seletores por role/label, não por índice de botão.
  - Aceite: `npm run test:e2e` verde com pelo menos 7 cenários.

- [x] **Acessibilidade: axe em mais componentes e anúncios vivos** · a11y
  - Contexto: só `JourneySidebar` tem teste de axe. A arena atualiza HP e combo dinamicamente.
  - Faça: adicione testes de axe para `Header` e `BossArena` (desative só a regra color-contrast, como no teste existente). Na `BossArena`, adicione uma região `aria-live="polite"` que anuncia o resultado do último turno em uma frase ("Boss levou 35 de dano", "Você levou 20 de dano") e garanta que o combo tenha aria-label.
  - Aceite: testes verdes e nenhuma violação de axe.

- [x] **Sons de combate** · áudio
  - Contexto: `src/lib/sound.ts` sintetiza `cast`, `success` e `error` com Web Audio e tem testes.
  - Faça: adicione `hit` (impacto curto) e `hurt` (grave descendente) ao tipo `SoundName` e à função `playSound`. Toque `hit` quando o turno tiver evento no boss e `hurt` quando tiver evento no jogador, no `execute` do App. Atualize `src/lib/sound.test.ts` com o que fizer sentido testar sem AudioContext.
  - Aceite: lint/build/test verdes.

- [x] **Golpe final dramático e ataque do jogador** · vjuiz
  - Contexto: `BossSprite` tem estados idle/hit/attack/dead; a arena mostra números de dano.
  - Faça: quando o evento do turno for `finisher`, dispare no boss um flash branco + shake mais forte (ex.: classe CSS `qq-boss--finisher` com keyframes próprios, respeitando prefers-reduced-motion) e mostre um texto "GOLPE FINAL" grande sobre a arena. Quando o jogador acertar cláusulas, mostre uma partícula/faísca dourada voando em direção ao boss (CSS puro, uma por evento de hit, sem canvas).
  - Aceite: lint/build/test verdes e nenhum layout shift.

- [x] **Parser de cláusulas: UNION e CTE** · parser
  - Contexto: `src/lib/clauses.ts` quebra a query em cláusulas de nível superior (ignora parênteses) e é coberto por `clauses.test.ts`. Hoje um `WITH ... AS (...) SELECT ...` trata o SELECT da CTE como se fosse o principal, e `UNION` não é reconhecido.
  - Faça: (1) `UNION [ALL]` passa a ser um tipo de cláusula próprio e separa as duas partes; (2) em queries com `WITH`, ignore as CTEs do bloco principal e avalie só o SELECT final; se não der para distinguir, trate a query inteira como antes (fallback). Adicione testes cobrindo `WITH ... SELECT ...`, `SELECT ... UNION SELECT ...` e o caso simples que já passava.
  - Aceite: `npm test` verde e os 18 desafios continuam validando.

- [x] **Exportar e importar progresso** · feature
  - Contexto: progresso (XP, desafios), recordes de speedrun e do boss rush vivem no localStorage com chaves `queryquest:*`.
  - Faça: crie `src/lib/savefile.ts` com `exportProgress()` (objeto com progress, speedrun, rush e versão) e `importProgress(json)` (valida a forma, retorna ok/erro e grava no storage). Na sidebar, adicione dois botões pequenos: exportar (baixa um `.json`) e importar (input file), com feedback simples. Cubra com testes unitários.
  - Aceite: lint/build/test verdes; importar um arquivo inválido não zera o progresso.

- [x] **Bônus de XP do desafio diário** · feature
  - Contexto: `src/lib/progress.ts` tem `completeChallenge(progress, id, xp)` que só concede XP na primeira conclusão; `src/lib/daily.ts` decide o desafio do dia.
  - Faça: adicione `grantXp(progress, xp)` e um bônus fixo (ex.: 50 XP) concedido uma vez por dia quando o jogador domina o desafio diário. Guarde `dailyBonus` (data + aplicado) no Progress com migração compatível do formato antigo. No App, ao vencer, se o desafio é o diário e o bônus do dia ainda não foi dado, conceda-o e mostre no feedback "Bônus diário: +50 XP". Cubra com testes.
  - Aceite: testes verdes e progresso antigo do localStorage continua carregando.

- [!] **Histórico de tentativas por sessão** · feature
  - Contexto: o App guarda `lastChecks` e o feedback do último turno; ao trocar de desafio tudo é resetado.
  - Faça: guarde as últimas 5 tentativas (query digitada + resumo do veredito: acertou ou quantas cláusulas errou) por desafio em memória. Na arena ou abaixo do editor, mostre um painel colapsável "Tentativas" com a lista, destacando a última. Sem persistir em localStorage.
  - Aceite: lint/build/test verdes e o painel não aparece antes da primeira tentativa.

- [x] **Preload do wasm ao focar o editor** · performance
  - Contexto: `src/lib/db.ts` carrega o sql.js e o wasm sob demanda na primeira execução, o que causa ~1s de espera na primeira conjuração.
  - Faça: exponha `preloadDb()` (chama `getDb()` e ignora erros) e dispare-a uma única vez quando o editor receber foco. Meça com um comentário no PR explicando o ganho esperado.
  - Aceite: lint/build/test verdes e nenhum erro no console quando não há suporte.

- [x] **CSP e auditoria de dependências no CI** · segurança
  - Contexto: `index.html` não tem Content-Security-Policy; o CI roda lint, build, verify, test e bundle.
  - Faça: adicione uma meta CSP compatível com o app (precisa permitir WebAssembly, styles inline do CodeMirror, fontes locais e fetch do wasm do próprio domínio; sem unsafe-eval se possível, `wasm-unsafe-eval` é necessário). Teste rodando o app e o E2E; se quebrar, ajuste a política e documente. Adicione `npm audit --audit-level=high` como passo do CI.
  - Aceite: E2E verde com a CSP ativa e o passo de audit no `ci.yml`.

- [ ] **Documentação: CONTRIBUTING e README atualizado** · docs
  - Contexto: o README já cobre o jogo, mas não menciona relíquias, boss rush, desafio diário, conquistas, ou o loop noturno.
  - Faça: crie `CONTRIBUTING.md` (setup, scripts, onde ficam os desafios em JSON, padrão de commits, como rodar testes e E2E, regra de não dar push sem revisão) e atualize o README com as features novas e a estrutura de arquivos atual.
  - Aceite: links do README existem e o tom segue o atual (pt-BR).

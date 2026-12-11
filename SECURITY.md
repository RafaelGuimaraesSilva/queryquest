# 🔒 Segurança do QueryQuest

QueryQuest é um jogo educativo que roda **100% no navegador**. Não há backend, conta
de usuário, banco de dados remoto nem coleta de dados. Este documento descreve o
modelo de ameaça, as mitigações atuais e como reportar problemas.

## 📦 Versões suportadas

Apenas a versão publicada (GitHub Pages) recebe correções de segurança.

| Versão | Suporte |
| ------ | ------- |
| `main` / deploy atual | ✅ |

## 📣 Reportando uma vulnerabilidade

Abra uma issue privada ou contate o mantenedor do repositório. Não publique detalhes
de exploração antes de uma correção. Inclua, se possível, passos de reprodução,
navegador/versão e impacto observado.

## 🧭 Modelo de ameaça

### O que o sistema é

- **SPA estática**: HTML/CSS/JS servidos por hospedagem estática (GitHub Pages).
- **SQL local**: as queries do jogador rodam via [`sql.js`](https://sql.js.org), SQLite
  compilado para WebAssembly, contra um banco **em memória** criado a cada carregamento.
- **Dados fictícios**: o schema e o seed (`src/lib/db.ts`) são fixos e não contêm dados
  reais ou pessoais.
- **Persistência mínima**: só o progresso do jogo (XP e desafios concluídos) fica em
  `localStorage`, na chave `queryquest:progress:v1`.

### Fronteiras de confiança

| Fronteira | O que atravessa |
| --------- | --------------- |
| Navegador ↔ rede | Apenas os assets estáticos do próprio site |
| Navegador ↔ SQLite | Query escrita pelo jogador, executada no WASM local |
| App ↔ `localStorage` | Progresso do jogo, editável pelo próprio usuário |

### Ativos

- Integridade do site e dos assets (JS, WASM).
- Segurança do ambiente do jogador (mesma origem do site).
- Cadeia de suprimentos: dependências npm e binário WASM do `sql.js`.
- Progresso local (não sensível; adulterá-lo afeta só o próprio jogador).

### Adversários e ameaças considerados

1. **Jogador local** — pode escrever qualquer SQL. O SQL roda contra um banco
   descartável, em memória, isolado no sandbox do WebAssembly; não alcança o sistema
   de arquivos, rede ou credenciais. "SQL injection" contra dados reais não se aplica.
2. **Conteúdo injetado / XSS** — resultados de query só aparecem via React, que escapa
   texto por padrão. Não há `dangerouslySetInnerHTML`, `innerHTML` nem `eval` no código.
3. **Site comprometido / cadeia de suprimentos** — dependências npm vulneráveis ou
   WASM adulterado são o risco mais relevante para um app estático.
4. **Negação de serviço local** — uma query patológica (ex.: CTE recursiva sem limite)
   pode travar a aba do próprio jogador. Não há servidor para derrubar.

### Fora de escopo

- Adulterar o progresso no `localStorage` (não há ranking ou recompensa real).
- Rodar SQL malicioso contra dados inexistentes do próprio jogador.
- Traffic/network attacks: não há tráfego de dados do usuário.

## 🛡️ Mitigações atuais

- **Sem backend**: nenhuma API, segredo, token ou credencial no bundle.
- **SQL isolado**: banco em memória recriado a cada sessão, sem persistência do que o
  jogador executa e sem acesso a arquivos/rede no navegador.
- **Saída escapada**: o React escapa todo o conteúdo exibido; nenhuma renderização de
  HTML cru.
- **`localStorage` defensivo**: leitura do progresso em `try/catch` com validação de
  tipo; valor corrompido reinicia o progresso em vez de quebrar a app.
- **CSP restritiva**: `index.html` declara uma `Content-Security-Policy` via
  `<meta>` com `default-src 'self'`, `object-src 'none'` e `base-uri 'self'`. O
  único relaxamento de script é `'wasm-unsafe-eval'`, exigido para instanciar o
  WebAssembly do `sql.js`; **não** há `unsafe-eval`. Estilos inline são liberados
  (`style-src 'unsafe-inline'`) porque o CodeMirror aplica estilos dinâmicos; o
  wasm é buscado do próprio domínio (`connect-src 'self'`).
- **Dependências auditadas**: `npm audit` sem vulnerabilidades conhecidas e
  `package-lock.json` versionado; assets com hash gerados pelo Vite.
- **Superfície reduzida**: assets não usados removidos do diretório `public/`.

## 🧪 Auditoria

- **2026-12-11** — CSP adicionada ao `index.html` e validada com os 7 cenários E2E
  (rodando contra o dev server, com a política ativa). `npm audit --audit-level=high`
  passou a rodar no CI. `npm audit`: **0 vulnerabilidades**.
- **2026-12-07** — `npm audit`: **0 vulnerabilidades** (0 low, 0 moderate, 0 high,
  0 critical; ~196 dependências no total). `npm outdated` sem pacotes desatualizados,
  então nada precisou ser atualizado.
- Removido `public/icons.svg`: coleção de ícones sociais (Bluesky, Discord, GitHub, X)
  sem qualquer referência no código, apenas aumentando a superfície estática.

## 🔭 Riscos residuais e recomendações

- **CSP**: a política via `<meta>` cobre o documento, mas não cabeçalhos HTTP como
  `frame-ancestors`/`sandbox`; publicar cabeçalhos restritivos quando o host permitir.
- **Integridade do WASM**: manter `sql.js` atualizado e conferir o hash do
  `sql-wasm-browser.wasm` no build/CDN.
- **Dependabot / auditoria contínua**: o CI já roda lint/build/verify/test e
  `npm audit --audit-level=high`; ainda vale um bot de atualização (Dependabot).
- **Limite de execução de SQL**: considerar um timeout para queries patológicas e
  evitar travar a thread principal em desafios futuros.

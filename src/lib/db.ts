import type { Database } from 'sql.js'

let dbPromise: Promise<Database> | null = null

/** No navegador o Vite resolve o wasm para uma URL respeitando o base do deploy;
 *  no Node (scripts/verify.ts e testes) devolvemos undefined para usar o caminho do pacote. */
async function resolveWasmUrl(): Promise<string | undefined> {
  if (typeof window === 'undefined') return undefined
  const { default: url } = await import('sql.js/dist/sql-wasm-browser.wasm?url')
  return url
}

const SCHEMA = `
CREATE TABLE adventurers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  class TEXT NOT NULL,
  level INTEGER NOT NULL,
  gold INTEGER NOT NULL
);

CREATE TABLE quests (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  difficulty INTEGER NOT NULL,
  reward INTEGER NOT NULL,
  adventurer_id INTEGER NOT NULL
);

CREATE TABLE items (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  price INTEGER NOT NULL,
  rarity TEXT NOT NULL,
  quest_id INTEGER NOT NULL
);
`

const SEED = `
INSERT INTO adventurers VALUES
  (1, 'Lyra',   'Maga',     7, 320),
  (2, 'Kael',   'Guerreiro',4, 150),
  (3, 'Mira',   'Ranger',   6, 210),
  (4, 'Thorne', 'Ladino',   2,  80),
  (5, 'Sora',   'Clériga',  5, 190);

INSERT INTO quests VALUES
  (1, 'O Dragão de Cristal',   5, 500, 1),
  (2, 'Ruínas Sombrias',       3, 220, 3),
  (3, 'O Cofre Perdido',       4, 350, 2),
  (4, 'Floresta Sussurrante',  2, 120, 5),
  (5, 'A Torre Quebrada',      5, 480, 1),
  (6, 'Lago das Lágrimas',     1,  60, 4);

INSERT INTO items VALUES
  (1, 'Espada do Alvorecer', 120, 'raro',    1),
  (2, 'Poção de Cura',       25, 'comum',   4),
  (3, 'Cetro Arcano',       300, 'épico',   1),
  (4, 'Arco Élfico',        180, 'raro',    2),
  (5, 'Adaga Sombria',       90, 'incomum', 3),
  (6, 'Grimório Antigo',    250, 'épico',   5),
  (7, 'Escudo de Carvalho',  60, 'comum',   2),
  (8, 'Amuleto da Sorte',    75, 'incomum', 6);
`

export type Cell = string | number | null

export interface QueryResult {
  columns: string[]
  values: Cell[][]
}

export function getDb(): Promise<Database> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const wasmUrl = await resolveWasmUrl()
      // import dinâmico: o sql.js (e o wasm) só carrega na primeira conjuração
      const { default: initSqlJs } = await import('sql.js')
      const SQL = await initSqlJs({
        locateFile: (file) => wasmUrl ?? `node_modules/sql.js/dist/${file}`,
      })
      const db = new SQL.Database()
      db.run(SCHEMA)
      db.run(SEED)
      return db
    })().catch((error) => {
      // se o carregamento falhar (sem wasm, rede), a próxima tentativa recomeça
      dbPromise = null
      throw error
    })
  }
  return dbPromise
}

/** Pré-carrega o sql.js + wasm ao focar o editor, tirando o custo da primeira conjuração.
 *  Falhas são ignoradas: a conjuração real mostra o erro para o jogador. */
export async function preloadDb(): Promise<void> {
  try {
    await getDb()
  } catch {
    // sem suporte a wasm ou falha de rede: nada a fazer aqui
  }
}

/** Executa a query do jogador e devolve colunas + linhas. Lança erro com a mensagem do SQLite. */
export async function runQuery(sql: string): Promise<QueryResult> {
  const trimmed = sql.trim()
  if (!trimmed) throw new Error('O grimório está em branco. Escreva uma query!')

  const db = await getDb()
  const results = db.exec(trimmed)
  if (results.length === 0) {
    return { columns: [], values: [] }
  }
  const last = results[results.length - 1]
  return { columns: last.columns, values: last.values as Cell[][] }
}

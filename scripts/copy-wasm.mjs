import { copyFileSync, existsSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const source = join(root, 'node_modules', 'sql.js', 'dist')
const target = join(root, 'public')

mkdirSync(target, { recursive: true })

for (const file of ['sql-wasm.wasm', 'sql-wasm-browser.wasm']) {
  const from = join(source, file)
  if (existsSync(from)) {
    copyFileSync(from, join(target, file))
    console.log(`wasm: ${file} copiado para public/`)
  }
}

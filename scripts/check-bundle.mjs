import { existsSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const dir = 'dist/assets'
const limitKb = Number(process.argv[2] ?? 550)

if (!existsSync(dir)) {
  console.error(`check-bundle: ${dir} nao existe. Rode npm run build antes.`)
  process.exit(1)
}

const chunks = readdirSync(dir)
  .filter((file) => file.endsWith('.js'))
  .map((file) => ({ file, kb: statSync(join(dir, file)).size / 1024 }))
  .sort((a, b) => b.kb - a.kb)

const entry = chunks.find((chunk) => chunk.file.startsWith('index-'))
if (!entry) {
  console.error('check-bundle: chunk de entrada (index-*.js) nao encontrado')
  process.exit(1)
}

for (const chunk of chunks) {
  console.log(`${chunk.file}: ${chunk.kb.toFixed(1)} KB`)
}

if (entry.kb > limitKb) {
  console.error(
    `\ncheck-bundle: entrada com ${entry.kb.toFixed(1)} KB acima do limite de ${limitKb} KB`,
  )
  process.exit(1)
}
console.log(
  `\ncheck-bundle: entrada ${entry.kb.toFixed(1)} KB dentro do limite (${limitKb} KB)`,
)

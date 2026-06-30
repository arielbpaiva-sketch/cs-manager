// Gera o cs-manager-redesign.html: arquivo ÚNICO, self-contained, pronto pra
// mandar por anexo (dois cliques e joga, offline). Embute as fotos dos jogadores
// como data URIs base64 (senão quebrariam num HTML solto) + inlina CSS/JS.
//
// Uso: node scripts/build-single.mjs   (a partir de csmanager/)
import { execSync } from 'node:child_process'
import { readFileSync, writeFileSync, existsSync, copyFileSync, rmSync } from 'node:fs'

const MANIFEST = 'src/player-photos.json'
const BAK = 'src/player-photos.paths.bak.json'
const OUT = '../cs-manager-redesign.html'

function bakePhotos() {
  copyFileSync(MANIFEST, BAK)
  const m = JSON.parse(readFileSync(MANIFEST, 'utf8'))
  let n = 0
  for (const k of Object.keys(m)) {
    const rel = m[k]
    if (!rel || rel.startsWith('data:')) continue
    const file = 'public/' + rel
    if (!existsSync(file)) { m[k] = null; continue }
    const ext = (rel.split('.').pop() || 'jpg').toLowerCase()
    const mime = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg'
    m[k] = `data:${mime};base64,${readFileSync(file).toString('base64')}`
    n++
  }
  writeFileSync(MANIFEST, JSON.stringify(m))
  console.log(`fotos embutidas como base64: ${n}`)
}
function restore() { if (existsSync(BAK)) { copyFileSync(BAK, MANIFEST); rmSync(BAK) } }

try {
  bakePhotos()
  execSync('npx vite build --base ./', { stdio: 'inherit' })
  execSync(`node_modules/.bin/html-inline -i dist/index.html -o ${OUT}`, { stdio: 'inherit' })
  console.log(`\n✓ Arquivo único gerado em ${OUT}`)
} finally {
  restore()   // garante que o manifesto do source volta pra versão com caminhos
  console.log('manifesto restaurado (versão com caminhos)')
}

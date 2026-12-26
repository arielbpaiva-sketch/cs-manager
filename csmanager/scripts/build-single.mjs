// Gera o cs-manager-v<VERSION>.html: arquivo ÚNICO, self-contained, pronto pra
// mandar por anexo (dois cliques e joga, offline). Embute fotos dos jogadores E
// logos das orgs como data URIs base64 (senão quebrariam num HTML solto) + inlina CSS/JS.
//
// Uso: node scripts/build-single.mjs   (a partir de csmanager/)
import { execSync } from 'node:child_process'
import { readFileSync, writeFileSync, existsSync, copyFileSync, rmSync } from 'node:fs'

// nome do arquivo segue a versão do jogo (src/engine.ts) — bumpa sozinho a cada release
const VERSION = (readFileSync('src/engine.ts', 'utf8').match(/VERSION\s*=\s*'([^']+)'/) || [])[1] || 'dev'
const OUT = `../cs-manager-v${VERSION}.html`
const ASSETS = ['src/player-photos.json', 'src/team-logos.json']

const mime = ext => ext === 'png' ? 'image/png' : ext === 'svg' ? 'image/svg+xml' : ext === 'webp' ? 'image/webp' : 'image/jpeg'

const embute = rel => existsSync('public/' + rel) ? `data:${mime((rel.split('.').pop() || 'webp').toLowerCase())};base64,${readFileSync('public/' + rel).toString('base64')}` : ''

// O arquivo único leva só as miniaturas (logo e foto mais recente de cada jogador): com
// as imagens em alta ele passaria de 100 MB e não caberia num anexo.
function bake(manifest) {
  const bak = manifest + '.bak'
  copyFileSync(manifest, bak)
  const m = JSON.parse(readFileSync(manifest, 'utf8'))
  let n = 0
  if (m.fotos) for (const k of Object.keys(m.fotos)) {
    const x = m.fotos[k].at(-1), mini = embute(x.mini)
    m.fotos[k] = mini ? [{ ...x, src: mini, mini: '', f: x.mf }] : []
    if (mini) n++
  }
  else for (const k of Object.keys(m)) { const src = embute(m[k].src.replace('logos/', 'logos/mini/')); if (src) { m[k].src = src; n++ } else delete m[k] }
  writeFileSync(manifest, JSON.stringify(m))
  console.log(`${manifest}: ${n} embutidos como base64`)
}
function restore(manifest) { const bak = manifest + '.bak'; if (existsSync(bak)) { copyFileSync(bak, manifest); rmSync(bak) } }

try {
  ASSETS.forEach(bake)
  execSync('npx vite build --base ./', { stdio: 'inherit' })
  execSync(`npx html-inline -i dist/index.html -o ${OUT}`, { stdio: 'inherit' })
  console.log(`\n✓ Arquivo único gerado em ${OUT}`)
} finally {
  ASSETS.forEach(restore)   // garante que os manifestos do source voltam com caminhos
  console.log('manifestos restaurados (versão com caminhos)')
}

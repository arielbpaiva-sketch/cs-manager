// Coleta logos das organizações no Liquipedia (CS).
// Via curl (--compressed); pega o param de logo do infobox (lightmode/darkmode).
// Saída: public/logos/<slug>.<ext> + src/team-logos.json (nome da org -> caminho).
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const __dir = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dir, '..')
const OUT_DIR = join(ROOT, 'public', 'logos')
const MANIFEST = join(ROOT, 'src', 'team-logos.json')
const UA = 'FM-CS-Manager/1.0 (personal project; adm@p3rformar.com.br)'
const API = 'https://liquipedia.net/counterstrike/api.php'
const sleep = ms => new Promise(r => setTimeout(r, ms))

// nome no jogo -> título da página no Liquipedia (quando difere)
const PAGE = {
  Vitality: 'Team Vitality', Spirit: 'Team Spirit', Falcons: 'Team Falcons', FaZe: 'FaZe Clan',
  G2: 'G2 Esports', Liquid: 'Team Liquid', 'Natus Vincere': 'Natus Vincere', Aurora: 'Aurora Gaming',
  BetBoom: 'BetBoom Team', '9z': '9z Team', Complexity: 'Complexity Gaming', Wildcard: 'Wildcard Gaming',
  Imperial: 'Imperial Esports', 'Lynn Vision': 'Lynn Vision Gaming', paiN: 'paiN Gaming',
  EG: 'Evil Geniuses', 'NRG/100T': '100 Thieves', fnatic: 'Fnatic', mousesports: 'Mousesports',
}
const slug = n => n.replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'org'

const orgs = JSON.parse(readFileSync(process.argv[2], 'utf8'))
mkdirSync(OUT_DIR, { recursive: true })
const manifest = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, 'utf8')) : {}

function curlJSON(url) {
  return JSON.parse(execFileSync('curl', ['-s', '-m', '25', '--compressed', '-A', UA, url], { maxBuffer: 64 * 1024 * 1024 }).toString())
}
function logoParam(page) {
  const u = `${API}?action=query&titles=${encodeURIComponent(page)}&prop=revisions&rvprop=content&rvslots=main&redirects=1&format=json`
  const d = curlJSON(u)
  const p = Object.values(d?.query?.pages || {})[0]
  if (!p || p.missing !== undefined) return null
  const txt = p?.revisions?.[0]?.slots?.main?.['*'] || ''
  // prioriza logo lightmode (costuma ser branco/claro, ideal p/ UI dark)
  const keys = ['image_light', 'logo_lightmode', 'image', 'logo', 'logo_darkmode', 'image_dark']
  for (const k of keys) {
    const m = txt.match(new RegExp('\\n\\s*\\|\\s*' + k + '\\s*=\\s*([^\\n|]+)', 'i'))
    const v = m && m[1].trim()
    if (v && !/^\s*$/.test(v)) return v
  }
  return null
}
function fileUrl(imageName) {
  const u = `${API}?action=query&titles=${encodeURIComponent('File:' + imageName)}&prop=imageinfo&iiprop=url&iiurlwidth=128&format=json`
  const d = curlJSON(u)
  const ii = Object.values(d?.query?.pages || {})[0]?.imageinfo?.[0]
  return ii ? (ii.thumburl || ii.url) : null
}

let ok = 0, miss = 0, err = 0
for (const { name } of orgs) {
  if (manifest[name]) { ok++; continue }
  const page = PAGE[name] || name
  try {
    const img = logoParam(page); await sleep(2200)
    if (!img) { console.log(`[miss] ${name} (${page}) — sem logo`); miss++; manifest[name] = null; continue }
    const url = fileUrl(img); await sleep(2200)
    if (!url) { console.log(`[miss] ${name} — sem URL p/ ${img}`); miss++; manifest[name] = null; continue }
    const ext = (url.match(/\.(png|svg|jpg|jpeg|webp)/i)?.[1] || 'png').toLowerCase()
    const file = `${slug(name)}.${ext}`
    execFileSync('curl', ['-s', '-m', '40', '--compressed', '-A', UA, '-o', join(OUT_DIR, file), url])
    manifest[name] = `logos/${file}`
    console.log(`[ok ${++ok}] ${name} -> ${file}`)
    await sleep(900)
  } catch (e) { err++; console.log(`[err] ${name}: ${String(e).slice(0, 100)}`); await sleep(1500) }
  writeFileSync(MANIFEST, JSON.stringify(manifest, null, 0))
}
writeFileSync(MANIFEST, JSON.stringify(manifest, null, 0))
console.log(`\nDONE — ok=${ok} miss=${miss} err=${err}`)

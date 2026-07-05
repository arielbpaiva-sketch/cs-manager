// Coleta fotos de jogadores no Liquipedia (CS) para os times top-16.
// Via curl (--compressed) p/ respeitar o gzip obrigatório da API; rate-limit gentil.
// Saída: public/players/<slug>.<ext> + src/player-photos.json (nick -> caminho).
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const __dir = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dir, '..')
const OUT_DIR = join(ROOT, 'public', 'players')
const MANIFEST = join(ROOT, 'src', 'player-photos.json')
const UA = 'FM-CS-Manager/1.0 (personal project; adm@p3rformar.com.br)'
const API = 'https://liquipedia.net/counterstrike/api.php'
const sleep = ms => new Promise(r => setTimeout(r, ms))

const players = JSON.parse(readFileSync(process.argv[2], 'utf8'))
mkdirSync(OUT_DIR, { recursive: true })
const manifest = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, 'utf8')) : {}

const slug = n => n.replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_+|_+$/g, '') || ('p' + Math.abs([...n].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7)))

function curlJSON(url) {
  const out = execFileSync('curl', ['-s', '-m', '25', '--compressed', '-A', UA, url], { maxBuffer: 64 * 1024 * 1024 }).toString()
  return JSON.parse(out)
}
function curlDownload(url, dest) {
  execFileSync('curl', ['-s', '-m', '40', '--compressed', '-A', UA, '-o', dest, url], { maxBuffer: 64 * 1024 * 1024 })
}

function imageParam(nick) {
  const u = `${API}?action=query&titles=${encodeURIComponent(nick)}&prop=revisions&rvprop=content&rvslots=main&format=json`
  const d = curlJSON(u)
  const pages = d?.query?.pages || {}
  const page = Object.values(pages)[0]
  if (!page || page.missing !== undefined) return null
  const txt = page?.revisions?.[0]?.slots?.main?.['*'] || ''
  const m = txt.match(/\n\s*\|\s*image\s*=\s*([^\n|]+)/i) || txt.match(/image\s*=\s*([^\n|]+)/i)
  const v = m ? m[1].trim() : ''
  return v && !/^\s*$/.test(v) ? v : null
}
function fileUrl(imageName) {
  const u = `${API}?action=query&titles=${encodeURIComponent('File:' + imageName)}&prop=imageinfo&iiprop=url&iiurlwidth=256&format=json`
  const d = curlJSON(u)
  const page = Object.values(d?.query?.pages || {})[0]
  const ii = page?.imageinfo?.[0]
  return ii ? (ii.thumburl || ii.url) : null
}

let ok = 0, miss = 0, err = 0
for (let i = 0; i < players.length; i++) {
  const { team, n } = players[i]
  if (manifest[n]) { console.log(`[skip] ${n} (já no manifesto)`); ok++; continue }
  try {
    const img = imageParam(n)
    await sleep(2200)
    if (!img) { console.log(`[miss] ${n} (${team}) — sem image=`); miss++; manifest[n] = null; continue }
    const url = fileUrl(img)
    await sleep(2200)
    if (!url) { console.log(`[miss] ${n} (${team}) — sem URL p/ ${img}`); miss++; manifest[n] = null; continue }
    const ext = (url.match(/\.(jpg|jpeg|png|webp|gif)/i)?.[1] || 'jpg').toLowerCase()
    const file = `${slug(n)}.${ext}`
    curlDownload(url, join(OUT_DIR, file))
    manifest[n] = `players/${file}`
    console.log(`[ok ${++ok}/${players.length}] ${n} (${team}) -> ${file}`)
    await sleep(900)
  } catch (e) {
    err++
    console.log(`[err] ${n} (${team}): ${String(e).slice(0, 120)}`)
    await sleep(1500)
  }
  if (i % 5 === 0) writeFileSync(MANIFEST, JSON.stringify(manifest, null, 0))
}
writeFileSync(MANIFEST, JSON.stringify(manifest, null, 0))
console.log(`\nDONE — ok=${ok} miss=${miss} err=${err}. Manifesto: ${MANIFEST}`)

import { useEffect, useRef, useState } from 'react'
import { E } from '@/store'
import { teamLogo } from '@/components/game/primitives'
import { Modal, ModalFoot, CloseButton } from '@/components/game/Modal'
import { FOCUS, DEFAULT_FOCUS } from '@/components/game/photo-focus'
import { Button } from '@/components/ui/button'
import { Download, Copy, Check } from 'lucide-react'
import { plain } from '@/lib/text'
import photos from '@/player-photos.json'

const PHOTOS = photos as Record<string, string | null>
const W = 1080, H = 1350

function loadImg(src: string | null | undefined): Promise<HTMLImageElement | null> {
  return new Promise(res => {
    if (!src) return res(null)
    const img = new Image()
    img.onload = () => res(img)
    img.onerror = () => res(null)
    img.src = src
  })
}

/** Estatísticas da temporada do usuário no ano (do histórico + carreiras dos jogadores). */
function seasonStats(year: number) {
  const u = E.userTeam()
  const hist = (u.history || []).filter((h: any) => h.year === year)
  const played = hist.filter((h: any) => !h.dnp)
  const titles = hist.filter((h: any) => h.champion).length
  const best = played.reduce((b: any, h: any) => (h.finalPos != null && (b == null || h.finalPos < b.finalPos)) ? h : b, null)
  const mvp = (u.roster || []).map((p: any) => {
    const evs = (p.career || []).filter((c: any) => c.year === year)
    if (!evs.length) return null
    const avg = evs.reduce((s: number, c: any) => s + (c.rating || 1), 0) / evs.length
    return { name: p.n, nat: p.nat, avg, events: evs.length }
  }).filter(Boolean).sort((a: any, b: any) => b.avg - a.avg)[0]
  return { org: u.name, country: u.country, rank: u.rank, played: played.length, titles, best, mvp }
}

export default function SeasonCard({ open, onClose, year }: { open: boolean; onClose: () => void; year: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [copied, setCopied] = useState(false)
  const isCurrent = year === E.getState().year

  useEffect(() => {
    if (!open) return
    setCopied(false)
    let cancelled = false
    ;(async () => {
      const s = seasonStats(year)
      try { await Promise.all(['900 100px Archivo', '600 30px Archivo'].map(x => document.fonts.load(x))) } catch { /* ignore */ }
      const [crest, mvpPhoto] = await Promise.all([loadImg(teamLogo(s.org)), loadImg(s.mvp ? PHOTOS[s.mvp.name] : null)])
      if (cancelled) return
      const cv = canvasRef.current; if (!cv) return
      const ctx = cv.getContext('2d'); if (!ctx) return
      drawCard(ctx, s, crest, mvpPhoto, isCurrent, year)
    })()
    return () => { cancelled = true }
  }, [open, year, isCurrent])

  if (!open) return null

  const filename = () => `${seasonStats(year).org.replace(/\s+/g, '-')}-temporada-${year}.png`
  const download = () => {
    canvasRef.current?.toBlob(blob => {
      if (!blob) return
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename(); a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 1000)
    }, 'image/png')
  }
  const copy = () => {
    canvasRef.current?.toBlob(async blob => {
      if (!blob) return
      try { await navigator.clipboard.write([new (window as any).ClipboardItem({ 'image/png': blob })]); setCopied(true); setTimeout(() => setCopied(false), 2000) }
      catch { download() } // navegador sem clipboard de imagem → baixa
    }, 'image/png')
  }

  return (
    <Modal label={`Cartão da temporada ${year}`} width={440} onClose={onClose}>
      <div className="flex items-center justify-between py-1 pl-5 pr-2"><h2 className="text-base font-bold">Cartão da temporada {year}</h2><CloseButton onClick={onClose} /></div>
      <div className="flex min-h-0 flex-1 justify-center px-5"><canvas ref={canvasRef} width={W} height={H} role="img" aria-label="Resumo da temporada em imagem" className="max-h-[68vh] w-auto max-w-full" style={{ aspectRatio: `${W}/${H}` }} /></div>
      <ModalFoot className="mt-4">
        <Button className="flex-1" onClick={download}><Download />Baixar PNG</Button>
        <Button variant="secondary" className="flex-1" onClick={copy}>{copied ? <><Check className="text-grn" />Copiado!</> : <><Copy />Copiar</>}</Button>
        <p className="w-full text-center text-sm text-muted-foreground">Mande no grupo e provoque a rapaziada.</p>
      </ModalFoot>
    </Modal>
  )
}

/** Mesma linguagem da tela: a cor do time ocupa o cartão e o resultado é o maior texto. Cores vêm dos tokens. */
function drawCard(ctx: CanvasRenderingContext2D, s: any, crest: HTMLImageElement | null, photo: HTMLImageElement | null, isCurrent: boolean, yr: number) {
  const css = getComputedStyle(document.documentElement)
  const tok = (n: string) => `hsl(${css.getPropertyValue(n).trim()})`
  const TEAM = tok('--team'), INK = tok('--ink'), PLATE = tok('--plate')
  const M = 72
  const font = (w: number, size: number, stretch: string) => { ctx.font = `${w} ${size}px Archivo, sans-serif`; (ctx as any).fontStretch = stretch }
  const text = (str: string, x: number, y: number, size: number, w = 600, stretch = 'normal', color = INK) => { font(w, size, stretch); ctx.fillStyle = color; ctx.fillText(str, x, y) }
  const fit = (str: string, max: number, start: number, w: number, stretch: string) => { let z = start; while (z > 40) { font(w, z, stretch); if (ctx.measureText(str).width <= max) break; z -= 4 } return z }
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = TEAM; ctx.fillRect(0, 0, W, H)

  // topo: logo sobre a placa, time e ano
  ctx.fillStyle = PLATE; ctx.beginPath(); ctx.roundRect(M, M, 168, 168, 14); ctx.fill()
  if (crest) { const k = Math.min(140 / crest.width, 140 / crest.height); ctx.drawImage(crest, M + 84 - crest.width * k / 2, M + 84 - crest.height * k / 2, crest.width * k, crest.height * k) }
  else { ctx.textAlign = 'center'; text((s.org[0] || '?').toUpperCase(), M + 84, M + 122, 110, 900, 'expanded'); ctx.textAlign = 'left' }
  text(s.org, M + 200, M + 82, fit(s.org, W - M * 2 - 200, 72, 900, 'expanded'), 900, 'expanded')
  text(`Temporada ${yr}`, M + 200, M + 140, 40, 600)

  // herói: melhor resultado
  const label = s.titles > 0 ? `${s.titles} ${s.titles > 1 ? 'títulos' : 'título'} no ano, o maior deles` : (s.best ? 'Melhor campanha' : 'Temporada')
  const hero = s.best ? (s.best.champion ? 'CAMPEÃO' : plain(s.best.posLabel || s.best.placement || 'Disputou')) : 'EM ANDAMENTO'
  text(label, M, 372, 40, 600)
  const hs = fit(hero, W - M * 2, 230, 900, 'expanded')
  text(hero, M - 6, 372 + hs * 0.92, hs, 900, 'expanded')
  const under = 372 + hs * 0.92
  if (s.best?.t) text(s.best.t, M, under + 66, fit(s.best.t, W - M * 2, 48, 700, 'normal'), 700)

  // faixa de tinta com a foto do destaque
  const y0 = 760
  ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(0, y0 + 70); ctx.lineTo(W, y0 - 40); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill()
  if (s.mvp && photo) {
    const [fx, fy, fh] = FOCUS[s.mvp.name] || DEFAULT_FOCUS
    const bw = 470, bh = 560, bx = W - bw, by = H - bh
    const scale = Math.max((bh * 0.5) / (photo.height * fh / 100), bh / photo.height, bw / photo.width)
    const pw = photo.width * scale, ph = photo.height * scale
    const px = Math.min(bx, Math.max(bx + bw - pw, bx + bw / 2 - pw * fx / 100)), py = Math.min(by, Math.max(by + bh - ph, by + bh * 0.42 - ph * fy / 100))
    ctx.save(); ctx.beginPath(); ctx.rect(bx, by, bw, bh); ctx.clip(); ctx.drawImage(photo, px, py, pw, ph); ctx.restore()
  }
  if (s.mvp) {
    text('MVP da temporada', M, 930, 36, 600, 'normal', PLATE)
    text(s.mvp.name, M, 1006, fit(s.mvp.name, photo ? W - 470 - M * 1.4 : W - M * 2, 80, 900, 'expanded'), 900, 'expanded', TEAM)
    text(`rating ${s.mvp.avg.toFixed(2)}`, M, 1056, 40, 600, 'normal', PLATE)
  }
  text(`${s.played} ${s.played === 1 ? 'torneio jogado' : 'torneios jogados'}`, M, 1186, 40, 700, 'normal', PLATE)
  if (isCurrent) text(`${s.rank}º no Valve Ranking`, M, 1238, 40, 700, 'normal', PLATE)
  text('CS Manager', M, H - M + 18, 28, 600, 'normal', PLATE)
}

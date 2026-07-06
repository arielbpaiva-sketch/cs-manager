import { useEffect, useRef, useState } from 'react'
import { E } from '@/store'
import { teamPrimaryHSL } from '@/engine'
import { teamLogo } from '@/components/game/primitives'
import { Button } from '@/components/ui/button'
import { Download, Copy, X, Check } from 'lucide-react'
import photos from '@/player-photos.json'

const PHOTOS = photos as Record<string, string | null>
const W = 1080, H = 1350
const GOLD = '#d9a441', BG = '#0b1016', INK = '#eef2f6', MUTE = '#8a96a3'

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
      try { await (document as any).fonts?.ready } catch { /* ignore */ }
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
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-background/85 p-4 backdrop-blur-sm animate-in-fade" onClick={onClose}>
      <div className="flex max-h-[92vh] w-full max-w-sm flex-col items-center gap-3" onClick={e => e.stopPropagation()}>
        <canvas
          ref={canvasRef} width={W} height={H}
          className="w-full max-w-[360px] rounded-2xl border border-border shadow-2xl"
          style={{ aspectRatio: `${W}/${H}` }}
        />
        <div className="flex w-full max-w-[360px] items-center gap-2">
          <Button className="flex-1 font-bold" onClick={download}><Download className="mr-1.5 h-4 w-4" /> Baixar PNG</Button>
          <Button variant="secondary" className="flex-1" onClick={copy}>{copied ? <><Check className="mr-1.5 h-4 w-4 text-grn" /> Copiado!</> : <><Copy className="mr-1.5 h-4 w-4" /> Copiar</>}</Button>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Fechar"><X className="h-4 w-4" /></Button>
        </div>
        <p className="text-center text-[11px] text-muted-foreground">Mande no grupo e provoque a rapaziada. 🏆</p>
      </div>
    </div>
  )
}

function drawCard(ctx: CanvasRenderingContext2D, s: any, crest: HTMLImageElement | null, photo: HTMLImageElement | null, isCurrent: boolean, yr: number) {
  const accent = `hsl(${teamPrimaryHSL(s.org, 62, 52)})`   // verde suave, sem neon
  const cx = W / 2
  const crY = 420, crR = 106                                // escudo prominente (como no card colecionável)

  // fundo escuro + brilho sutil atrás do escudo (sem a "bola" gigante)
  const g = ctx.createLinearGradient(0, 0, 0, H)
  g.addColorStop(0, '#0e141b'); g.addColorStop(1, BG)
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
  const glow = ctx.createRadialGradient(cx, crY, 30, cx, crY, 320)
  glow.addColorStop(0, `hsl(${teamPrimaryHSL(s.org, 55, 55)} / 0.16)`); glow.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H)

  // moldura Art Deco (linha dupla dourada)
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.strokeRect(40, 40, W - 80, H - 80)
  ctx.lineWidth = 1; ctx.strokeRect(54, 54, W - 108, H - 108)

  const center = (str: string, y: number, size: number, color = INK, weight = '700', spacing = 0) => {
    ctx.font = `${weight} ${size}px 'Oswald','Arial Narrow',sans-serif`
    ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'
    try { (ctx as any).letterSpacing = spacing ? `${spacing}px` : '0px' } catch { /* ignore */ }
    ctx.fillText(str, cx, y)
    try { (ctx as any).letterSpacing = '0px' } catch { /* ignore */ }
  }
  const rule = (y: number) => {
    const w = 300
    const grad = ctx.createLinearGradient(cx - w, y, cx + w, y)
    grad.addColorStop(0, 'rgba(217,164,65,0)'); grad.addColorStop(0.5, GOLD); grad.addColorStop(1, 'rgba(217,164,65,0)')
    ctx.strokeStyle = grad; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - w, y); ctx.lineTo(cx + w, y); ctx.stroke()
    ctx.fillStyle = GOLD; ctx.save(); ctx.translate(cx, y); ctx.rotate(Math.PI / 4); ctx.fillRect(-6, -6, 12, 12); ctx.restore()
  }

  const fitFont = (str: string, maxW: number, start: number, weight: string) => {
    let size = start
    while (size > 44) { ctx.font = `${weight} ${size}px 'Oswald','Arial Narrow',sans-serif`; if (ctx.measureText(str).width <= maxW) break; size -= 4 }
    return size
  }

  center('CS MANAGER · TEMPORADA', 150, 30, GOLD, '600', 8)
  center(`${s.org.toUpperCase()} · ${yr}`, 222, 54, accent, '800', 1)

  // escudo prominente com anel dourado (imagem ou fallback com inicial)
  ctx.save(); ctx.beginPath(); ctx.arc(cx, crY, crR, 0, Math.PI * 2); ctx.closePath()
  ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fill()
  if (crest) { ctx.clip(); const d = crR * 1.72; ctx.drawImage(crest, cx - d / 2, crY - d / 2, d, d) }
  else { ctx.fillStyle = accent; ctx.fill(); ctx.fillStyle = '#0b1016'; ctx.font = `800 112px 'Oswald',sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText((s.org[0] || '?').toUpperCase(), cx, crY + 4) }
  ctx.restore()
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, crY, crR, 0, Math.PI * 2); ctx.stroke()

  // ---- herói: melhor resultado da temporada, em degradê branco→dourado ----
  const heroLabel = s.titles > 0 ? `${s.titles} ${s.titles > 1 ? 'TÍTULOS' : 'TÍTULO'} · MELHOR` : (s.best ? 'MELHOR CAMPANHA' : 'TEMPORADA')
  const heroText = s.best ? (s.best.champion ? 'CAMPEÃO' : (s.best.posLabel || s.best.placement || '—')) : 'EM ANDAMENTO'
  center(heroLabel, 636, 30, MUTE, '600', 6)
  const hs = fitFont(heroText, 900, 150, '900')
  ctx.font = `900 ${hs}px 'Oswald','Arial Narrow',sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'
  try { (ctx as any).letterSpacing = '0px' } catch { /* ignore */ }
  const hy = 776
  const hg = ctx.createLinearGradient(0, hy - hs * 0.8, 0, hy + 6)
  hg.addColorStop(0, '#ffffff'); hg.addColorStop(1, GOLD)
  ctx.fillStyle = hg; ctx.fillText(heroText, cx, hy)
  if (s.best && s.best.t) center(s.best.t, 848, 36, '#aab4bf', '500')

  rule(924)

  // ---- stats ----
  let y = 1006
  center(`${s.played} ${s.played === 1 ? 'torneio jogado' : 'torneios jogados'}`, y, 40, INK, '600'); y += 52
  if (isCurrent) { center(`Valve Ranking · #${s.rank} do mundo`, y, 36, accent, '700'); y += 52 }

  // ---- MVP centralizado (rótulo + foto/inicial + nome + rating) ----
  if (s.mvp) {
    rule(y + 2); y += 66
    center('MVP DA TEMPORADA', y, 26, MUTE, '600', 6); y += 62
    const pr = 46
    ctx.font = `800 46px 'Oswald',sans-serif`; const nameW = ctx.measureText(s.mvp.name).width
    ctx.font = `600 30px 'Oswald',sans-serif`; const ratStr = `  ·  ${s.mvp.avg.toFixed(2)}`; const ratW = ctx.measureText(ratStr).width
    const sx = cx - (pr * 2 + 20 + nameW + ratW) / 2, pcy = y - 8
    ctx.save(); ctx.beginPath(); ctx.arc(sx + pr, pcy, pr, 0, Math.PI * 2); ctx.closePath()
    if (photo) { ctx.clip(); ctx.drawImage(photo, sx, pcy - pr, pr * 2, pr * 2) }
    else { ctx.fillStyle = accent; ctx.fill(); ctx.fillStyle = '#0b1016'; ctx.font = `800 40px 'Oswald',sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText((s.mvp.name[0] || '?').toUpperCase(), sx + pr, pcy + 2) }
    ctx.restore()
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sx + pr, pcy, pr, 0, Math.PI * 2); ctx.stroke()
    const tx = sx + pr * 2 + 20
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'
    ctx.font = `800 46px 'Oswald',sans-serif`; ctx.fillStyle = INK; ctx.fillText(s.mvp.name, tx, pcy + 15)
    ctx.font = `600 30px 'Oswald',sans-serif`; ctx.fillStyle = GOLD; ctx.fillText(ratStr, tx + nameW, pcy + 15)
  }
}

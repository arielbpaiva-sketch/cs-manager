import { useState } from 'react'
import { E } from '@/store'
import { positionMap, positionFit, positionTeamMod, clamp } from '@/engine'
import { PlayerAvatar } from './PlayerAvatar'
import { StarRating, flagEmoji } from './primitives'
import { cn } from '@/lib/utils'
import { RotateCcw, TriangleAlert, ArrowLeftRight } from 'lucide-react'

/* Formação estilo FM: linhas táticas de cima pra baixo. */
const ROWS: { label: string; hint: string; slots: string[] }[] = [
  { label: 'Frente', hint: 'entram primeiro, abrem o mapa', slots: ['entry', 'lurker'] },
  { label: 'Meio', hint: 'controle, AWP e utility', slots: ['awp', 'support'] },
  { label: 'Base', hint: 'leitura e comando da rodada', slots: ['igl'] },
]

export function TacticalBoard() {
  const u = E.userTeam()
  const [sel, setSel] = useState<string | null>(null)
  const [dragId, setDragId] = useState<string | null>(null)
  const [, tick] = useState(0)

  const pos = positionMap(u)
  const fits = positionFit(u)
  const mod = positionTeamMod(u)
  const bySlot = (id: string) => fits.find((f: any) => f.slot.id === id)

  function swap(a: string, b: string) {
    const t = pos[a]; pos[a] = pos[b]; pos[b] = t
    E.persist(); setSel(null); setDragId(null); tick(n => n + 1)
  }
  function clickSlot(id: string) {
    if (!sel) { setSel(id); return }
    if (sel === id) { setSel(null); return }
    swap(sel, id)
  }

  const modTone = mod > 0 ? 'text-grn' : mod <= -1.5 ? 'text-red2' : mod < 0 ? 'text-primary' : 'text-muted-foreground'
  const modLabel = mod > 0 ? 'Lineup no encaixe ideal' : mod < 0 ? 'Jogadores fora de posição' : 'Encaixe neutro'

  return (
    <div>
      {/* Impacto em partida */}
      <div className="mb-3 flex flex-wrap items-center gap-2 rounded-lg border border-border bg-background/40 px-3 py-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Impacto em partida</span>
        <span className={cn('text-[13px] font-bold', modTone)}>{modLabel}</span>
        <b className={cn('ml-auto font-mono-num text-sm', modTone)}>{mod > 0 ? '+' : ''}{mod.toFixed(1)} OV</b>
        <button
          className="flex items-center gap-1 rounded-lg border border-border px-2 py-1 text-[12px] font-semibold text-muted-foreground transition hover:border-primary/50 hover:text-primary"
          onClick={() => { u.tactics.positions = null; positionMap(u); E.persist(); setSel(null); tick(n => n + 1) }}
        ><RotateCcw className="h-3.5 w-3.5" /> Auto</button>
      </div>

      {/* Linhas da formação */}
      <div className="overflow-hidden rounded-xl border border-border bg-background/30">
        {ROWS.map((row, ri) => (
          <div key={row.label} className={cn('flex flex-col gap-2 px-3 py-2.5 sm:flex-row sm:items-center', ri < ROWS.length - 1 && 'border-b border-dashed border-border')}>
            <div className="w-28 shrink-0">
              <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-gold">{row.label}</div>
              <div className="text-[10px] leading-tight text-muted-foreground">{row.hint}</div>
            </div>
            <div className="flex flex-1 flex-wrap gap-2">
              {row.slots.map(id => {
                const f: any = bySlot(id)
                if (!f) return null
                const off = f.delta <= -5
                return (
                  <button
                    key={id}
                    draggable
                    onDragStart={() => setDragId(id)}
                    onDragEnd={() => setDragId(null)}
                    onDragOver={e => e.preventDefault()}
                    onDrop={() => dragId && dragId !== id && swap(dragId, id)}
                    onClick={() => clickSlot(id)}
                    title={`${f.slot.label} · encaixe ${Math.round(f.fit)} — clique em duas posições para trocar`}
                    className={cn(
                      'flex min-w-[220px] flex-1 items-center gap-2.5 rounded-lg border px-2.5 py-2 text-left transition',
                      sel === id ? 'border-primary bg-primary/10 ring-1 ring-primary' : 'border-border bg-card/60 hover:border-primary/50',
                      dragId === id && 'opacity-50',
                    )}
                  >
                    <PlayerAvatar player={f.player} size={38} rounded="full" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-semibold">{flagEmoji(f.player.nat)} {f.player.n}</span>
                      <StarRating value={clamp(f.fit / 99 * 5, 0.5, 5)} className="text-[11px]" />
                    </span>
                    <span className="flex shrink-0 flex-col items-end gap-1">
                      <span className="rounded bg-secondary px-1.5 py-px text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{f.slot.label}</span>
                      {off && <span className="flex items-center gap-0.5 rounded bg-[hsl(var(--red))]/15 px-1.5 py-px text-[9px] font-bold uppercase text-red2"><TriangleAlert className="h-2.5 w-2.5" /> fora de posição</span>}
                      {sel === id && <ArrowLeftRight className="h-3.5 w-3.5 text-primary" />}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      <p className="mt-2 text-xs text-muted-foreground">
        {sel
          ? <>Posição <b className="text-primary">{bySlot(sel)?.slot.label}</b> selecionada — clique em outra posição para trocar os jogadores.</>
          : 'Clique em duas posições para trocar (ou arraste). As estrelas mostram o encaixe do jogador na função — o total pesa na força do time em partida.'}
      </p>
    </div>
  )
}

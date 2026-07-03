import { useState } from 'react'
import { E } from '@/store'
import { positionMap, positionFit, positionTeamMod, clamp } from '@/engine'
import { PlayerAvatar } from './PlayerAvatar'
import { StarRating, flagEmoji } from './primitives'
import { cn } from '@/lib/utils'
import { RotateCcw, TriangleAlert, ArrowLeftRight } from 'lucide-react'

/* Atribuição por FUNÇÃO (sem posição espacial). Ordem de exibição + descrição. */
const SLOT_META: { id: string; desc: string }[] = [
  { id: 'igl', desc: 'comando e leitura' },
  { id: 'awp', desc: 'mira longa' },
  { id: 'entry', desc: 'abertura agressiva' },
  { id: 'support', desc: 'utility e execução' },
  { id: 'lurker', desc: 'flanco e clutch' },
]

export function TacticalBoard({ compact = false }: { compact?: boolean }) {
  const u = E.userTeam()
  const [sel, setSel] = useState<string | null>(null)
  const [dragId, setDragId] = useState<string | null>(null)
  const [, tick] = useState(0)

  const pos = positionMap(u)
  const fits = positionFit(u)
  const fitMod = positionTeamMod(u)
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

  const fitTone = fitMod < -1 ? 'text-red2' : fitMod < 0 ? 'text-primary' : 'text-grn'

  return (
    <div>
      {/* Encaixe geral + auto */}
      <div className="mb-3 flex flex-wrap items-center gap-2 rounded-lg border border-border bg-background/40 px-3 py-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Encaixe do lineup</span>
        <b className={cn('font-mono-num text-sm', fitTone)}>{fitMod > 0 ? '+' : ''}{fitMod.toFixed(1)} OV</b>
        {!compact && <span className="text-[11px] text-muted-foreground">· o matchup contra cada adversário aparece na preparação da partida</span>}
        <button
          className="ml-auto flex items-center gap-1 rounded-lg border border-border px-2 py-1 text-[12px] font-semibold text-muted-foreground transition hover:border-primary/50 hover:text-primary"
          onClick={() => { u.tactics.positions = null; positionMap(u); E.persist(); setSel(null); tick(n => n + 1) }}
        ><RotateCcw className="h-3.5 w-3.5" /> Auto</button>
      </div>

      {/* Grade de funções */}
      <div className={cn('grid grid-cols-1 gap-2 sm:grid-cols-2', compact ? 'lg:grid-cols-2' : 'lg:grid-cols-3')}>
        {SLOT_META.map(({ id, desc }) => {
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
              title={`${f.slot.label} · encaixe ${Math.round(f.fit)} — clique em duas funções para trocar`}
              className={cn(
                'flex items-center gap-2.5 rounded-lg border px-3 py-2.5 text-left transition',
                sel === id ? 'border-primary bg-primary/10 ring-1 ring-primary' : 'border-border bg-card/60 hover:border-primary/50',
                dragId === id && 'opacity-50',
              )}
            >
              <div className="w-[74px] shrink-0">
                <div className="text-[11px] font-bold uppercase tracking-wider text-gold">{f.slot.label}</div>
                <div className="text-[9.5px] leading-tight text-muted-foreground">{desc}</div>
              </div>
              <PlayerAvatar player={f.player} size={36} rounded="full" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-semibold">{flagEmoji(f.player.nat)} {f.player.n}</span>
                <StarRating value={clamp(f.fit / 99 * 5, 0.5, 5)} className="text-[11px]" />
              </span>
              <span className="flex shrink-0 flex-col items-end gap-1">
                {off && <span className="flex items-center gap-0.5 rounded bg-[hsl(var(--red))]/15 px-1.5 py-px text-[9px] font-bold uppercase text-red2"><TriangleAlert className="h-2.5 w-2.5" /> fora</span>}
                {sel === id && <ArrowLeftRight className="h-3.5 w-3.5 text-primary" />}
              </span>
            </button>
          )
        })}
      </div>

      <p className="mt-2 text-xs text-muted-foreground">
        {sel
          ? <>Função <b className="text-primary">{bySlot(sel)?.slot.label}</b> selecionada — clique em outra para trocar os jogadores.</>
          : 'Clique em duas funções para trocar (ou arraste). Estrelas = encaixe do jogador na função. Não existe escalação perfeita: o valor de cada perfil depende do adversário.'}
      </p>
    </div>
  )
}

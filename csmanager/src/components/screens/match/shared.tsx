import { Bomb, Clock, ShieldCheck, Skull } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { E } from '@/store'
import { Slider } from '@/components/ui/slider'
import { cn } from '@/lib/utils'

export const END_ICON: Record<string, LucideIcon> = { bomb: Bomb, defuse: ShieldCheck, time: Clock, elim: Skull }
export const END_LABEL: Record<string, string> = { bomb: 'Bomba explodiu', defuse: 'Bomba desarmada', time: 'Tempo esgotado', elim: 'Eliminação' }

export const TACTICS: [string, string, string][] = [
  ['default', 'Padrão', 'Equilíbrio entre agressão e controle'],
  ['aggressive', 'Agressiva', 'Pressão, entries rápidas (alto risco/retorno)'],
  ['contact', 'Contato', 'Duelos de aim, ritmo alto'],
  ['tactical', 'Tática', 'Execuções lentas, uso de utility'],
  ['anti', 'Anti-strat', 'Counterar tendências do rival'],
  ['eco-heavy', 'Econômica', 'Força buy, guarda dinheiro'],
]

/** Rounds como no placar do CS: uma linha por time, o ícone cai na linha de quem venceu. */
export function RoundStrip({ us, them, history, live, className }: { us: string; them: string; history: any[]; live?: boolean; className?: string }) {
  const rounds = history.filter((h: any) => typeof h.r === 'number').slice().reverse()
  const total = Math.max(24, rounds.length + (live && rounds.length >= 24 ? 1 : 0))
  const cells = Array.from({ length: total }, (_, i) => rounds[i])
  const gap = (i: number) => i === 12 || i === 24
  return (
    <div className={cn('overflow-x-auto bg-card', className)}>
      <div className="flex min-w-[760px] gap-0.5 px-4 py-2 lg:px-6">
        <div className="mr-1 grid w-[84px] shrink-0 grid-rows-[18px_24px_24px] gap-px text-right text-xs font-bold">
          <span /><span className="self-center truncate">{us}</span><span className="self-center truncate">{them}</span>
        </div>
        {cells.map((h: any, i: number) => {
          const Icon = h ? END_ICON[h.end] : null
          const now = live && i === rounds.length
          return (
            <div key={i} className={cn('grid min-w-0 flex-1 grid-rows-[18px_24px_24px] gap-px', gap(i) && 'ml-4')}
              title={h ? `Round ${h.r}, ${h.side === 'CT' ? 'defendendo (CT)' : 'atacando (TR)'}: ${h.won ? 'ganho' : 'perdido'}${h.end ? `, ${END_LABEL[h.end].toLowerCase()}` : ''}` : undefined}>
              <span className={cn('num text-center text-xs font-semibold', !h ? 'text-muted-foreground' : h.side === 'CT' ? 'text-ct' : 'text-tr')}>{i + 1}</span>
              {[true, false].map(mine => {
                const hit = h && !!h.won === mine
                return (
                  <span key={String(mine)} className={cn('flex items-center justify-center', hit ? cn('stamp text-ink', mine ? 'bg-team' : 'bg-rival') : 'bg-raised', now && 'now bg-foreground/40')}>
                    {hit && Icon && <Icon className="h-3.5 w-3.5" strokeWidth={2.5} />}
                  </span>
                )
              })}
            </div>
          )
        })}
      </div>
    </div>
  )
}

/** Momentum round a round. A escala fecha em ±40: o valor real raramente passa disso. */
export function MomentumChart({ history, height = 64 }: { history: any[]; height?: number }) {
  const moms = history.filter((h: any) => typeof h.r === 'number').slice().reverse().map((h: any) => h.mom ?? 0)
  const n = Math.max(24, moms.length), W = n * 20, mid = height / 2, lim = 40
  const y = (m: number) => mid - (Math.max(-lim, Math.min(lim, m)) / lim) * (mid - 2)
  const d = `M0 ${mid}${moms.map((m: number, i: number) => `L${(i + 1) * 20} ${y(m).toFixed(1)}`).join('')}L${moms.length * 20} ${mid}Z`
  return (
    <svg width="100%" height={height} viewBox={`0 0 ${W} ${height}`} preserveAspectRatio="none" role="img" aria-label={`Momentum atual ${moms[moms.length - 1] ?? 0}`}>
      <defs><clipPath id="mom-up"><rect width={W} height={mid} /></clipPath><clipPath id="mom-down"><rect y={mid} width={W} height={mid} /></clipPath></defs>
      <path d={d} className="fill-team" clipPath="url(#mom-up)" />
      <path d={d} className="fill-rival" clipPath="url(#mom-down)" />
      <line x1="0" x2={W} y1={mid} y2={mid} stroke="hsl(var(--muted-foreground))" strokeOpacity=".5" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

/** Postura e agressividade. `set` separa preparação e partida em andamento. */
export function TacticPicker({ tactic, aggression, onTactic, onAgg, wide }: { tactic: string; aggression: number; onTactic: (k: string) => void; onAgg: (v: number) => void; wide?: boolean }) {
  return (
    <div>
      <div role="group" aria-label="Postura tática" className={cn('grid gap-1', wide ? 'grid-cols-3 lg:grid-cols-6' : 'grid-cols-3')}>
        {TACTICS.map(([k, l, d]) => (
          <button key={k} type="button" title={d} aria-pressed={tactic === k} onClick={() => onTactic(k)}
            className={cn('rounded-lg px-2 py-2 text-sm font-semibold transition-colors', tactic === k ? 'on-team' : 'bg-raised text-muted-foreground hover:text-foreground')}>{l}</button>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-3">
        <span className="shrink-0 text-sm text-muted-foreground">Agressividade</span>
        <Slider aria-label="Agressividade" value={[aggression]} min={0} max={100} step={1} onValueChange={v => onAgg(v[0])} />
        <b className="num w-8 shrink-0 text-right text-base">{aggression}</b>
      </div>
    </div>
  )
}

export const openPlayer = (id: any) => E.openModal({ type: 'player', id, tab: 'geral' })

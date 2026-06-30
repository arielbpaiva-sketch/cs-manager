import { useState } from 'react'
import { E } from '@/store'
import { startingFive, roleFit, flag } from '@/engine'
import { PlayerAvatar } from './PlayerAvatar'
import { cn } from '@/lib/utils'

type Side = 'CT' | 'T'
type Pos = { x: number; y: number }
type Slot = { id: string; role: string; label: string; CT: Pos; T: Pos }

/* Slots por função (coords em % do tabuleiro), posições distintas p/ CT e TR. */
const SLOTS: Slot[] = [
  { id: 'awp', role: 'AWP', label: 'AWP', CT: { x: 50, y: 50 }, T: { x: 50, y: 44 } },
  { id: 'entry', role: 'Entry', label: 'Entry', CT: { x: 77, y: 26 }, T: { x: 73, y: 24 } },
  { id: 'support', role: 'Support', label: 'Support', CT: { x: 23, y: 70 }, T: { x: 35, y: 30 } },
  { id: 'lurker', role: 'Lurker', label: 'Lurker', CT: { x: 30, y: 38 }, T: { x: 20, y: 64 } },
  { id: 'igl', role: 'IGL', label: 'IGL', CT: { x: 52, y: 84 }, T: { x: 52, y: 80 } },
]

function autofill(team: any): Record<string, any> {
  const five = startingFive(team)
  const used = new Set<any>()
  const res: Record<string, any> = {}
  SLOTS.forEach(s => {
    const p = five.find((x: any) => !used.has(x.id) && x.roles[0] === s.role)
    if (p) { res[s.id] = p.id; used.add(p.id) }
  })
  SLOTS.forEach(s => {
    if (res[s.id]) return
    const rem = five.filter((x: any) => !used.has(x.id)).sort((a: any, b: any) => roleFit(b, s.role) - roleFit(a, s.role))
    if (rem.length) { res[s.id] = rem[0].id; used.add(rem[0].id) }
  })
  return res
}

/** Garante posições válidas para o lado (auto-preenche / limpa ids inválidos). */
function ensure(team: any, side: Side): Record<string, any> {
  if (!team.tactics) team.tactics = { style: 'default', aggression: 50, vetoByIGL: true, mapPool: {} }
  if (!team.tactics.positions) team.tactics.positions = {}
  const valid = new Set(startingFive(team).map((p: any) => p.id))
  const cur = team.tactics.positions[side]
  const ok = cur && SLOTS.every(s => cur[s.id] && valid.has(cur[s.id]))
  if (!ok) team.tactics.positions[side] = autofill(team)
  return team.tactics.positions[side]
}

export function TacticalBoard() {
  const u = E.userTeam()
  const [side, setSide] = useState<Side>('CT')
  const [, tick] = useState(0)
  const [dragId, setDragId] = useState<any>(null)
  const [selSlot, setSelSlot] = useState<string | null>(null)

  const pos = ensure(u, side)
  const five = startingFive(u)
  const byId = (id: any) => five.find((p: any) => p.id === id)

  function assign(slotId: string, playerId: any) {
    if (!playerId) return
    const cur = u.tactics.positions[side]
    const from = SLOTS.find(s => cur[s.id] === playerId)?.id
    const displaced = cur[slotId]
    cur[slotId] = playerId
    if (from && from !== slotId) cur[from] = displaced   // troca
    E.persist()
    tick(n => n + 1)
    setSelSlot(null)
    setDragId(null)
  }

  function onSlotClick(slotId: string) {
    if (selSlot === slotId) { setSelSlot(null); return }
    setSelSlot(slotId)
  }
  function onChipClick(playerId: any) {
    if (selSlot) assign(selSlot, playerId)
  }

  return (
    <div>
      <div className="mb-3 flex items-center gap-2">
        <div className="inline-flex overflow-hidden rounded-lg border border-border">
          {(['CT', 'T'] as Side[]).map(s => (
            <button
              key={s}
              onClick={() => { setSide(s); setSelSlot(null) }}
              className={cn('px-3 py-1.5 text-[13px] font-bold transition-colors',
                side === s ? (s === 'CT' ? 'bg-blu/20 text-blu' : 'bg-primary/20 text-primary') : 'text-muted-foreground hover:text-foreground')}
            >{s === 'CT' ? 'Defesa (CT)' : 'Ataque (TR)'}</button>
          ))}
        </div>
        <button className="ml-auto rounded-lg border border-border px-2.5 py-1.5 text-[12px] font-semibold text-muted-foreground hover:border-primary/50 hover:text-primary"
          onClick={() => { u.tactics.positions[side] = autofill(u); E.persist(); tick(n => n + 1) }}>
          ↺ Auto por função
        </button>
      </div>

      {/* Board */}
      <div className="relative w-full overflow-hidden rounded-xl border border-border" style={{ paddingBottom: '62%', background: '#0c1620' }}>
        <svg viewBox="0 0 400 248" className="absolute inset-0 h-full w-full">
          {/* lanes / sites abstratos */}
          <rect x="8" y="8" width="384" height="232" rx="10" fill="none" stroke="hsl(var(--border))" strokeWidth="1.5" />
          <line x1="200" y1="20" x2="200" y2="228" stroke="hsl(var(--border))" strokeWidth="1" strokeDasharray="4 5" />
          <rect x="280" y="24" width="96" height="74" rx="6" fill="hsl(var(--primary)/0.06)" stroke="hsl(var(--primary)/0.35)" strokeWidth="1.2" />
          <text x="328" y="62" fill="hsl(var(--primary)/0.8)" fontSize="15" fontWeight="700" textAnchor="middle">A</text>
          <rect x="24" y="150" width="96" height="74" rx="6" fill="hsl(var(--blu)/0.06)" stroke="hsl(var(--blu)/0.35)" strokeWidth="1.2" />
          <text x="72" y="190" fill="hsl(var(--blu)/0.8)" fontSize="15" fontWeight="700" textAnchor="middle">B</text>
          <text x="200" y="128" fill="hsl(var(--muted-foreground))" fontSize="9" textAnchor="middle" letterSpacing="2">MEIO</text>
        </svg>

        {SLOTS.map(s => {
          const p = byId(pos[s.id])
          const sel = selSlot === s.id
          const sideCol = side === 'CT' ? 'var(--blu)' : 'var(--primary)'
          return (
            <button
              key={s.id}
              onClick={() => onSlotClick(s.id)}
              onDragOver={e => { e.preventDefault() }}
              onDrop={() => dragId && assign(s.id, dragId)}
              className={cn('absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-0.5 rounded-lg px-1 py-1 transition',
                sel && 'ring-2 ring-primary')}
              style={{ left: `${s[side].x}%`, top: `${s[side].y}%` }}
              title={`${s.label}${p ? ' · ' + p.n : ''}`}
            >
              {p ? (
                <span className="rounded-full" style={{ boxShadow: `0 0 0 2px hsl(${sideCol})` }}>
                  <PlayerAvatar player={p} size={36} rounded="full" />
                </span>
              ) : (
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-full border text-[12px] font-extrabold"
                  style={{ background: `hsl(${sideCol}/0.18)`, borderColor: `hsl(${sideCol}/0.6)`, color: `hsl(${sideCol})` }}
                >—</span>
              )}
              <span className="rounded bg-black/55 px-1 text-[9px] font-bold uppercase tracking-wider text-white/85">{s.label}</span>
              {p && <span className="max-w-[68px] truncate text-[10px] font-semibold text-white/90">{p.n}</span>}
            </button>
          )
        })}
      </div>

      {/* Player chips */}
      <div className="mt-3 flex flex-wrap gap-2">
        {five.map((p: any) => {
          const slot = SLOTS.find(s => pos[s.id] === p.id)
          return (
            <button
              key={p.id}
              draggable
              onDragStart={() => setDragId(p.id)}
              onDragEnd={() => setDragId(null)}
              onClick={() => onChipClick(p.id)}
              className={cn('flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[12px] transition',
                selSlot ? 'border-primary/60 hover:bg-primary/10' : 'border-border',
                dragId === p.id && 'opacity-50')}
              title="Arraste para um slot, ou selecione um slot e clique aqui"
            >
              <span className="font-semibold">{flag(p.nat)} {p.n}</span>
              <span className="text-muted-foreground">{p.roles[0]}</span>
              {slot && <span className="rounded bg-secondary px-1 text-[9px] font-bold uppercase text-muted-foreground">{slot.label}</span>}
            </button>
          )
        })}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        {selSlot ? <>Slot <b className="text-primary">{SLOTS.find(s => s.id === selSlot)?.label}</b> selecionado — clique num jogador para encaixá-lo.</>
          : 'Arraste um jogador para uma posição, ou clique numa posição e depois no jogador. Trocas são automáticas.'}
      </p>
    </div>
  )
}

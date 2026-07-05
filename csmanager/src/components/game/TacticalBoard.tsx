import { useState } from 'react'
import { E } from '@/store'
import {
  positionMap, positionTeamMod, synergyDetail, startingFive, roleFit, scaleColor, POSITION_SLOTS, flag,
} from '@/engine'
import { PlayerAvatar } from './PlayerAvatar'
import { cn } from '@/lib/utils'
import { RotateCcw, Link2 } from 'lucide-react'

/* Matriz jogador × função: todo jogador tem PONTOS em todas as funções e pode
   desempenhar qualquer uma — melhor ou pior. Clique numa célula para escalar. */
const ORDER = ['igl', 'awp', 'entry', 'support', 'lurker']
const DESC: Record<string, string> = { igl: 'comando', awp: 'mira longa', entry: 'abertura', support: 'utility', lurker: 'flanco' }

export function TacticalBoard({ compact = false }: { compact?: boolean }) {
  const u = E.userTeam()
  const [, tick] = useState(0)

  const pos = positionMap(u)
  const five = startingFive(u)
  const fitMod = positionTeamMod(u)
  const syn = synergyDetail(u)
  const slotById = (id: string) => POSITION_SLOTS.find((s: any) => s.id === id) as any
  const slotOfPlayer = (pid: any) => POSITION_SLOTS.find((s: any) => pos[s.id] === pid)?.id

  function assign(p: any, slotId: string) {
    if (pos[slotId] === p.id) return
    const from = slotOfPlayer(p.id)
    const displaced = pos[slotId]
    pos[slotId] = p.id
    if (from) pos[from] = displaced             // quem estava na função vai pra antiga função do escalado
    E.persist(); tick(n => n + 1)
  }

  const fitTone = fitMod < -1 ? 'text-red2' : fitMod < 0 ? 'text-primary' : 'text-grn'
  const synTone = syn.total > 0 ? 'text-grn' : syn.total < 0 ? 'text-red2' : 'text-muted-foreground'

  return (
    <div>
      {/* Resumo + auto */}
      <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg border border-border bg-background/40 px-3 py-2 text-[12px]">
        <span><span className="text-muted-foreground">Encaixe</span> <b className={cn('font-mono-num', fitTone)}>{fitMod > 0 ? '+' : ''}{fitMod.toFixed(1)}</b></span>
        <span><span className="text-muted-foreground">Sinergias</span> <b className={cn('font-mono-num', synTone)}>{syn.total > 0 ? '+' : ''}{syn.total.toFixed(1)}</b></span>
        {!compact && <span className="text-muted-foreground">· matchup vs cada rival na preparação da partida</span>}
        <button
          className="ml-auto flex items-center gap-1 rounded-lg border border-border px-2 py-1 font-semibold text-muted-foreground transition hover:border-primary/50 hover:text-primary"
          onClick={() => { u.tactics.positions = null; positionMap(u); E.persist(); tick(n => n + 1) }}
        ><RotateCcw className="h-3.5 w-3.5" /> Auto</button>
      </div>

      {/* Matriz de pontos por função */}
      <div className="overflow-x-auto rounded-xl border border-border bg-background/30">
        <table className="w-full border-collapse text-[13px]">
          <thead>
            <tr className="border-b border-border text-[10px] uppercase tracking-wider text-muted-foreground">
              <th className="px-3 py-2 text-left">Jogador</th>
              {ORDER.map(id => (
                <th key={id} className="px-2 py-2 text-center">
                  <div className="font-bold text-gold">{slotById(id).label}</div>
                  <div className="font-normal normal-case text-muted-foreground/70">{DESC[id]}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {five.map((p: any) => (
              <tr key={p.id} className="border-b border-border/60 last:border-0">
                <td className="px-3 py-1.5">
                  <span className="flex items-center gap-2">
                    <PlayerAvatar player={p} size={28} rounded="full" />
                    <span className="truncate font-semibold">{flag(p.nat)} {p.n}</span>
                  </span>
                </td>
                {ORDER.map(id => {
                  const v = Math.round(roleFit(p, slotById(id).role))
                  const assigned = pos[id] === p.id
                  return (
                    <td key={id} className="px-1 py-1 text-center">
                      <button
                        onClick={() => assign(p, id)}
                        title={assigned ? `${p.n} está escalado como ${slotById(id).label}` : `Escalar ${p.n} como ${slotById(id).label} (${v} pts)`}
                        className={cn(
                          'w-full min-w-[44px] rounded-md border px-1.5 py-1.5 font-mono-num font-bold transition',
                          assigned
                            ? 'border-primary bg-primary/15 ring-1 ring-primary'
                            : 'border-transparent hover:border-primary/40 hover:bg-primary/5',
                        )}
                        style={{ color: scaleColor(v) }}
                      >{v}</button>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-1.5 text-xs text-muted-foreground">Clique numa célula para escalar o jogador naquela função (troca automática com quem estava). Célula marcada = função atual.</p>

      {/* Sinergias do lineup */}
      <div className="mt-3 overflow-hidden rounded-lg border border-border bg-background/40">
        <div className="flex items-center gap-1.5 border-b border-border px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          <Link2 className="h-3.5 w-3.5 text-gold" /> Sinergias do lineup
          <b className={cn('ml-auto font-mono-num text-[13px]', synTone)}>{syn.total > 0 ? '+' : ''}{syn.total.toFixed(1)}</b>
        </div>
        {syn.rows.map((r: any) => (
          <div key={r.label} className="flex flex-wrap items-center gap-x-2 gap-y-0.5 border-b border-border/60 px-3 py-1.5 text-[12px] last:border-0">
            <b>{r.label}</b>
            <span className="text-muted-foreground">{r.A.n} + {r.B.n}</span>
            <span className="rounded px-1.5 py-px font-mono-num text-[10px] font-bold" style={{ background: scaleColor(r.chem) + '22', color: scaleColor(r.chem) }} title="química da dupla">{r.chem}</span>
            <span className="hidden text-muted-foreground/70 sm:inline">· {r.desc}</span>
            <b className={cn('ml-auto font-mono-num', r.value > 0 ? 'text-grn' : r.value < 0 ? 'text-red2' : 'text-muted-foreground')}>{r.value > 0 ? '+' : ''}{r.value.toFixed(1)}</b>
          </div>
        ))}
      </div>
    </div>
  )
}

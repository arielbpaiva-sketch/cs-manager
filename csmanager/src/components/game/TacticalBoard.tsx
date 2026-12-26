import { useState } from 'react'
import { E } from '@/store'
import { positionMap, positionTeamMod, synergyDetail, startingFive, roleFit, POSITION_SLOTS, flag } from '@/engine'
import { PlayerAvatar } from './PlayerAvatar'
import { cn } from '@/lib/utils'
import { signed } from '@/lib/text'
import { rateText } from '@/theme'
import { Button } from '@/components/ui/button'
import { RotateCcw } from 'lucide-react'

/* Matriz jogador × função: todo jogador tem PONTOS em todas as funções e pode
   desempenhar qualquer uma, melhor ou pior. Clique numa célula para escalar. */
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

  const fitTone = fitMod < -1 ? 'text-red2' : fitMod < 0 ? 'text-gold' : 'text-grn'
  const tone = (v: number) => v > 0 ? 'text-grn' : v < 0 ? 'text-red2' : 'text-muted-foreground'

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
        <span className="text-muted-foreground">Encaixe <b className={cn('num text-base', fitTone)}>{signed(fitMod, 1)}</b></span>
        <span className="text-muted-foreground">Sinergias <b className={cn('num text-base', tone(syn.total))}>{signed(syn.total, 1)}</b></span>
        {!compact && <span className="text-muted-foreground">Matchup vs cada rival na preparação da partida.</span>}
        <Button size="sm" variant="ghost" className="ml-auto" onClick={() => { u.tactics.positions = null; positionMap(u); E.persist(); tick(n => n + 1) }}><RotateCcw />Auto</Button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] table-fixed border-separate border-spacing-0.5 text-sm">
          <thead>
            <tr>
              <th className="w-[30%] pb-1 text-left text-xs font-semibold text-muted-foreground">Jogador</th>
              {ORDER.map(id => (
                <th key={id} className="pb-1 text-center"><span className="block font-bold">{slotById(id).label}</span><span className="block text-xs font-normal text-muted-foreground">{DESC[id]}</span></th>
              ))}
            </tr>
          </thead>
          <tbody>
            {five.map((p: any) => (
              <tr key={p.id}>
                <td className="pr-2"><span className="flex items-center gap-2"><PlayerAvatar player={p} size={36} /><span className="truncate font-semibold">{flag(p.nat)} {p.n}</span></span></td>
                {ORDER.map(id => {
                  const v = Math.round(roleFit(p, slotById(id).role))
                  const assigned = pos[id] === p.id
                  const lbl = assigned ? `${p.n} está escalado como ${slotById(id).label} (${v} pts)` : `Escalar ${p.n} como ${slotById(id).label} (${v} pts)`
                  return (
                    <td key={id} className="p-0">
                      <button type="button" onClick={() => assign(p, id)} title={lbl} aria-label={lbl} aria-pressed={assigned}
                        className={cn('num h-10 w-full rounded-sm text-base font-bold transition-colors', assigned ? 'on-team' : cn('bg-raised/60 hover:bg-foreground/15', rateText(v)))}>{v}</button>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">Clique numa célula para escalar o jogador naquela função (troca automática com quem estava). Célula preenchida = função atual.</p>

      <h3 className="mb-1 mt-5 text-sm font-bold">Sinergias do lineup</h3>
      {syn.rows.length ? syn.rows.map((r: any) => (
        <div key={r.label} className="flex flex-wrap items-center gap-x-3 gap-y-0.5 border-t py-1.5 text-sm">
          <b>{r.label}</b>
          <span className="text-muted-foreground">{r.A.n} + {r.B.n}</span>
          <span className="text-muted-foreground" title="química da dupla">química <b className={cn('num', rateText(r.chem))}>{r.chem}</b></span>
          <span className="hidden text-muted-foreground xl:inline">{r.desc}</span>
          <b className={cn('num ml-auto', tone(r.value))}>{signed(r.value, 1)}</b>
        </div>
      )) : <p className="border-t py-2 text-sm text-muted-foreground">Complete o quinteto titular para ver as sinergias.</p>}
    </div>
  )
}

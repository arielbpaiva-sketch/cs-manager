import { E } from '@/store'
import { fmtMoney, flag, MONTHS, stripTime, findNextStop, eventKey } from '@/engine'
import { Panel } from '@/components/game/Panel'
import { PageHeader } from '@/components/game/primitives'
import { CalendarDays, Ticket } from "lucide-react"
import { cn } from '@/lib/utils'

export default function Calendario() {
  const u = E.userTeam()
  const G = E.getState()
  const next = findNextStop()
  const upcoming = G.calendar
    .filter((t: any) => t.date >= stripTime(new Date(G.year, 0, 1)))
    .sort((a: any, b: any) => a.date - b.date)

  return (
    <>
      <PageHeader icon={<CalendarDays className="h-5 w-5" />} title={`Calendário ${G.year}`} subtitle="Convites abrem ~60 dias antes · minors dão palco a orgs pequenas e podem valer vaga direta · viagens longas geram fadiga" />

      <div className="space-y-2">
        {upcoming.map((t: any, i: number) => {
          const inv = t.invites ? t.invites.find((x: any) => x.teamId === u.id) : null
          const confirmed = t.field ? t.field.includes(u.id) : inv && inv.status === 'confirmed'
          const invited = inv && inv.status !== 'declined'
          const done = G.nextTournamentDone.has(eventKey(t))
          const ek = eventKey(t)
          const hist = done ? (u.history.find((h: any) => h.key === ek) || u.history.find((h: any) => h.t === t.name && h.year === t.date.getFullYear())) : null
          const played = hist && !hist.dnp
          const posCls = !hist ? '' : hist.champion ? 'text-gold' : hist.finalPos === 2 ? 'text-[#c0c0c0]' : hist.finalPos <= 4 ? 'text-primary' : hist.dnp ? 'text-red2' : 'text-muted-foreground'
          const isNext = next && next.name === t.name && next.date.getTime() === t.date.getTime()
          const tierLabel = t.tier === 1 ? 'S-TIER' : t.tier === 2 ? 'A-TIER' : 'MINOR'
          const tierCls = t.tier === 1 ? 'bg-[#ffd700]/15 text-[#ffd700]' : t.tier === 2 ? 'bg-[#c0c0c0]/15 text-[#c0c0c0]' : 'bg-[#cd7f32]/15 text-[#cd7f32]'
          return (
            <div
              key={i}
              className={cn(
                'flex items-center gap-3 rounded-xl border bg-card/70 p-3 shadow-sm transition-colors animate-in-fade',
                isNext ? 'border-primary/60 ring-1 ring-inset ring-primary/30' : 'border-border',
                done && 'opacity-55',
              )}
            >
              <div className="flex w-12 shrink-0 flex-col items-center rounded-lg border border-border bg-background/50 py-1.5">
                <span className="font-mono-num text-lg font-extrabold leading-none">{t.date.getDate()}</span>
                <span className="text-[10px] uppercase text-muted-foreground">{MONTHS[t.date.getMonth()]}</span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <b className="text-sm">{t.name}</b>
                  {t.major && <span className="rounded bg-primary/20 px-1.5 py-px text-[10px] font-bold text-primary">MAJOR</span>}
                  <span className={cn('rounded px-1.5 py-px text-[10px] font-bold', tierCls)}>{tierLabel}</span>
                  <span className="rounded bg-secondary px-1.5 py-px text-[10px] font-bold text-muted-foreground">{t.format === 'swiss8' ? 'Suíço 8' : 'Suíço 16'}</span>
                  {t.rewardSlot && <span className="rounded bg-blu/20 px-1.5 py-px text-[10px] font-bold text-blu"><Ticket className="mr-0.5 inline h-3 w-3" /> vaga p/ {t.rewardSlot.targetEventName}</span>}
                  {isNext && <span className="rounded bg-primary px-1.5 py-px text-[10px] font-bold text-primary-foreground">PRÓXIMO</span>}
                </div>
                <div className="mt-0.5 text-xs text-muted-foreground">{flag(t.country)} {t.city} · prêmio {fmtMoney(t.prize)}</div>
                {played && hist.opp && (
                  <div className={cn('mt-1 text-xs', hist.champion ? 'text-gold' : 'text-red2')}>
                    {hist.champion
                      ? <>🏆 Campeão — venceu {flag(hist.oppCountry)} <b>{hist.opp}</b> por <b className="font-mono-num">{hist.us}-{hist.them}</b> na final</>
                      : <>Eliminado por {flag(hist.oppCountry)} <b>{hist.opp}</b> ({hist.round}) — <b className="font-mono-num">{hist.us}-{hist.them}</b></>}
                  </div>
                )}
                {played && !hist.opp && <div className="mt-1 text-xs text-muted-foreground">Campanha encerrada em {hist.placement}</div>}
                {hist && hist.dnp && <div className="mt-1 text-xs text-red2">Não joguei — elenco incompleto</div>}
              </div>
              <div className="shrink-0 text-right text-xs">
                {done
                  ? hist
                    ? <span
                        className={cn('rounded-full px-2 py-1 font-semibold', hist.dnp ? 'bg-[hsl(var(--red))]/15' : !hist.champion && 'bg-secondary', posCls)}
                        style={hist.champion ? { background: 'hsl(var(--gold) / 0.15)' } : undefined}
                      >{hist.champion ? '🏆 Campeão' : hist.dnp ? 'Não joguei' : (hist.posLabel || hist.placement)}</span>
                    : <span className="rounded-full bg-secondary px-2 py-1 text-muted-foreground">Não participei</span>
                  : confirmed ? <span className="rounded-full bg-[hsl(var(--grn))]/15 px-2 py-1 font-semibold text-grn">Confirmado ✓</span>
                    : invited ? <span className="rounded-full bg-primary/15 px-2 py-1 font-semibold text-primary">Convidado</span>
                      : t.invites ? <span className="rounded-full bg-secondary px-2 py-1 text-muted-foreground">Fora</span>
                        : <span className="rounded-full bg-secondary px-2 py-1 text-muted-foreground">Convites em breve</span>}
              </div>
            </div>
          )
        })}
        {upcoming.length === 0 && <Panel><p className="text-sm text-muted-foreground">Sem eventos no calendário.</p></Panel>}
      </div>
    </>
  )
}

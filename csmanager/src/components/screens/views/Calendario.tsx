import { E } from '@/store'
import { fmtMoney, flag, MONTHS, stripTime, qualifies, findNextStop } from '@/engine'
import { Panel } from '@/components/game/Panel'
import { PageHeader } from '@/components/game/primitives'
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
      <PageHeader icon="📅" title={`Calendário ${G.year}`} subtitle="Vagas diretas dependem do Valve Ranking · viagens longas geram fadiga" />

      <div className="space-y-2">
        {upcoming.map((t: any, i: number) => {
          const q = qualifies(u, t)
          const done = G.nextTournamentDone.has(t.name + t.date.getFullYear())
          const isNext = next && next.name === t.name && next.date.getTime() === t.date.getTime()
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
                  <span className={cn('rounded px-1.5 py-px text-[10px] font-bold', t.tier === 1 ? 'bg-[#ffd700]/15 text-[#ffd700]' : 'bg-[#c0c0c0]/15 text-[#c0c0c0]')}>{t.tier === 1 ? 'S-TIER' : 'A-TIER'}</span>
                  {isNext && <span className="rounded bg-primary px-1.5 py-px text-[10px] font-bold text-primary-foreground">PRÓXIMO</span>}
                </div>
                <div className="mt-0.5 text-xs text-muted-foreground">{flag(t.country)} {t.city} · prêmio {fmtMoney(t.prize)}</div>
              </div>
              <div className="shrink-0 text-right text-xs">
                {done ? <span className="text-muted-foreground">encerrado</span>
                  : q ? <span className="rounded-full bg-[hsl(var(--grn))]/15 px-2 py-1 font-semibold text-grn">Vaga direta ✓</span>
                    : <span className="rounded-full bg-secondary px-2 py-1 text-muted-foreground">Top {t.minRank}</span>}
              </div>
            </div>
          )
        })}
        {upcoming.length === 0 && <Panel><p className="text-sm text-muted-foreground">Sem eventos no calendário.</p></Panel>}
      </div>
    </>
  )
}

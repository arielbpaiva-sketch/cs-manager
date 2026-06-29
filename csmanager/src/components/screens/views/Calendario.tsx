import { E } from '@/store'
import { fmtMoney, flag, MONTHS, stripTime, qualifies } from '@/engine'
import { Panel } from '@/components/game/Panel'
import { SectionTitle } from '@/components/game/primitives'
import { cn } from '@/lib/utils'

export default function Calendario() {
  const u = E.userTeam()
  const G = E.getState()
  const upcoming = G.calendar
    .filter((t: any) => t.date >= stripTime(new Date(G.year, 0, 1)))
    .sort((a: any, b: any) => a.date - b.date)

  return (
    <Panel>
      <SectionTitle icon="📅">Calendário {G.year}</SectionTitle>
      <p className="mb-3 text-xs text-muted-foreground">
        O tempo corre até o próximo evento que exige sua presença. Vagas diretas dependem do Valve Ranking. Viagens longas geram fadiga.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-[13px]">
          <thead>
            <tr className="text-[11px] uppercase tracking-wide text-muted-foreground">
              <th className="px-2 py-2 text-left">Data</th><th className="px-2 py-2 text-left">Campeonato</th>
              <th className="hidden px-2 py-2 text-left sm:table-cell">Local</th><th className="px-2 py-2 text-left">Tier</th>
              <th className="hidden px-2 py-2 text-left sm:table-cell">Prêmio</th><th className="px-2 py-2 text-left">Vaga</th>
            </tr>
          </thead>
          <tbody>
            {upcoming.map((t: any, i: number) => {
              const q = qualifies(u, t)
              const done = G.nextTournamentDone.has(t.name + t.date.getFullYear())
              return (
                <tr key={i} className="border-b border-border">
                  <td className="whitespace-nowrap px-2 py-2 font-mono-num">{t.date.getDate()} {MONTHS[t.date.getMonth()]}</td>
                  <td className="px-2 py-2 font-semibold">{t.name}{t.major && <span className="ml-1 rounded bg-primary/20 px-1.5 py-px text-[10px] font-bold text-primary">MAJOR</span>}</td>
                  <td className="hidden px-2 py-2 sm:table-cell">{flag(t.country)} {t.city}</td>
                  <td className={cn('px-2 py-2 font-semibold', t.tier === 1 ? 'text-[#ffd700]' : 'text-[#c0c0c0]')}>{t.tier === 1 ? 'S-Tier' : 'A-Tier'}</td>
                  <td className="hidden px-2 py-2 font-mono-num sm:table-cell">{fmtMoney(t.prize)}</td>
                  <td className="px-2 py-2">{done ? <span className="text-muted-foreground">encerrado</span> : q ? <span className="text-grn">Direta ✓</span> : <span className="text-muted-foreground">Top {t.minRank}</span>}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </Panel>
  )
}

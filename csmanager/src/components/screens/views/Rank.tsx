import { E } from '@/store'
import { flag, teamStrength } from '@/engine'
import { Panel } from '@/components/game/Panel'
import { SectionTitle } from '@/components/game/primitives'
import { cn } from '@/lib/utils'

export default function Rank() {
  E.recalcRanking()
  const G = E.getState()
  return (
    <Panel>
      <SectionTitle icon="🏆">Valve Ranking</SectionTitle>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-[13px]">
          <thead>
            <tr className="text-[11px] uppercase tracking-wide text-muted-foreground">
              <th className="px-2 py-2 text-left">#</th><th className="px-2 py-2 text-left">Time</th>
              <th className="px-2 py-2 text-left">País</th><th className="px-2 py-2 text-left">Pontos</th><th className="px-2 py-2 text-left">Força</th>
            </tr>
          </thead>
          <tbody>
            {G.world.map((t: any) => (
              <tr key={t.id} className={cn('border-b border-border', t.isUser && 'bg-primary/10')}>
                <td className="px-2 py-2 font-mono-num font-bold">{t.rank}</td>
                <td className="px-2 py-2 font-semibold">{t.isUser && '⭐ '}{t.name}</td>
                <td className="px-2 py-2">{flag(t.country)}</td>
                <td className="px-2 py-2 font-mono-num">{t.points}</td>
                <td className="px-2 py-2 font-mono-num">{Math.round(teamStrength(t))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  )
}

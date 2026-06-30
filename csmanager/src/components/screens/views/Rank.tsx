import { E } from '@/store'
import { flag, teamStrength } from '@/engine'
import { Panel } from '@/components/game/Panel'
import { PageHeader, StatBar } from '@/components/game/primitives'
import { cn } from '@/lib/utils'

const MEDAL = ['🥇', '🥈', '🥉']

export default function Rank() {
  E.recalcRanking()
  const G = E.getState()
  const u = E.userTeam()

  return (
    <>
      <PageHeader icon="🏆" title="Valve Ranking" subtitle={`${G.world.length} organizações · você está em #${u.rank}`} />
      <Panel className="!p-0 overflow-hidden">
        <div className="grid grid-cols-[44px_1fr_auto_auto] items-center gap-2 border-b border-border bg-background/40 px-3 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground sm:grid-cols-[52px_1fr_140px_90px_70px]">
          <div>#</div><div>Time</div><div className="hidden sm:block">Força</div><div className="text-right">Pontos</div><div className="text-right">País</div>
        </div>
        {G.world.map((t: any, i: number) => {
          const str = Math.round(teamStrength(t))
          return (
            <div
              key={t.id}
              className={cn(
                'grid grid-cols-[44px_1fr_auto_auto] items-center gap-2 border-b border-border px-3 py-2 text-[13px] transition-colors sm:grid-cols-[52px_1fr_140px_90px_70px]',
                t.isUser ? 'bg-primary/10 ring-1 ring-inset ring-primary/30' : 'hover:bg-secondary/40',
              )}
            >
              <div className="flex items-center gap-1.5 font-mono-num font-bold">
                {i < 3 ? <span className="text-base">{MEDAL[i]}</span> : <span className="text-muted-foreground">{t.rank}</span>}
                {t.rankDelta ? (
                  <span className={cn('text-[10px] font-bold', t.rankDelta > 0 ? 'text-grn' : 'text-red2')}>
                    {t.rankDelta > 0 ? '▲' : '▼'}{Math.abs(t.rankDelta)}
                  </span>
                ) : null}
              </div>
              <div className="flex items-center gap-2 truncate font-semibold">
                {t.isUser && <span className="rounded bg-primary/20 px-1.5 py-px text-[10px] font-bold text-primary">VOCÊ</span>}
                <span className="truncate">{flag(t.country)} {t.name}</span>
              </div>
              <div className="hidden items-center gap-2 sm:flex">
                <div className="w-20"><StatBar value={str} /></div>
                <span className="font-mono-num text-xs text-muted-foreground">{str}</span>
              </div>
              <div className="text-right font-mono-num font-semibold text-primary">{t.points}</div>
              <div className="text-right text-base">{flag(t.country)}</div>
            </div>
          )
        })}
      </Panel>
    </>
  )
}

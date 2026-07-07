import { E } from '@/store'
import { flag, teamStrength } from '@/engine'
import { Panel } from '@/components/game/Panel'
import { PageHeader, StatBar, OrgLogo } from '@/components/game/primitives'
import { useSort } from '@/hooks/use-sort'
import { Trophy, Medal } from 'lucide-react'
import { cn } from '@/lib/utils'

const MEDAL_COLOR = ['hsl(var(--gold))', '#c2cad6', '#cd7f47']
const GRID = 'grid-cols-[44px_1fr_auto_auto] sm:grid-cols-[52px_1fr_140px_90px_70px]'

export default function Rank() {
  E.recalcRanking()
  const G = E.getState()
  const u = E.userTeam()

  const { sorted, toggle, arrow } = useSort(G.world as any[], {
    rank: (t: any) => t.rank,
    name: (t: any) => t.name.toLowerCase(),
    str: (t: any) => teamStrength(t),
    points: (t: any) => t.points,
    country: (t: any) => t.country,
  }, { key: 'rank', dir: 'asc' })

  const HCell = ({ k, children, cls }: { k: string; children: any; cls?: string }) => (
    <div onClick={() => toggle(k)} className={cn('cursor-pointer select-none hover:text-foreground', cls)}>{children}{arrow(k)}</div>
  )

  return (
    <>
      <PageHeader icon={<Trophy className="h-5 w-5" />} title="Valve Ranking" subtitle={`${G.world.length} organizações · você está em #${u.rank}`}
        help="O ranking mundial de todas as organizações. Sua posição sobe/desce conforme os resultados nos campeonatos e influencia convites e reputação. Aqui você acompanha onde está e a força relativa dos rivais." />
      <Panel className="!p-0 overflow-hidden">
        <div className="max-h-[calc(100vh-200px)] overflow-auto">
          <div className={cn('sticky top-0 z-10 grid items-center gap-2 border-b border-border bg-card px-3 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground', GRID)}>
            <HCell k="rank">#</HCell>
            <HCell k="name">Organização</HCell>
            <HCell k="str" cls="hidden sm:block">Força</HCell>
            <HCell k="points" cls="text-right">Pontos</HCell>
            <HCell k="country" cls="text-right">País</HCell>
          </div>
          {sorted.map((t: any) => {
            const str = Math.round(teamStrength(t))
            const pos = t.rank
            return (
              <div
                key={t.id}
                className={cn(
                  'grid items-center gap-2 border-b border-border px-3 py-2 text-[13px] transition-colors', GRID,
                  t.isUser ? 'bg-primary/10 ring-1 ring-inset ring-primary/30' : 'hover:bg-secondary/40',
                )}
              >
                <div className="flex items-center gap-1.5 font-mono-num font-bold">
                  {pos <= 3 ? <Medal className="h-[18px] w-[18px]" style={{ color: MEDAL_COLOR[pos - 1] }} /> : <span className="text-muted-foreground">{pos}</span>}
                  {t.rankDelta ? (
                    <span className={cn('text-[10px] font-bold', t.rankDelta > 0 ? 'text-grn' : 'text-red2')}>
                      {t.rankDelta > 0 ? '▲' : '▼'}{Math.abs(t.rankDelta)}
                    </span>
                  ) : null}
                </div>
                <div className="flex items-center gap-2 truncate font-semibold">
                  {t.isUser && <span className="rounded bg-primary/20 px-1.5 py-px text-[10px] font-bold text-primary">VOCÊ</span>}
                  <OrgLogo name={t.name} size={20} />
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
        </div>
      </Panel>
      <p className="px-1 text-xs text-muted-foreground">Clique no cabeçalho para ordenar.</p>
    </>
  )
}

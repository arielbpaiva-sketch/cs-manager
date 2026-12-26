import { E } from '@/store'
import { flag, teamStrength, teamPrimaryHSL } from '@/engine'
import { Panel } from '@/components/game/Panel'
import { PageHeader, StatBar, TeamPlate, SortHead, Trend } from '@/components/game/primitives'
import { useSort } from '@/hooks/use-sort'
import { fieldColor } from '@/theme'
import { cn } from '@/lib/utils'

function Move({ t }: { t: any }) {
  if (!t.rankDelta) return null
  return <span className="num inline-flex items-center text-xs font-bold"><Trend dir={t.rankDelta > 0 ? 'up' : 'down'} className={t.isUser ? 'text-current' : ''} />{Math.abs(t.rankDelta)}</span>
}

export default function Rank() {
  E.recalcRanking()
  const G = E.getState()
  const u = E.userTeam()
  const { sorted, sort, toggle } = useSort(G.world as any[], {
    rank: (t: any) => t.rank,
    name: (t: any) => t.name.toLowerCase(),
    str: (t: any) => teamStrength(t),
    points: (t: any) => t.points,
    country: (t: any) => t.country,
  }, { key: 'rank', dir: 'asc' })
  const head = (key: string, label: string) => <SortHead active={sort?.key === key} dir={sort?.dir || 'asc'} onClick={() => toggle(key)}>{label}</SortHead>
  const top = [...G.world].sort((a: any, b: any) => a.rank - b.rank).slice(0, 3)

  return (
    <>
      <PageHeader title="Valve Ranking" subtitle={<>{G.world.length} organizações. Você está em <b className="num text-foreground">{u.rank}º</b>.</>}
        help="O ranking mundial de todas as organizações. Sua posição sobe/desce conforme os resultados nos campeonatos e influencia convites e reputação. Aqui você acompanha onde está e a força relativa dos rivais." />

      {/* Pódio: cada um na sua cor */}
      <div className="mb-4 grid gap-px overflow-hidden rounded-lg sm:grid-cols-[1.35fr_1fr_1fr]">
        {top.map((t: any, i: number) => (
          <div key={t.id} className="on-team flex items-center gap-4 px-5 py-5" style={{ '--team': fieldColor(teamPrimaryHSL(t.name)) } as React.CSSProperties}>
            <b className={cn('num wide font-black', i === 0 ? 'text-6xl' : 'text-4xl')}>{t.rank}</b>
            <TeamPlate name={t.name} size={i === 0 ? 80 : 56} />
            <div className="min-w-0"><div className={cn('wide truncate font-black', i === 0 ? 'text-2xl' : 'text-lg')}>{t.name}</div><div className="num text-sm font-semibold">{t.points} pontos <Move t={{ ...t, isUser: true }} /></div></div>
          </div>
        ))}
      </div>

      <Panel flush className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead><tr className="h-10 text-left text-xs text-muted-foreground [&>th]:px-2"><th className="w-[84px] !pl-5">{head('rank', 'Posição')}</th><th>{head('name', 'Organização')}</th><th className="hidden sm:table-cell">{head('country', 'País')}</th><th className="hidden w-[220px] sm:table-cell">{head('str', 'Força')}</th><th className="w-[110px] !pr-5 text-right">{head('points', 'Pontos')}</th></tr></thead>
          <tbody>
            {sorted.map((t: any) => {
              const str = Math.round(teamStrength(t))
              return (
                <tr key={t.id} aria-current={t.isUser || undefined} className={cn('border-t [&>td]:px-2', t.isUser ? 'on-team font-bold [&>td]:py-3' : 'transition-colors hover:bg-raised [&>td]:py-1.5')}>
                  <td className="!pl-5"><span className="flex items-center gap-2"><b className="num wide w-7 text-right text-lg font-extrabold">{t.rank}</b><Move t={t} /></span></td>
                  <td><span className="flex items-center gap-3 text-base font-semibold"><TeamPlate name={t.name} size={32} />{t.name}{t.isUser && <span className="text-sm font-medium">seu time</span>}</span></td>
                  <td className="hidden text-lg sm:table-cell">{flag(t.country)}</td>
                  <td className="hidden sm:table-cell"><span className="flex items-center gap-3">{t.isUser ? <span className="block h-1.5 w-full overflow-hidden rounded-sm bg-ink/20"><span className="block h-full bg-ink" style={{ width: `${str}%` }} /></span> : <StatBar value={str} />}<b className="num w-7">{str}</b></span></td>
                  <td className="num !pr-5 text-right text-base font-bold">{t.points}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </Panel>
    </>
  )
}

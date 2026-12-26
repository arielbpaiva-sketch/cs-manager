import { E } from '@/store'
import { flag, computeChemistry } from '@/engine'
import { Panel } from '@/components/game/Panel'
import { PageHeader, Empty } from '@/components/game/primitives'
import { PlayerPhoto } from '@/components/game/PlayerAvatar'
import { rateBg, rateText, tier } from '@/theme'
import { cn } from '@/lib/utils'

/* posições do quinteto na roda, em % da caixa (o primeiro no topo) */
const SPOT = [[50, 17], [85, 42], [72, 82], [28, 82], [15, 42]]

export default function Quimica() {
  const u = E.userTeam()
  computeChemistry(u)
  const players = u.roster.filter((p: any) => !p.benched).slice(0, 5)
  const pairs = Object.entries(u.chemPairs) as [string, number][]
  const best = pairs.slice().sort((a, b) => b[1] - a[1])[0]
  const worst = pairs.slice().sort((a, b) => a[1] - b[1])[0]

  // tempo médio de entrosamento do quinteto (dias -> meses), a partir do estado vivo
  const st = (u.chemState || {}) as Record<string, { td: number; mood: number }>
  const tds = Object.values(st).map((s) => s.td)
  const avgMonths = tds.length ? Math.round((tds.reduce((a, b) => a + b, 0) / tds.length) / 30) : 0
  const tenureLabel = avgMonths >= 12 ? `${(avgMonths / 12).toFixed(1)} anos` : `${avgMonths} meses`

  const cell = (a: any, b: any) => u.chemPairs[a.n + '|' + b.n] ?? u.chemPairs[b.n + '|' + a.n] ?? 50
  const byName = (n: string) => players.find((p: any) => p.n === n) || { n }

  return (
    <>
      <PageHeader title="Química da org" subtitle="Duplas reais, idioma, nacionalidade, função e ego. Cresce com o tempo de casa."
        help="O entrosamento do seu elenco. Pares de jogadores que combinam (idioma, nacionalidade, funções, histórico juntos) elevam a química, que soma na força do time e cresce com o tempo de casa. Aqui você vê quem casa bem e quem atrita." />

      {players.length < 2 ? <Panel><Empty>A química aparece com pelo menos dois titulares no elenco.</Empty></Panel> : (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          <Panel>
            <div className="relative mx-auto aspect-[1.16] w-full max-w-[600px]">
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
                {players.flatMap((a: any, i: number) => players.slice(i + 1).map((b: any, k: number) => {
                  const j = i + 1 + k, v = cell(a, b)
                  return <line key={a.id + '-' + b.id} x1={SPOT[i][0]} y1={SPOT[i][1]} x2={SPOT[j][0]} y2={SPOT[j][1]} vectorEffect="non-scaling-stroke" stroke="currentColor" strokeWidth={[0, 2, 3, 6, 10][tier(v)]} className={rateText(v)} strokeOpacity={tier(v) > 2 ? 1 : 0.7} />
                }))}
              </svg>
              {players.map((p: any, i: number) => (
                <button key={p.id} type="button" onClick={() => E.openModal({ type: 'player', id: p.id, tab: 'geral' })} className="absolute w-[19%] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-lg text-center shadow-lift" style={{ left: `${SPOT[i][0]}%`, top: `${SPOT[i][1]}%` }}>
                  <PlayerPhoto player={p} ratio={1} face={0.6} className="w-full" />
                  <span className="on-team block truncate px-1 py-1 text-sm font-bold">{p.n}</span>
                </button>
              ))}
              <div className="absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 rounded-lg bg-card px-3 py-1.5 text-center">
                <div className={cn('num wide text-5xl font-black', rateText(u.chemistry))}>{u.chemistry}</div>
                <div className="text-sm text-muted-foreground">química geral</div>
              </div>
            </div>
            <p className="mt-3 text-center text-sm text-muted-foreground">Linha mais grossa, dupla mais afinada. Entrosamento médio: <b className="text-foreground">{tenureLabel}</b>.</p>
          </Panel>

          <div className="space-y-4">
            <Panel className="overflow-x-auto">
              <table className="w-full table-fixed border-separate border-spacing-0.5 text-sm">
                <thead><tr><td className="w-[84px]" />{players.map((p: any) => <th key={p.id} scope="col" className="truncate pb-1 text-center text-xs font-semibold">{p.n}</th>)}</tr></thead>
                <tbody>
                  {players.map((a: any) => (
                    <tr key={a.id}>
                      <th scope="row" className="truncate pr-2 text-left text-sm font-semibold">{flag(a.nat)} {a.n}</th>
                      {players.map((b: any) => {
                        if (a === b) return <td key={b.id} className="rounded-sm bg-raised" />
                        const v = cell(a, b)
                        return <td key={b.id} className={cn('num wide h-11 rounded-sm text-center text-lg font-extrabold text-status-ink', rateBg(v))}>{v}</td>
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </Panel>
            {best && <Pair title="Melhor dupla" names={best[0].split('|')} v={best[1]} find={byName} />}
            {worst && <Pair title="Dupla a melhorar" names={worst[0].split('|')} v={worst[1]} find={byName} />}
          </div>
        </div>
      )}
    </>
  )
}

function Pair({ title, names, v, find }: { title: string; names: string[]; v: number; find: (n: string) => any }) {
  return (
    <Panel flush className="flex items-center gap-4 overflow-hidden pr-5">
      <span className="flex">{names.map(n => <PlayerPhoto key={n} player={find(n)} size={76} face={0.6} />)}</span>
      <div className="min-w-0 flex-1"><div className="truncate text-lg font-bold">{names.join(' e ')}</div><div className="text-sm text-muted-foreground">{title}</div></div>
      <b className={cn('num wide text-3xl font-black', rateText(v))}>{v}</b>
    </Panel>
  )
}

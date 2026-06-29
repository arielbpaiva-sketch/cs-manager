import { E } from '@/store'
import { flag, computeChemistry, scaleColor } from '@/engine'
import { Panel } from '@/components/game/Panel'
import { SectionTitle } from '@/components/game/primitives'

export default function Quimica() {
  const u = E.userTeam()
  computeChemistry(u)
  const players = u.roster.filter((p: any) => !p.benched).slice(0, 5)
  const pairs = Object.entries(u.chemPairs) as [string, number][]
  const best = pairs.slice().sort((a, b) => b[1] - a[1])[0]
  const worst = pairs.slice().sort((a, b) => a[1] - b[1])[0]

  return (
    <Panel>
      <SectionTitle icon="🔗">Química do time: <span className="text-primary">{u.chemistry}</span></SectionTitle>
      <p className="mb-3 text-xs text-muted-foreground">
        O quão bem cada dupla joga junta (idioma, nacionalidade, sinergia de função, ego). A média gera a química geral, que afeta a força em quadra.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-[13px]">
          <thead>
            <tr>
              <th className="px-2 py-2"></th>
              {players.map((p: any) => <th key={p.id} className="px-2 py-2 text-[11px] font-semibold text-muted-foreground">{p.n}</th>)}
            </tr>
          </thead>
          <tbody>
            {players.map((a: any) => (
              <tr key={a.id} className="border-b border-border">
                <th className="whitespace-nowrap px-2 py-2 text-left text-[11px] font-semibold text-muted-foreground">{flag(a.nat)} {a.n}</th>
                {players.map((b: any) => {
                  if (a === b) return <td key={b.id} className="px-2 py-2 text-center text-muted-foreground">—</td>
                  const key = u.chemPairs[a.n + '|' + b.n] ?? u.chemPairs[b.n + '|' + a.n] ?? 50
                  return <td key={b.id} className="px-2 py-2 text-center font-mono-num font-bold" style={{ color: scaleColor(key) }}>{key}</td>
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {best && <p className="mt-3 text-sm">💚 Melhor dupla: <b>{best[0].replace('|', ' + ')}</b> ({best[1]})</p>}
      {worst && <p className="text-sm">💔 Dupla a melhorar: <b>{worst[0].replace('|', ' + ')}</b> ({worst[1]})</p>}
    </Panel>
  )
}

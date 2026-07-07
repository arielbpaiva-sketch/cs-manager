import { E } from '@/store'
import { flag, computeChemistry, scaleColor } from '@/engine'
import { Panel } from '@/components/game/Panel'
import { PageHeader, Ring } from '@/components/game/primitives'
import { Link2, Heart, HeartCrack } from 'lucide-react'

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

  const cell = (a: any, b: any) => {
    if (a === b) return 50
    return u.chemPairs[a.n + '|' + b.n] ?? u.chemPairs[b.n + '|' + a.n] ?? 50
  }

  return (
    <>
      <PageHeader icon={<Link2 className="h-5 w-5" />} title="Química da org"
        subtitle={`Duplas reais, idioma, nacionalidade, função e ego — e cresce com o tempo de casa (entrosamento médio: ${tenureLabel})`}
        help="O entrosamento do seu elenco. Pares de jogadores que combinam (idioma, nacionalidade, funções, histórico juntos) elevam a química, que soma na força do time — e ela cresce com o tempo de casa. Aqui você vê quem casa bem e quem atrita."
        right={<Ring value={u.chemistry} label="geral" size={64} />} />

      <Panel>
        <div className="overflow-x-auto">
          <table className="w-full border-separate border-spacing-1 text-[13px]">
            <thead>
              <tr>
                <th></th>
                {players.map((p: any) => (
                  <th key={p.id} className="px-1 pb-1 text-center text-[10px] font-semibold text-muted-foreground">
                    <div>{flag(p.nat)}</div>
                    <div className="max-w-[64px] truncate">{p.n}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {players.map((a: any) => (
                <tr key={a.id}>
                  <th className="whitespace-nowrap pr-2 text-right text-[11px] font-semibold text-muted-foreground">{flag(a.nat)} {a.n}</th>
                  {players.map((b: any) => {
                    const v = cell(a, b)
                    if (a === b) return <td key={b.id} className="rounded-md bg-background/30 text-center text-muted-foreground">·</td>
                    return (
                      <td key={b.id} className="rounded-md text-center font-mono-num font-bold" style={{ background: scaleColor(v) + '22', color: scaleColor(v), minWidth: 44, height: 38 }}>{v}</td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {best && (
          <Panel className="mb-0 border-l-[3px] border-l-[hsl(var(--grn))]">
            <div className="flex items-center gap-1 text-[11px] uppercase text-muted-foreground"><Heart className="h-3.5 w-3.5 text-grn" /> Melhor dupla</div>
            <div className="mt-1 flex items-center justify-between"><b>{best[0].replace('|', ' + ')}</b><span className="font-mono-num text-lg font-extrabold text-grn">{best[1]}</span></div>
          </Panel>
        )}
        {worst && (
          <Panel className="mb-0 border-l-[3px] border-l-[hsl(var(--red))]">
            <div className="flex items-center gap-1 text-[11px] uppercase text-muted-foreground"><HeartCrack className="h-3.5 w-3.5 text-red2" /> Dupla a melhorar</div>
            <div className="mt-1 flex items-center justify-between"><b>{worst[0].replace('|', ' + ')}</b><span className="font-mono-num text-lg font-extrabold text-red2">{worst[1]}</span></div>
          </Panel>
        )}
      </div>
    </>
  )
}

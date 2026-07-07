import { useState } from 'react'
import { E } from '@/store'
import { fmtMoney, flag, effectiveOv, TRAITS, potentialLabel, scaleColor } from '@/engine'
import { Panel } from '@/components/game/Panel'
import { PageHeader, OvBadge, RoleTag, Tag, StatBar } from '@/components/game/primitives'
import { PlayerAvatar } from '@/components/game/PlayerAvatar'
import { Input } from '@/components/ui/input'
import { useSort } from '@/hooks/use-sort'
import { Users, Bandage, TriangleAlert, Megaphone } from 'lucide-react'
import { cn } from '@/lib/utils'

/** Mini-sparkline do rating dos últimos eventos (cai pro form bar se não houver). */
function FormSpark({ p }: { p: any }) {
  const ratings = (p.career || []).slice(-6).map((c: any) => c.rating || 0).filter((r: number) => r > 0)
  if (ratings.length < 2) return <StatBar value={50 + p.form * 2} />
  const min = Math.min(...ratings), max = Math.max(...ratings), span = max - min || 1
  const w = 64, h = 16
  const pts = ratings.map((r: number, i: number) => {
    const x = (i / (ratings.length - 1)) * w
    const y = h - ((r - min) / span) * (h - 3) - 1.5
    return `${x.toFixed(1)},${y.toFixed(1)}`
  }).join(' ')
  const up = ratings[ratings.length - 1] >= ratings[0]
  const col = up ? 'hsl(var(--grn))' : 'hsl(var(--red))'
  return (
    <svg width={w} height={h} className="overflow-visible" aria-label="tendência de rating">
      <polyline points={pts} fill="none" stroke={col} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function Row({ p, zebra }: { p: any; zebra: boolean }) {
  const eov = Math.round(effectiveOv(p))
  return (
    <tr
      onClick={() => E.openModal({ type: 'player', id: p.id, tab: 'geral' })}
      className={cn('cursor-pointer border-b border-border transition-colors hover:bg-secondary/50', zebra && 'bg-foreground/[0.025]')}
    >
      <td className="px-2 py-2">{p.benched ? <span className="text-[11px] text-muted-foreground">RES</span> : <b className="text-grn">●</b>}</td>
      <td className="px-2 py-2 font-semibold">
        <span className="flex items-center gap-2">
          <PlayerAvatar player={p} size={26} rounded="full" />
          <span className="flex items-center gap-1">{flag(p.nat)} {p.n}
            {p.injuredDays > 0 && <Bandage className="h-3.5 w-3.5 text-red2" />}
            {p.wantsOut && <TriangleAlert className="h-3.5 w-3.5 text-red2" />}
            {p.demandPending && <Megaphone className="h-3.5 w-3.5 text-primary" />}
          </span>
        </span>
      </td>
      <td className="px-2 py-2 text-muted-foreground">{p.age}</td>
      <td className="px-2 py-2"><div className="flex flex-wrap gap-1">{p.roles.map((r: string) => <RoleTag key={r} role={r} />)}</div></td>
      <td className="px-2 py-2"><OvBadge value={eov} size="sm" /></td>
      <td className="hidden px-2 py-2 font-mono-num md:table-cell" style={{ color: scaleColor(p.potential) }}>{potentialLabel(p)}</td>
      <td className="hidden px-2 py-2 lg:table-cell"><div className="flex flex-wrap gap-1">{p.tr.slice(0, 2).map((t: string) => <Tag key={t} title={TRAITS[t]?.d}>{TRAITS[t]?.n || t}</Tag>)}</div></td>
      <td className="hidden px-2 py-2 font-mono-num text-muted-foreground sm:table-cell">{p.morale}</td>
      <td className="px-2 py-2 font-mono-num">{fmtMoney(p.salary)}</td>
      <td className="hidden px-2 py-2 sm:table-cell">{p.contract}a</td>
      <td className="hidden px-2 py-2 font-mono-num text-muted-foreground md:table-cell">{fmtMoney(p.value)}</td>
      <td className="w-20 px-2 py-2"><FormSpark p={p} /></td>
    </tr>
  )
}

const COLS: [string, string, string][] = [
  ['st', '', ''], ['name', 'Jogador', ''], ['age', 'Id', ''], ['', 'Funções', ''], ['ov', 'OV', ''],
  ['pot', 'Pot.', 'hidden md:table-cell'], ['', 'Traits', 'hidden lg:table-cell'], ['morale', 'Mrl', 'hidden sm:table-cell'],
  ['salary', 'Salário', ''], ['contract', 'Ctr', 'hidden sm:table-cell'], ['value', 'Valor', 'hidden md:table-cell'], ['form', 'Forma', ''],
]

export default function Elenco() {
  const u = E.userTeam()
  const [q, setQ] = useState('')

  const base = u.roster
    .filter((p: any) => !q || p.n.toLowerCase().includes(q.toLowerCase()) || p.nat.toLowerCase().includes(q.toLowerCase()))
    .slice()
    .sort((a: any, b: any) => (a.benched ? 1 : 0) - (b.benched ? 1 : 0) || effectiveOv(b) - effectiveOv(a))

  const { sorted, toggle, arrow } = useSort(base, {
    st: (p: any) => (p.benched ? 1 : 0),
    name: (p: any) => p.n.toLowerCase(),
    age: (p: any) => p.age,
    ov: (p: any) => effectiveOv(p),
    pot: (p: any) => p.potential,
    morale: (p: any) => p.morale,
    salary: (p: any) => p.salary,
    contract: (p: any) => p.contract,
    value: (p: any) => p.value,
    form: (p: any) => p.form,
  })

  return (
    <>
      <PageHeader
        icon={<Users className="h-5 w-5" />}
        title="Elenco"
        subtitle={`${u.roster.length}/7 jogadores · coach ${u.coach.name}`}
        help="Seu plantel (até 7 jogadores). Cada linha traz OV, potencial, moral, forma, salário e contrato. Clique num jogador para abrir a ficha completa e renovar, vender ou dispensar. Clique nos títulos das colunas para ordenar."
        right={<Input value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar jogador…" className="h-9 w-44" />}
      />

      <Panel className="!p-0 overflow-hidden">
        <div className="max-h-[calc(100vh-200px)] overflow-auto">
          <table className="w-full border-collapse text-[13px]">
            <thead className="sticky top-0 z-10">
              <tr className="bg-card text-[10px] uppercase tracking-wide text-muted-foreground shadow-[0_1px_0_hsl(var(--border))]">
                {COLS.map(([key, label, cls], i) => (
                  <th
                    key={i}
                    onClick={() => key && toggle(key)}
                    title={key === 'form' ? 'Forma: fase recente do jogador. Em alta soma ao OV efetivo nas partidas; em baixa reduz. Sobe com bons resultados e cai com maus — some com o tempo.' : undefined}
                    className={cn('px-2 py-2 text-left', cls, key && 'cursor-pointer select-none hover:text-foreground')}
                  >
                    {label}{key && arrow(key)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>{sorted.map((p: any, i: number) => <Row key={p.id} p={p} zebra={i % 2 === 1} />)}</tbody>
          </table>
        </div>
      </Panel>

      <p className="px-1 text-xs text-muted-foreground">
        Clique no cabeçalho para ordenar · clique no jogador para a ficha · ● titular · RES reserva.
      </p>
    </>
  )
}

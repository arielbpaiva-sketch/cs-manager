import { useState } from 'react'
import { E } from '@/store'
import { fmtMoney, flag, effectiveOv, TRAITS, potentialLabel } from '@/engine'
import { Panel } from '@/components/game/Panel'
import { PageHeader, OvBadge, RoleTag, Tag, StatBar, SortHead, Empty } from '@/components/game/primitives'
import { PlayerAvatar, PlayerPhoto } from '@/components/game/PlayerAvatar'
import { Input } from '@/components/ui/input'
import { useSort } from '@/hooks/use-sort'
import { Bandage, TriangleAlert, Megaphone } from 'lucide-react'
import { rateText } from '@/theme'
import { cn } from '@/lib/utils'

const open = (p: any) => E.openModal({ type: 'player', id: p.id, tab: 'geral' })
const FORM_HELP = 'Forma: fase recente do jogador. Em alta soma ao OV efetivo nas partidas; em baixa reduz. Sobe com bons resultados e cai com maus. Some com o tempo.'
const OV_HELP = 'OV do momento: o overall da ficha com o efeito da forma, da moral e de lesão.'

/** Rating dos últimos eventos (cai pra barra de forma se não houver). */
function FormSpark({ p }: { p: any }) {
  const ratings = (p.career || []).slice(-6).map((c: any) => c.rating || 0).filter((r: number) => r > 0)
  if (ratings.length < 2) return <StatBar value={50 + p.form * 2} className="w-[72px]" />
  const min = Math.min(...ratings), max = Math.max(...ratings), span = max - min || 1
  const w = 72, h = 20
  const at = (r: number, i: number) => [(i / (ratings.length - 1)) * (w - 6) + 3, h - ((r - min) / span) * (h - 8) - 4]
  const last = at(ratings[ratings.length - 1], ratings.length - 1)
  const up = ratings[ratings.length - 1] >= ratings[0]
  return (
    <svg width={w} height={h} className={up ? 'text-grn' : 'text-red2'} role="img" aria-label={`Rating nos últimos eventos: ${ratings.map((r: number) => r.toFixed(2)).join(', ')}`}>
      <title>{ratings.map((r: number) => r.toFixed(2)).join(', ')}</title>
      <polyline points={ratings.map((r: number, i: number) => at(r, i).map(x => x.toFixed(1)).join(',')).join(' ')} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={last[0]} cy={last[1]} r={3} fill="currentColor" />
    </svg>
  )
}

const Alerts = ({ p }: { p: any }) => <>
  {p.injuredDays > 0 && <Bandage aria-label={`Lesionado, ${p.injuredDays} dias`} className="h-4 w-4 shrink-0 text-red2" />}
  {p.wantsOut && <TriangleAlert aria-label="Quer sair" className="h-4 w-4 shrink-0 text-red2" />}
  {p.demandPending && <Megaphone aria-label="Tem um pedido" className="h-4 w-4 shrink-0 text-gold" />}
</>

function Row({ p }: { p: any }) {
  return (
    <tr onClick={() => open(p)} className="cursor-pointer border-t transition-colors hover:bg-raised">
      <td className="py-1.5 pl-4 pr-2">
        <button type="button" onClick={e => { e.stopPropagation(); open(p) }} className="flex items-center gap-2.5 text-left text-base font-bold"><PlayerAvatar player={p} size={36} />{p.n} {flag(p.nat)}<Alerts p={p} /></button>
      </td>
      <td className="px-2 text-muted-foreground">{p.benched ? 'Reserva' : 'Titular'}</td>
      <td className="num px-2 text-right">{p.age}</td>
      <td className="px-2"><span className="flex gap-2">{p.roles.map((r: string) => <RoleTag key={r} role={r} />)}</span></td>
      <td className="px-2"><OvBadge value={Math.round(effectiveOv(p))} /></td>
      <td className={cn('num hidden px-2 font-semibold md:table-cell', rateText(p.potential))}>{potentialLabel(p)}</td>
      <td className="hidden px-2 xl:table-cell"><span className="flex gap-1">{p.tr.slice(0, 2).map((t: string) => <Tag key={t} title={TRAITS[t]?.d}>{TRAITS[t]?.n || t}</Tag>)}</span></td>
      <td className="num hidden px-2 text-right sm:table-cell">{p.morale}</td>
      <td className="num px-2 text-right">{fmtMoney(p.salary)}</td>
      <td className={cn('num hidden px-2 text-right sm:table-cell', p.contract <= 1 && 'font-semibold text-red2')}>{p.contract}a</td>
      <td className="num hidden px-2 text-right md:table-cell">{fmtMoney(p.value)}</td>
      <td className="py-1.5 pl-2 pr-4"><FormSpark p={p} /></td>
    </tr>
  )
}

const COLS: [string, string, string][] = [
  ['name', 'Jogador', 'pl-4'], ['st', 'Situação', ''], ['age', 'Idade', 'text-right'], ['', 'Funções', ''], ['ov', 'OV', ''],
  ['pot', 'Potencial', 'hidden md:table-cell'], ['', 'Características', 'hidden xl:table-cell'], ['morale', 'Moral', 'hidden sm:table-cell text-right'],
  ['salary', 'Salário', 'text-right'], ['contract', 'Contrato', 'hidden sm:table-cell text-right'], ['value', 'Valor', 'hidden md:table-cell text-right'], ['form', 'Forma', 'pr-4'],
]

export default function Elenco() {
  const u = E.userTeam()
  const [q, setQ] = useState('')
  const base = u.roster
    .filter((p: any) => !q || p.n.toLowerCase().includes(q.toLowerCase()) || p.nat.toLowerCase().includes(q.toLowerCase()))
    .slice()
    .sort((a: any, b: any) => (a.benched ? 1 : 0) - (b.benched ? 1 : 0) || effectiveOv(b) - effectiveOv(a))
  const { sorted, sort, toggle } = useSort(base, {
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
  const five = u.roster.filter((p: any) => !p.benched).slice().sort((a: any, b: any) => effectiveOv(b) - effectiveOv(a)).slice(0, 5)

  return (
    <>
      <PageHeader title="Elenco" subtitle={`${u.roster.length} de 7 jogadores, coach ${u.coach.name}`}
        help="Seu plantel (até 7 jogadores). Cada linha traz OV, potencial, moral, forma, salário e contrato. Clique num jogador para abrir a ficha completa e renovar, vender ou dispensar. Clique nos títulos das colunas para ordenar."
        right={<Input value={q} onChange={e => setQ(e.target.value)} aria-label="Buscar jogador" placeholder="Buscar jogador" className="w-48" />} />

      {/* Os titulares, em retrato */}
      <div className="mb-4 grid grid-cols-2 gap-px overflow-hidden rounded-lg sm:grid-cols-3 md:grid-cols-5">
        {five.map((p: any, i: number) => (
          <button key={p.id} type="button" onClick={() => open(p)} aria-label={`Abrir a ficha de ${p.n}`} className="enter group relative overflow-hidden text-left focus-visible:outline-offset-[-3px]" style={{ animationDelay: `${i * 40}ms` }}>
            <PlayerPhoto player={p} ratio={1.18} face={0.5} className="w-full transition-transform duration-slow group-hover:scale-[1.03]" />
            <span className="on-team relative flex items-center justify-between gap-2 px-3 py-2">
              <span className="min-w-0"><span className="wide block truncate text-lg font-black leading-tight">{p.n}</span><span className="block truncate text-sm font-medium">{p.roles.join(', ')}</span></span>
              <b className="num wide text-3xl font-black">{Math.round(effectiveOv(p))}</b>
            </span>
          </button>
        ))}
      </div>

      <Panel flush className="overflow-x-auto pb-1">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="h-10 text-left text-xs text-muted-foreground">
              {COLS.map(([key, label, cls], i) => (
                <th key={i} aria-sort={sort?.key === key && key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined} className={cn('px-2 font-semibold', cls)}>
                  {key ? <SortHead active={sort?.key === key} dir={sort?.dir || 'asc'} onClick={() => toggle(key)} title={key === 'form' ? FORM_HELP : key === 'ov' ? OV_HELP : undefined}>{label}</SortHead> : label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>{sorted.map((p: any) => <Row key={p.id} p={p} />)}</tbody>
        </table>
        {!sorted.length && <Empty>{q ? `Ninguém com "${q}" no seu elenco.` : 'Elenco vazio. Contrate agentes livres no Mercado.'}</Empty>}
      </Panel>
    </>
  )
}

import { E } from '@/store'
import { fmtMoney, flag, effectiveOv, TRAITS, potentialLabel, scaleColor } from '@/engine'
import { Panel } from '@/components/game/Panel'
import { PageHeader, OvBadge, RoleTag, Tag, StatBar } from '@/components/game/primitives'
import { cn } from '@/lib/utils'

function Row({ p }: { p: any }) {
  const eov = Math.round(effectiveOv(p))
  return (
    <tr
      onClick={() => E.openModal({ type: 'player', id: p.id, tab: 'geral' })}
      className="cursor-pointer border-b border-border transition-colors hover:bg-secondary/50"
    >
      <td className="px-2 py-2">{p.benched ? <span className="text-[11px] text-muted-foreground">RES</span> : <b className="text-grn">●</b>}</td>
      <td className="px-2 py-2 font-semibold">{flag(p.nat)} {p.n}{p.injuredDays > 0 && ' 🩹'}{p.wantsOut && ' ⚠️'}{p.demandPending && ' 📣'}</td>
      <td className="px-2 py-2 text-muted-foreground">{p.age}</td>
      <td className="px-2 py-2"><div className="flex flex-wrap gap-1">{p.roles.map((r: string) => <RoleTag key={r} role={r} />)}</div></td>
      <td className="px-2 py-2"><OvBadge value={eov} size="sm" /></td>
      <td className="hidden px-2 py-2 font-mono-num md:table-cell" style={{ color: scaleColor(p.potential) }}>{potentialLabel(p)}</td>
      <td className="hidden px-2 py-2 lg:table-cell"><div className="flex flex-wrap gap-1">{p.tr.slice(0, 2).map((t: string) => <Tag key={t} title={TRAITS[t]?.d}>{TRAITS[t]?.n || t}</Tag>)}</div></td>
      <td className="hidden px-2 py-2 font-mono-num text-muted-foreground sm:table-cell">{p.morale}</td>
      <td className="px-2 py-2 font-mono-num">{fmtMoney(p.salary)}</td>
      <td className="hidden px-2 py-2 sm:table-cell">{p.contract}a</td>
      <td className="hidden px-2 py-2 font-mono-num text-muted-foreground md:table-cell">{fmtMoney(p.value)}</td>
      <td className="w-20 px-2 py-2"><StatBar value={50 + p.form * 2} /></td>
    </tr>
  )
}

function Head() {
  return (
    <thead>
      <tr className="text-[10px] uppercase tracking-wide text-muted-foreground">
        <th className="px-2 py-2 text-left"></th>
        <th className="px-2 py-2 text-left">Jogador</th>
        <th className="px-2 py-2 text-left">Id</th>
        <th className="px-2 py-2 text-left">Funções</th>
        <th className="px-2 py-2 text-left">OV</th>
        <th className="hidden px-2 py-2 text-left md:table-cell">Pot.</th>
        <th className="hidden px-2 py-2 text-left lg:table-cell">Traits</th>
        <th className="hidden px-2 py-2 text-left sm:table-cell">Mrl</th>
        <th className="px-2 py-2 text-left">Salário</th>
        <th className="hidden px-2 py-2 text-left sm:table-cell">Ctr</th>
        <th className="hidden px-2 py-2 text-left md:table-cell">Valor</th>
        <th className="px-2 py-2 text-left">Forma</th>
      </tr>
    </thead>
  )
}

export default function Elenco() {
  const u = E.userTeam()
  const starters = u.roster.filter((p: any) => !p.benched)
  const bench = u.roster.filter((p: any) => p.benched)

  return (
    <>
      <PageHeader icon="👥" title="Elenco" subtitle={`${u.roster.length}/7 jogadores · coach ${u.coach.name}`} />

      <Panel className="!p-0 overflow-hidden">
        <div className="flex items-center gap-2 border-b border-border bg-background/40 px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          <span className="text-grn">●</span> Titulares <span className="text-muted-foreground/60">· os 5 primeiros</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-[13px]">
            <Head />
            <tbody>{starters.slice(0, 5).map((p: any) => <Row key={p.id} p={p} />)}</tbody>
          </table>
        </div>
      </Panel>

      {(bench.length > 0 || starters.length > 5) && (
        <Panel className="!p-0 overflow-hidden">
          <div className="border-b border-border bg-background/40 px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Reservas</div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-[13px]">
              <Head />
              <tbody>{[...starters.slice(5), ...bench].map((p: any) => <Row key={p.id} p={p} />)}</tbody>
            </table>
          </div>
        </Panel>
      )}

      <p className={cn('px-1 text-xs text-muted-foreground')}>Clique num jogador para abrir a ficha completa, definir titular/banco e resolver pedidos.</p>
    </>
  )
}

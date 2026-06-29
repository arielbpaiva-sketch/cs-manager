import { E } from '@/store'
import { fmtMoney, flag, effectiveOv, TRAITS } from '@/engine'
import { Panel } from '@/components/game/Panel'
import { SectionTitle, OvBadge, RoleTag, Tag, StatBar } from '@/components/game/primitives'

export default function Elenco() {
  const u = E.userTeam()
  return (
    <Panel>
      <SectionTitle icon="👥" right={<span className="text-xs font-normal text-muted-foreground">coach: {u.coach.name}</span>}>
        Elenco ({u.roster.length}/7)
      </SectionTitle>
      <p className="mb-3 text-xs text-muted-foreground">
        Clique num jogador para ver a ficha completa, definir titular/banco e resolver pedidos. Os 5 primeiros "não-banco" são titulares.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-[13px]">
          <thead>
            <tr className="text-[11px] uppercase tracking-wide text-muted-foreground">
              <th className="px-2 py-2 text-left"></th>
              <th className="px-2 py-2 text-left">Jogador</th>
              <th className="px-2 py-2 text-left">Idade</th>
              <th className="px-2 py-2 text-left">Funções</th>
              <th className="px-2 py-2 text-left">OV</th>
              <th className="hidden px-2 py-2 text-left sm:table-cell">Traits</th>
              <th className="px-2 py-2 text-left">Salário</th>
              <th className="hidden px-2 py-2 text-left sm:table-cell">Contr.</th>
              <th className="px-2 py-2 text-left">Forma</th>
            </tr>
          </thead>
          <tbody>
            {u.roster.map((p: any) => {
              const eov = Math.round(effectiveOv(p))
              return (
                <tr
                  key={p.id}
                  onClick={() => E.openModal({ type: 'player', id: p.id, tab: 'geral' })}
                  className="cursor-pointer border-b border-border transition-colors hover:bg-secondary/50"
                >
                  <td className="px-2 py-2">{p.benched ? <span className="text-[11px] text-muted-foreground">banco</span> : <b className="text-grn">●</b>}</td>
                  <td className="px-2 py-2 font-semibold">{flag(p.nat)} {p.n}{p.injuredDays > 0 && ' 🩹'}{p.wantsOut && ' ⚠️'}</td>
                  <td className="px-2 py-2">{p.age}</td>
                  <td className="px-2 py-2"><div className="flex flex-wrap gap-1">{p.roles.map((r: string) => <RoleTag key={r} role={r} />)}</div></td>
                  <td className="px-2 py-2"><OvBadge value={eov} size="sm" /></td>
                  <td className="hidden px-2 py-2 sm:table-cell"><div className="flex flex-wrap gap-1">{p.tr.slice(0, 2).map((t: string) => <Tag key={t} title={TRAITS[t]?.d}>{TRAITS[t]?.n || t}</Tag>)}</div></td>
                  <td className="px-2 py-2 font-mono-num">{fmtMoney(p.salary)}</td>
                  <td className="hidden px-2 py-2 sm:table-cell">{p.contract}a</td>
                  <td className="w-20 px-2 py-2"><StatBar value={50 + p.form * 2} /></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </Panel>
  )
}

import { E } from '@/store'
import { fmtMoney, INFRA } from '@/engine'
import { Panel, Notice } from '@/components/game/Panel'
import { SectionTitle } from '@/components/game/primitives'
import { Button } from '@/components/ui/button'

export default function Infra() {
  const u = E.userTeam()
  return (
    <Panel>
      <SectionTitle icon="🏢">Infraestrutura & Staff</SectionTitle>
      <Notice>Caixa: <b>{fmtMoney(u.budget)}</b>. Cada melhoria dá bônus passivos.</Notice>
      <div className="mt-2">
        {INFRA.map((item: any) => {
          const lvl = u.infra[item.k]
          const cost = item.cost(lvl + 1)
          const maxed = lvl >= item.max
          return (
            <div key={item.k} className="flex items-center gap-3 border-b border-border py-3">
              <div className="flex-1">
                <div><b>{item.n}</b> <span className="text-xs text-muted-foreground">— {item.desc}</span></div>
                <div className="mt-1.5 h-[7px] max-w-[240px] overflow-hidden rounded-full bg-black/40">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${(lvl / item.max) * 100}%` }} />
                </div>
                <div className="mt-0.5 text-[11px] text-muted-foreground">Nível {lvl}/{item.max}</div>
              </div>
              <Button variant={maxed ? 'secondary' : 'default'} disabled={maxed || u.budget < cost} onClick={() => E.upgradeInfra(item.k)}>
                {maxed ? 'MÁX' : `Melhorar ${fmtMoney(cost)}`}
              </Button>
            </div>
          )
        })}
      </div>
    </Panel>
  )
}

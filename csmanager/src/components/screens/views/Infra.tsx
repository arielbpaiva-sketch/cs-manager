import { E } from '@/store'
import { fmtMoney, INFRA } from '@/engine'
import { Panel } from '@/components/game/Panel'
import { PageHeader, StatBar, Figure } from '@/components/game/primitives'
import { Button } from '@/components/ui/button'
import { Home, Target, Search, Brain, Salad, Bandage, Megaphone, Wrench, Hammer } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

const ICONS: Record<string, LucideIcon> = { hq: Home, treino: Target, analista: Search, psico: Brain, nutri: Salad, fisio: Bandage, midia: Megaphone }
const months = (n: number) => `${n} ${n === 1 ? 'mês' : 'meses'}`

export default function Infra() {
  const u = E.userTeam()
  return (
    <>
      <PageHeader title="Infraestrutura e Staff" subtitle="Obras físicas levam mais tempo a cada nível. Contratar staff é rápido. O tempo desgasta a infra."
        right={<Figure className="text-right" value={fmtMoney(u.budget)} label="Seu caixa" size="sm" tone={u.budget < 0 ? 'text-red2' : undefined} />}
        help="Aqui você melhora a estrutura da org (treino, análise, psicologia, gaming house…). Cada nível soma na força e nos bastidores do time. O tempo de conclusão depende do QUE se melhora e do nível: obras físicas (HQ, Centro de Treino) levam meses e escalam forte com o nível; contratar staff (analista, psico, nutri, fisio) leva 1 a 3 meses. A infra desgasta com o tempo, e a manutenção segura o nível." />
      <Panel flush as="div">
        {INFRA.map((item: any) => {
          const lvl = u.infra[item.k]
          const cost = item.cost(lvl + 1)
          const maxed = lvl >= item.max
          const eta = maxed ? 0 : item.build(lvl + 1)
          const kindWord = item.cat === 'staff' ? 'Contratação' : item.cat === 'setor' ? 'Montagem' : 'Obra'
          const afford = u.budget >= cost
          const build = (u.infraBuild || {})[item.k]
          const cond = Math.max(0, Math.round(100 - ((u.infraWear || {})[item.k] || 0)))
          const maintCost = Math.round(item.cost(lvl) * 0.4)
          const Icon = ICONS[item.k]
          return (
            <div key={item.k} className="grid items-center gap-x-6 gap-y-3 border-t px-5 py-3.5 first:border-t-0 md:grid-cols-[76px_minmax(0,1fr)_200px_252px]">
              <div className={cn('flex h-[68px] w-[76px] items-center justify-center gap-1.5 rounded-lg', lvl > 0 ? 'on-team' : 'bg-raised text-muted-foreground')}>
                {Icon && <Icon className="h-5 w-5" aria-hidden />}<b className="num wide text-3xl font-black" aria-label={`Nível ${lvl}`}>{lvl}</b>
              </div>
              <div className="min-w-0"><h2 className="text-lg font-bold">{item.n}</h2><p className="max-w-[65ch] text-sm text-muted-foreground">{item.desc}</p></div>
              <div>
                <div className="flex gap-1" role="img" aria-label={`Nível ${lvl} de ${item.max}`}>{Array.from({ length: item.max }, (_, i) => <span key={i} className={cn('h-2.5 flex-1 rounded-sm', i < lvl ? 'bg-team' : build?.kind === 'upgrade' && i === lvl ? 'now bg-team' : 'bg-foreground/10')} />)}</div>
                {lvl > 0 && !build
                  ? <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">Conservação <StatBar value={cond} tone={cond < 40 ? 'red' : cond < 70 ? 'gold' : 'grn'} className="flex-1" /><b className={cn('num', cond < 40 ? 'text-red2' : 'text-foreground')}>{cond}%</b></div>
                  : <div className="mt-2 text-sm text-muted-foreground">nível {lvl} de {item.max}</div>}
              </div>
              {build ? (
                <p className="flex items-center gap-2 text-base font-semibold">{build.kind === 'upgrade' ? <Hammer className="h-5 w-5 text-gold" /> : <Wrench className="h-5 w-5 text-gold" />}<span>{build.kind === 'upgrade' ? `${kindWord}: nível ${build.to}` : 'Manutenção'}<span className="block text-sm font-normal text-muted-foreground">restam ~{months(build.monthsLeft)}</span></span></p>
              ) : (
                <div>
                  <div className="flex gap-2">
                    <Button className="num flex-1" variant={maxed || !afford ? 'secondary' : 'default'} disabled={maxed || !afford} onClick={() => E.upgradeInfra(item.k)}>
                      {maxed ? 'Nível máximo' : afford ? `Melhorar por ${fmtMoney(cost)}` : `Faltam ${fmtMoney(cost - u.budget)}`}
                    </Button>
                    {lvl > 0 && <Button variant="secondary" size="icon" disabled={u.budget < maintCost} aria-label={`Fazer manutenção por ${fmtMoney(maintCost)}`} title={`Renovar conservação (~2 meses), ${fmtMoney(maintCost)}`} onClick={() => E.maintainInfra(item.k)}><Wrench /></Button>}
                  </div>
                  {!maxed && <p className="mt-1 text-sm text-muted-foreground">Nível {lvl + 1}: ~{months(eta)} de {kindWord.toLowerCase()}</p>}
                </div>
              )}
            </div>
          )
        })}
      </Panel>
    </>
  )
}

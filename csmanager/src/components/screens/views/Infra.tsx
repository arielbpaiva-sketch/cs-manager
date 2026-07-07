import { E } from '@/store'
import { fmtMoney, INFRA } from '@/engine'
import { PageHeader } from '@/components/game/primitives'
import { Button } from '@/components/ui/button'
import { Building2, Home, Target, Search, Brain, Salad, Bandage, Megaphone, Wrench, Hammer } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

const ICONS: Record<string, LucideIcon> = { hq: Home, treino: Target, analista: Search, psico: Brain, nutri: Salad, fisio: Bandage, midia: Megaphone }

export default function Infra() {
  const u = E.userTeam()
  return (
    <>
      <PageHeader icon={<Building2 className="h-5 w-5" />} title="Infraestrutura & Staff" subtitle="Obras levam meses · o tempo desgasta a infra — use a manutenção para segurar o nível"
        help="Aqui você melhora a estrutura da org (treino, análise, psicologia, gaming house…) e contrata o coach. Cada nível soma na força e nos bastidores do time. Obras levam tempo e a infra desgasta — a manutenção segura o nível." />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {INFRA.map((item: any) => {
          const lvl = u.infra[item.k]
          const cost = item.cost(lvl + 1)
          const maxed = lvl >= item.max
          const afford = u.budget >= cost
          const build = (u.infraBuild || {})[item.k]
          const wear = (u.infraWear || {})[item.k] || 0
          const cond = Math.max(0, Math.round(100 - wear))
          const maintCost = Math.round(item.cost(lvl) * 0.4)
          return (
            <div key={item.k} className="flex flex-col rounded-xl border border-border bg-card/70 p-4 shadow-sm animate-in-fade">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-background/60 text-gold">{(() => { const Ic = ICONS[item.k]; return Ic ? <Ic className="h-5 w-5" /> : null })()}</div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <b className="text-sm">{item.n}</b>
                    <span className="ml-auto font-mono-num text-xs text-muted-foreground">Nv {lvl}/{item.max}</span>
                  </div>
                  <p className="mt-0.5 text-xs leading-snug text-muted-foreground">{item.desc}</p>
                </div>
              </div>
              <div className="my-3 flex gap-1">
                {Array.from({ length: item.max }, (_, i) => (
                  <div key={i} className={cn('h-1.5 flex-1 rounded-full', i < lvl ? 'bg-primary' : 'bg-border')} />
                ))}
              </div>
              {build ? (
                <div className="mt-auto flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 text-[12px]">
                  {build.kind === 'upgrade' ? <><Hammer className="h-3.5 w-3.5" /> Obra: nível {build.to}</> : <><Wrench className="h-3.5 w-3.5" /> Manutenção</>} · ~{build.monthsLeft} {build.monthsLeft === 1 ? 'mês' : 'meses'} restantes
                </div>
              ) : (
                <>
                  {lvl > 0 && (
                    <div className="mb-2.5">
                      <div className="mb-1 flex items-center justify-between text-[11px] text-muted-foreground">
                        <span>Conservação</span>
                        <span className={cn('font-mono-num', cond < 40 ? 'text-red2' : cond < 70 ? 'text-primary' : 'text-grn')}>{cond}%</span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-border">
                        <div className={cn('h-full rounded-full', cond < 40 ? 'bg-red2' : cond < 70 ? 'bg-primary' : 'bg-grn')} style={{ width: `${cond}%` }} />
                      </div>
                    </div>
                  )}
                  <div className="mt-auto flex gap-2">
                    <Button className="flex-1" variant={maxed ? 'secondary' : 'default'} disabled={maxed || !afford} onClick={() => E.upgradeInfra(item.k)}>
                      {maxed ? 'Nível máximo' : afford ? `Melhorar · ${fmtMoney(cost)}` : `Faltam ${fmtMoney(cost - u.budget)}`}
                    </Button>
                    {lvl > 0 && (
                      <Button variant="secondary" disabled={u.budget < maintCost} title={`Renovar conservação (~2 meses) · ${fmtMoney(maintCost)}`} onClick={() => E.maintainInfra(item.k)}><Wrench className="h-4 w-4" /></Button>
                    )}
                  </div>
                </>
              )}
            </div>
          )
        })}
      </div>
    </>
  )
}

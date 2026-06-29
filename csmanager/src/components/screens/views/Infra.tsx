import { E } from '@/store'
import { fmtMoney, INFRA } from '@/engine'
import { PageHeader } from '@/components/game/primitives'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const ICONS: Record<string, string> = { hq: '🏠', treino: '🎯', analista: '🔍', psico: '🧠', nutri: '🥗', fisio: '🩹', midia: '📣' }

export default function Infra() {
  const u = E.userTeam()
  return (
    <>
      <PageHeader icon="🏢" title="Infraestrutura & Staff" subtitle="Cada melhoria dá bônus passivos permanentes"
        right={<div className="rounded-lg border border-border bg-card/70 px-3 py-1.5 text-right"><div className="text-[10px] uppercase text-muted-foreground">Caixa</div><div className={cn('font-mono-num font-bold', u.budget < 0 ? 'text-red2' : 'text-grn')}>{fmtMoney(u.budget)}</div></div>} />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {INFRA.map((item: any) => {
          const lvl = u.infra[item.k]
          const cost = item.cost(lvl + 1)
          const maxed = lvl >= item.max
          const afford = u.budget >= cost
          return (
            <div key={item.k} className="flex flex-col rounded-xl border border-border bg-card/70 p-4 shadow-sm animate-in-fade">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-background/60 text-lg">{ICONS[item.k]}</div>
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
              <Button className="mt-auto w-full" variant={maxed ? 'secondary' : 'default'} disabled={maxed || !afford} onClick={() => E.upgradeInfra(item.k)}>
                {maxed ? 'Nível máximo' : afford ? `Melhorar · ${fmtMoney(cost)}` : `Faltam ${fmtMoney(cost - u.budget)}`}
              </Button>
            </div>
          )
        })}
      </div>
    </>
  )
}

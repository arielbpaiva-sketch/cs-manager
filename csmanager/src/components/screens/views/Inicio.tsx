import { E } from '@/store'
import { fmtMoney, flag, teamStrength, computeChemistry, findNextStop, qualifies } from '@/engine'
import { Panel, Notice } from '@/components/game/Panel'
import { SectionTitle } from '@/components/game/primitives'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const NEWS_BORDER: Record<string, string> = {
  serio: 'border-l-blu', torcida: 'border-l-primary', evento: 'border-l-pur', bom: 'border-l-[hsl(var(--grn))]', ruim: 'border-l-[hsl(var(--red))]',
}

export default function Inicio() {
  const u = E.userTeam()
  const G = E.getState()
  const next = findNextStop()
  const demands = u.roster.filter((p: any) => p.demandPending || p.wantsOut)

  const kpis = [
    { lbl: 'Caixa', val: fmtMoney(u.budget), cls: u.budget < 0 ? 'text-red2' : 'text-grn' },
    { lbl: 'Valve Ranking', val: `#${u.rank}` },
    { lbl: 'Moral do elenco', val: u.morale },
    { lbl: 'Química', val: computeChemistry(u) },
    { lbl: 'Força do time', val: Math.round(teamStrength(u)) },
  ]

  return (
    <>
      <Panel>
        <SectionTitle icon="📰">Central do clube</SectionTitle>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
          {kpis.map(k => (
            <div key={k.lbl} className="rounded-lg border border-border bg-background/50 p-3">
              <div className="text-[11px] uppercase tracking-wide text-muted-foreground">{k.lbl}</div>
              <div className={cn('mt-1 font-mono-num text-2xl font-extrabold', (k as any).cls)}>{k.val}</div>
            </div>
          ))}
        </div>
      </Panel>

      {demands.length > 0 && (
        <Panel>
          <SectionTitle icon="⚠️">Pendências de vestiário</SectionTitle>
          <div className="space-y-2">
            {demands.map((p: any) => (
              <div key={p.id} className="rounded-r-lg border-l-[3px] border-l-[hsl(var(--red))] bg-background/50 p-2.5">
                <div className="text-[11px] text-muted-foreground">{p.n} {p.wantsOut && '· QUER SAIR'}</div>
                <div className="text-[13px]">{p.demandPending?.txt}</div>
                {p.demandPending && (
                  <div className="mt-1.5 flex gap-2">
                    <Button size="sm" onClick={() => E.resolveDemand(p.id, true)}>Atender</Button>
                    <Button size="sm" variant="destructive" onClick={() => E.resolveDemand(p.id, false)}>Negar</Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </Panel>
      )}

      {next && (
        <Panel>
          <SectionTitle icon="🎯">Próximo evento</SectionTitle>
          <Notice>
            <b>{next.name}</b> — {next.city} {flag(next.country)} · {next.date.getDate()}/{next.date.getMonth() + 1} · Prêmio {fmtMoney(next.prize)} ·{' '}
            {qualifies(u, next)
              ? <span className="text-grn">✓ Classificado (vaga direta)</span>
              : <span className="text-red2">Fora (precisa top {next.minRank}, você é #{u.rank})</span>}
          </Notice>
        </Panel>
      )}

      <Panel>
        <SectionTitle icon="🗞️">Notícias & torcida</SectionTitle>
        <div className="space-y-2">
          {G.news.slice(0, 18).map((n: any) => (
            <div
              key={n.id}
              onClick={() => n.detail && E.openModal({ type: 'news', id: n.id })}
              className={cn('rounded-r-lg border-l-[3px] bg-background/40 p-2.5', NEWS_BORDER[n.type] || 'border-l-border', n.detail && 'cursor-pointer hover:bg-background/70')}
            >
              {n.detail && <span className="float-right text-xs text-muted-foreground">› ver mais</span>}
              <div className="text-[11px] text-muted-foreground">{n.who} · {n.date}</div>
              <div className="text-[13px]">{n.txt}</div>
            </div>
          ))}
          {G.news.length === 0 && <p className="text-sm text-muted-foreground">Sem novidades.</p>}
        </div>
      </Panel>
    </>
  )
}

import { E } from '@/store'
import { fmtMoney, flag, teamStrength, computeChemistry, findNextStop, qualifies, stripTime, MONTHS } from '@/engine'
import { Panel } from '@/components/game/Panel'
import { StatBar, Trend } from '@/components/game/primitives'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const NEWS_BORDER: Record<string, string> = {
  serio: 'border-l-blu', torcida: 'border-l-primary', evento: 'border-l-pur', bom: 'border-l-[hsl(var(--grn))]', ruim: 'border-l-[hsl(var(--red))]',
}

export default function Inicio({ onNav }: { onNav?: (v: string) => void }) {
  const u = E.userTeam()
  const G = E.getState()
  E.recalcRanking()
  const next = findNextStop()
  const demands = u.roster.filter((p: any) => p.demandPending || p.wantsOut)
  const feature = G.news.find((n: any) => n.detail) || G.news[0]
  const rest = G.news.filter((n: any) => n !== feature).slice(0, 10)

  const kpis = [
    { lbl: 'Caixa', val: fmtMoney(u.budget), cls: u.budget < 0 ? 'text-red2' : 'text-grn' },
    { lbl: 'Valve Rank', val: `#${u.rank}` },
    { lbl: 'Moral', val: u.morale },
    { lbl: 'Química', val: computeChemistry(u) },
    { lbl: 'Força', val: Math.round(teamStrength(u)) },
  ]

  const top = G.world.slice(0, 8)
  const fixtures = G.calendar
    .filter((t: any) => t.date >= stripTime(G.date))
    .sort((a: any, b: any) => a.date - b.date)
    .slice(0, 5)

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_320px]">
      {/* ===== Main column ===== */}
      <div className="min-w-0 space-y-4">
        {/* KPI strip */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
          {kpis.map(k => (
            <div key={k.lbl} className="rounded-xl border border-border bg-card/70 p-3 shadow-sm">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{k.lbl}</div>
              <div className={cn('mt-0.5 font-mono-num text-2xl font-extrabold leading-none', (k as any).cls)}>{k.val}</div>
            </div>
          ))}
        </div>

        {/* Featured news */}
        {feature && (
          <div
            onClick={() => feature.detail && E.openModal({ type: 'news', id: feature.id })}
            className={cn('cursor-pointer overflow-hidden rounded-xl border border-border bg-card/70 shadow-sm panel-hover')}
          >
            <div className="border-b border-border bg-background/40 px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">📰 Manchete · {feature.who}</div>
            <div className="p-4">
              <div className="text-lg font-extrabold leading-snug">{feature.txt}</div>
              {feature.detail && <p className="mt-1.5 line-clamp-2 text-[13px] text-muted-foreground">{feature.detail.split('\n')[0]}</p>}
              <div className="mt-2 text-[11px] text-muted-foreground">{feature.date}{feature.detail && ' · clique para ler'}</div>
            </div>
          </div>
        )}

        {/* Demands */}
        {demands.length > 0 && (
          <Panel className="border-l-[3px] border-l-[hsl(var(--red))]">
            <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-red2">⚠️ Pendências de vestiário</div>
            <div className="space-y-2">
              {demands.map((p: any) => (
                <div key={p.id} className="rounded-lg bg-background/50 p-2.5">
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

        {/* News feed */}
        <Panel>
          <div className="mb-3 flex items-center gap-2">
            <h2 className="text-[15px] font-bold">🗞️ Notícias & torcida</h2>
          </div>
          <div className="space-y-2">
            {rest.map((n: any) => (
              <div
                key={n.id}
                onClick={() => n.detail && E.openModal({ type: 'news', id: n.id })}
                className={cn('rounded-r-lg border-l-[3px] bg-background/40 p-2.5', NEWS_BORDER[n.type] || 'border-l-border', n.detail && 'cursor-pointer hover:bg-background/70')}
              >
                {n.detail && <span className="float-right text-xs text-muted-foreground">›</span>}
                <div className="text-[11px] text-muted-foreground">{n.who} · {n.date}</div>
                <div className="text-[13px]">{n.txt}</div>
              </div>
            ))}
            {rest.length === 0 && <p className="text-sm text-muted-foreground">Sem novidades.</p>}
          </div>
        </Panel>
      </div>

      {/* ===== Right rail ===== */}
      <div className="space-y-4">
        {/* Next event */}
        {next && (
          <Panel className="mb-0">
            <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">🎯 Próximo evento</div>
            <div className="text-sm font-bold">{next.name}</div>
            <div className="mt-0.5 text-xs text-muted-foreground">{flag(next.country)} {next.city} · {next.date.getDate()} {MONTHS[next.date.getMonth()]} · {fmtMoney(next.prize)}</div>
            <div className="mt-2">
              {qualifies(u, next)
                ? <span className="inline-block rounded-full bg-[hsl(var(--grn))]/15 px-2 py-1 text-xs font-semibold text-grn">✓ Vaga direta garantida</span>
                : <span className="inline-block rounded-full bg-[hsl(var(--red))]/15 px-2 py-1 text-xs font-semibold text-red2">Fora · precisa top {next.minRank} (você #{u.rank})</span>}
            </div>
          </Panel>
        )}

        {/* Team report */}
        <Panel className="mb-0">
          <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">📊 Relatório do time</div>
          <ReportBar label="Moral" value={u.morale} />
          <ReportBar label="Química" value={computeChemistry(u)} />
          <ReportBar label="Força" value={Math.round(teamStrength(u))} />
        </Panel>

        {/* Ranking snippet */}
        <Panel className="mb-0">
          <button onClick={() => onNav?.('rank')} className="mb-2 flex w-full items-center text-[11px] font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground">
            🏆 Valve Ranking <span className="ml-auto text-primary">ver tudo ›</span>
          </button>
          <div className="space-y-px">
            {top.map((t: any) => (
              <div key={t.id} className={cn('flex items-center gap-2 rounded px-1.5 py-1 text-[13px]', t.isUser && 'bg-primary/10')}>
                <span className="w-5 text-right font-mono-num text-muted-foreground">{t.rank}</span>
                <span className="truncate">{t.isUser && '⭐ '}{flag(t.country)} {t.name}</span>
                <span className="ml-auto font-mono-num font-semibold text-primary">{t.points}</span>
              </div>
            ))}
          </div>
        </Panel>

        {/* Fixtures snippet */}
        <Panel className="mb-0">
          <button onClick={() => onNav?.('calendario')} className="mb-2 flex w-full items-center text-[11px] font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground">
            📅 Próximas partidas <span className="ml-auto text-primary">calendário ›</span>
          </button>
          <div className="space-y-px">
            {fixtures.map((t: any, i: number) => {
              const q = qualifies(u, t)
              return (
                <div key={i} className="flex items-center gap-2 rounded px-1.5 py-1 text-[13px]">
                  <span className="w-12 font-mono-num text-xs text-muted-foreground">{t.date.getDate()} {MONTHS[t.date.getMonth()]}</span>
                  <span className="truncate">{flag(t.country)} {t.name}</span>
                  <span className={cn('ml-auto h-2 w-2 shrink-0 rounded-full', q ? 'bg-[hsl(var(--grn))]' : 'bg-muted')} title={q ? 'classificado' : 'fora'} />
                </div>
              )
            })}
          </div>
        </Panel>
      </div>
    </div>
  )
}

function ReportBar({ label, value }: { label: string; value: number }) {
  const trend = value >= 67 ? 'up' : value <= 40 ? 'down' : 'flat'
  return (
    <div className="mb-2">
      <div className="mb-1 flex items-center text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="ml-auto flex items-center gap-1 font-mono-num font-semibold"><Trend dir={trend as any} />{value}</span>
      </div>
      <StatBar value={value} />
    </div>
  )
}

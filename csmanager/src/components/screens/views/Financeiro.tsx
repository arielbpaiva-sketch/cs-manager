import { E } from '@/store'
import { fmtMoney, fmtFull, financePast, financeForecast, sponsorPortfolio, sponsorStatus, demandStatus, prizeSplit, flag } from '@/engine'
import { Panel } from '@/components/game/Panel'
import { PageHeader, HelpTip, Figure, Tick, Empty } from '@/components/game/primitives'
import { PlayerAvatar } from '@/components/game/PlayerAvatar'
import { plain } from '@/lib/text'
import { cn } from '@/lib/utils'
import {
  Handshake, Trophy, Users, Wrench, Building2, Landmark, Coins, Receipt, ArrowRightLeft, Scissors, ShieldCheck, ShieldAlert, ShieldX, Sticker,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

/* metadados de cada categoria de movimentação */
const CAT: Record<string, { label: string; icon: LucideIcon }> = {
  patrocinio: { label: 'Patrocínio', icon: Handshake },
  premiacao: { label: 'Premiação', icon: Trophy },
  comercial: { label: 'Adesivos / comercial', icon: Sticker },
  folha: { label: 'Folha salarial', icon: Users },
  staff: { label: 'Staff e operação', icon: Building2 },
  multa: { label: 'Multas', icon: Receipt },
  transferencia: { label: 'Transferências', icon: ArrowRightLeft },
  rescisao: { label: 'Rescisões', icon: Scissors },
  infra: { label: 'Infraestrutura', icon: Wrench },
  diretoria: { label: 'Diretoria', icon: Landmark },
}
const catLabel = (k: string) => CAT[k]?.label || k
const plus = (v: number) => (v >= 0 ? '+' : '') + fmtMoney(v)
const tone = (v: number) => (v >= 0 ? 'text-grn' : 'text-red2')

type Bar = { label: string; net: number; future: boolean; current?: boolean }

/** Resultado por mês: acima da linha entra, abaixo sai. Projeção em tom mais claro. */
function CashflowChart({ bars }: { bars: Bar[] }) {
  const up = Math.max(1, ...bars.map(b => b.net)), down = Math.max(0, ...bars.map(b => -b.net))
  const H = 168, k = H / (up + down)
  const hi = bars.reduce((a, b) => (Math.abs(b.net) > Math.abs(a.net) ? b : a), bars[0])
  return (
    <Panel title="Resultado por mês" right={
      <span className="flex items-center gap-4"><span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-grn" />entra</span><span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-red2" />sai</span><span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-foreground/30" />claro é projeção</span></span>}>
      <div className="overflow-x-auto">
        <ol className="flex min-w-[620px]" style={{ height: H + 56 }}>
          {bars.map((b, i) => {
            const h = Math.max(b.net ? 3 : 0, Math.abs(b.net) * k)
            const base = 24 + up * k
            const text = `${b.current ? 'mês atual' : b.label}: ${plus(b.net)}`
            return (
              <li key={i} tabIndex={0} aria-label={text + (b.future ? ' (projetado)' : '')} className={cn('group relative flex-1 rounded-sm outline-offset-[-2px]', b.current && 'bg-raised')}>
                <span aria-hidden className="absolute inset-x-0 h-px bg-border" style={{ top: base }} />
                <span aria-hidden className={cn('grow-x absolute left-1/2 w-6 -translate-x-1/2', b.net >= 0 ? 'rounded-t bg-grn' : 'rounded-b bg-red2', b.future && 'opacity-45')} style={{ height: h, top: b.net >= 0 ? base - h : base, animation: 'none' }} />
                {(b === hi || b.current) && b.net !== 0 && <span aria-hidden className="num absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-xs font-bold group-hover:invisible" style={{ top: b.net >= 0 ? base - h - 18 : base + h + 2 }}>{plus(b.net)}</span>}
                <span aria-hidden className={cn('absolute inset-x-0 bottom-0 text-center text-xs', b.current ? 'font-bold' : 'text-muted-foreground')}>{b.current ? 'agora' : b.label}</span>
                <span role="presentation" className="num pointer-events-none invisible absolute left-1/2 top-0 z-10 -translate-x-1/2 whitespace-nowrap rounded bg-foreground px-2 py-1 text-sm font-semibold text-background group-hover:visible group-focus-visible:visible">{(b.net >= 0 ? '+' : '') + fmtFull(b.net)}</span>
              </li>
            )
          })}
        </ol>
      </div>
    </Panel>
  )
}

/* patrocinador (gestão automática da diretoria) */
const STATUS_ICON: Record<string, LucideIcon> = { grn: ShieldCheck, gold: ShieldAlert, red: ShieldX }
const STATUS_TONE: Record<string, string> = { grn: 'text-grn', gold: 'text-gold', red: 'text-red2' }
function SponsorRow({ sp, master, payLabel }: { sp: any; master?: boolean; payLabel: (ym: number) => string }) {
  const st = sponsorStatus(sp)
  const SIcon = STATUS_ICON[st.tone] || ShieldCheck
  const dm = sp.demand ? demandStatus(sp) : null
  return (
    <div className="flex items-start gap-4 border-t py-2.5">
      <div className="min-w-0 flex-1">
        <div className={cn('truncate font-bold', master ? 'wide text-xl font-extrabold' : 'text-base')}>{sp.name}</div>
        <div className="text-sm text-muted-foreground">{master && 'Master, '}{sp.cat}, {sp.yearsLeft} ano{sp.yearsLeft !== 1 && 's'}, próxima cota {payLabel(sp.nextPayYM)}</div>
        {sp.demand && <div className="mt-0.5 text-sm">{sp.demand.label}{dm && <b className={cn('ml-1.5', STATUS_TONE[dm.tone])}>{dm.label}</b>}</div>}
      </div>
      <div className="shrink-0 text-right"><div className={cn('num font-bold', master ? 'wide text-xl font-extrabold' : 'text-base')}>{fmtMoney(sp.annual)}<span className="text-sm font-medium text-muted-foreground">/ano</span></div>
        <div className={cn('flex items-center justify-end gap-1 text-sm font-semibold', STATUS_TONE[st.tone])}><SIcon className="h-3.5 w-3.5" />{st.label}</div></div>
    </div>
  )
}

function MonthLine({ label, inflow, outflow, net, children }: { label: string; inflow: number; outflow: number; net: number; children?: React.ReactNode }) {
  return (
    <div className="border-t py-2">
      <div className="num flex items-baseline gap-3 text-sm">
        <span className="w-16 shrink-0 text-base font-bold capitalize">{label}</span>
        <span className="ml-auto text-muted-foreground">entrou {fmtMoney(inflow)}</span><span className="text-muted-foreground">saiu {fmtMoney(outflow)}</span>
        <b className={cn('w-[84px] shrink-0 text-right text-lg', tone(net))}>{plus(net)}</b>
      </div>
      {children}
    </div>
  )
}

function Line({ label, value, cls }: { label: string; value: string; cls?: string }) {
  return <div className="flex justify-between gap-3 text-sm"><span className="truncate text-muted-foreground">{label}</span><span className={cn('num shrink-0', cls)}>{value}</span></div>
}

export default function Financeiro() {
  const u = E.userTeam()
  const past = financePast(7)          // 6 meses anteriores + o mês atual
  const fc = financeForecast(7)        // mês atual + 6 meses à frente
  const ledger = (E.getState().finance || []).slice(-16).reverse()
  const sp = sponsorPortfolio() as any
  const split = prizeSplit()

  const recurringNet = fc.sponsor - fc.payroll - fc.staff
  const fwd = fc.months.filter(m => !m.current)              // os 6 meses à frente (o corrente já fechou)
  const horizonNet = fwd.reduce((a, m) => a + m.net, 0)
  const endCash = u.budget + horizonNet
  // runway: quantos meses o caixa aguenta se o resultado recorrente for negativo (0 = já esgotado)
  const runway = recurringNet < 0 ? Math.max(0, Math.floor(u.budget / -recurringNet)) : null

  // gráfico: 6 meses atrás + mês atual (meio) + 6 meses à frente = 13 barras
  const chart: Bar[] = [
    ...past.map(m => ({ label: m.label, net: m.net, future: false, current: m.current })),
    ...fwd.map(m => ({ label: m.label, net: m.net, future: true, current: false })),
  ]
  const hasHistory = past.some(m => m.count > 0)
  const vacancies = Math.max(0, sp.targetMinors - sp.minors.length)

  return (
    <>
      <PageHeader title="Financeiro" subtitle="De onde veio e para onde vai o dinheiro da organização"
        help="Acompanhe o que entrou e saiu do caixa nos últimos 6 meses e a projeção dos próximos 6 (patrocínio, premiações, folha, transferências, infra e diretoria). Patrocínios são pagos em cotas ANUAIS geridas pela diretoria: o valor acompanha ranking, estrelas e momento do time; premiações futuras são estimativas pelo seu ranking atual." />

      <div className="grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
        <div className="flex flex-col justify-between gap-5 rounded-lg bg-card p-5">
          <div><div className={cn('num wide text-5xl font-black', u.budget < 0 && 'text-red2')}><Tick value={u.budget}>{fmtMoney(u.budget)}</Tick></div><div className="mt-1 text-base text-muted-foreground">em caixa</div></div>
          <Figure size="sm" value={plus(recurringNet)} tone={tone(recurringNet)} label="resultado médio por mês" sub="patrocínio, folha e staff, sem premiações" />
          <Figure size="sm" value={plus(horizonNet)} tone={tone(horizonNet)} label="projeção para 6 meses" sub={<>caixa projetado: <b className={cn('num', endCash < 0 ? 'text-red2' : 'text-foreground')}>{fmtMoney(endCash)}</b></>} />
          <Figure size="sm" label="fôlego de caixa" value={runway == null ? 'Saudável' : runway === 0 ? 'Esgotado' : runway > 24 ? '24+ meses' : `${runway} ${runway === 1 ? 'mês' : 'meses'}`}
            tone={runway == null ? 'text-grn' : runway <= 3 ? 'text-red2' : runway <= 8 ? 'text-gold' : undefined}
            sub={runway == null ? 'operação se paga no mês' : runway === 0 ? 'caixa já no vermelho' : 'até o caixa zerar no ritmo atual'} />
        </div>
        <CashflowChart bars={chart} />
      </div>

      <Panel className="mt-4" title={<span className="flex items-center gap-2">Patrocinadores <HelpTip align="left" text="A diretoria fecha e renova os contratos (1 a 5 anos, pagamento anual). O valor das cotas acompanha ranking, estrelas e momento da equipe. Cada patrocinador tem uma DEMANDA própria (chegar a uma colocação, disputar Majors, contratar um jogador de um país/OV, manter um jogador…). Cumprir mantém ele satisfeito; falhar gera aviso e, se persistir, ele rescinde pagando só uma fração do restante." /></span>}
        right={<span className="num"><b className="text-foreground">{fmtMoney(sp.annualTotal)}</b>/ano, {fmtMoney(sp.monthlyAvg)}/mês</span>}>
        <div className="grid gap-x-8 md:grid-cols-2">
          {sp.master ? <SponsorRow sp={sp.master} master payLabel={sp.payMonthLabel} /> : <p className="border-t py-3 text-sm text-muted-foreground">Sem patrocinador master. A diretoria está buscando reposição.</p>}
          {sp.minors.map((m: any) => <SponsorRow key={m.id} sp={m} payLabel={sp.payMonthLabel} />)}
          {vacancies > 0 && <p className="border-t py-3 text-sm text-muted-foreground">{vacancies} vaga{vacancies > 1 && 's'} de patrocínio secundário aberta{vacancies > 1 && 's'}.</p>}
        </div>
      </Panel>

      <div className="mt-4 grid items-start gap-4 lg:grid-cols-2">
        <Panel title="Últimos meses" right={<HelpTip text="Movimentações reais já fechadas. A cada dia 1 o jogo fecha o mês (patrocínio, folha e staff); premiações, transferências e obras entram na data em que aconteceram." />}>
          {hasHistory ? past.slice().reverse().map(m => (
            <MonthLine key={m.ym} label={m.current ? 'agora' : m.label} inflow={m.inflow} outflow={m.outflow} net={m.net}>
              {Object.entries(m.cats as Record<string, number>).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 4).map(([k, v]) => <Line key={k} label={catLabel(k)} value={plus(v)} />)}
            </MonthLine>
          )) : <Empty>Ainda sem histórico. O primeiro fechamento acontece no dia 1º do próximo mês.</Empty>}
        </Panel>

        <Panel title="Próximos meses" right={<HelpTip text="Projeção do caixa. Cotas de patrocínio caem em meses específicos (aniversário de cada contrato). Saídas = folha + staff. Premiações são estimativas pelo seu ranking atual e os torneios agendados: resultados reais variam bastante." />}>
          {fc.months.filter(m => !m.current || m.prizeEst > 0 || m.sponsor > 0).map(m => (
            <MonthLine key={m.ym} label={m.label} inflow={m.sponsor + m.prizeEst} outflow={m.payroll + m.staff} net={m.net}>
              {m.sponsorEvents.map((ev: any, i: number) => <Line key={`s${i}`} label={`Cota ${ev.name}${ev.tier === 'master' ? ' (master)' : ''}`} value={`+${fmtMoney(ev.annual)}`} />)}
              {m.prizeEvents.map((ev: any, i: number) => <Line key={`p${i}`} label={`${ev.name} (estimativa)`} value={`~${fmtMoney(ev.est)}`} />)}
              {m.payroll > 0 && <Line label="Folha (jogadores)" value={`−${fmtMoney(m.payroll)}`} />}
              {m.staff > 0 && <Line label="Staff e operação" value={`−${fmtMoney(m.staff)}`} />}
              <Line label="Caixa projetado" value={fmtMoney(m.endCash)} cls={cn('font-bold', m.endCash < 0 && 'text-red2')} />
            </MonthLine>
          ))}
          <p className="mt-2 text-sm text-muted-foreground">Projeção assume renovação dos patrocínios. Bons resultados valorizam as cotas; sequências ruins podem custar um contrato.</p>
        </Panel>

        {split && split.players.length > 0 && (
          <Panel title={<span className="flex items-center gap-2">Divisão de premiação <HelpTip align="left" text="Prêmio total já conquistado em eventos e como ele foi repartido: cada jogador leva a % de premiação do contrato (teto coletivo 60%); do que sobra para a org, quem tem % de lucro no contrato recebe sua fatia. A coluna de lucro só aparece se algum jogador tiver essa cláusula." /></span>}>
            <div className="mb-3 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <Figure size="sm" value={fmtMoney(split.gross)} label="prêmio total" tone="text-gold" /><Figure size="sm" value={fmtMoney(split.orgNet)} label="org ficou com" /><Figure size="sm" value={fmtMoney(split.playersPrize)} label="premiação" />{split.hasProfit && <Figure size="sm" value={fmtMoney(split.playersProfit)} label="lucro" />}
            </div>
            <table className="num w-full text-sm">
              <thead><tr className="text-right text-xs text-muted-foreground [&>th]:py-1.5"><th className="text-left">Jogador</th><th>% prêmio</th><th>Ganho</th>{split.hasProfit && <><th>% lucro</th><th>Ganho</th></>}</tr></thead>
              <tbody>
                {split.players.map((pl: any, i: number) => (
                  <tr key={i} className="border-t text-right"><td className="py-1 text-left text-base font-semibold"><span className="flex items-center gap-2"><PlayerAvatar player={pl} size={28} />{pl.n} {flag(pl.nat)}</span></td>
                    <td>{pl.prizeShare}%</td><td className="font-semibold">{fmtMoney(pl.earnPrize)}</td>{split.hasProfit && <><td>{pl.profitShare}%</td><td className="font-semibold">{fmtMoney(pl.earnProfit)}</td></>}</tr>
                ))}
              </tbody>
            </table>
            {split.gross === 0 && <p className="mt-2 text-sm text-muted-foreground">Ainda sem premiação nesta campanha. Os percentuais acima são os do contrato de cada jogador.</p>}
          </Panel>
        )}

        <Panel title="Movimentações recentes">
          {ledger.length ? ledger.map((f: any, i: number) => {
            const Ic = CAT[f.cat]?.icon || Coins
            return (
              <div key={i} className="flex items-center gap-3 border-t py-1.5"><Ic className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
                <div className="min-w-0 flex-1"><div className="truncate text-sm font-semibold">{plain(f.note) || catLabel(f.cat)}</div><div className="text-xs text-muted-foreground">{catLabel(f.cat)}, {f.date}</div></div>
                <b className={cn('num shrink-0 text-base', f.dir === 'in' ? 'text-grn' : 'text-red2')}>{f.dir === 'in' ? '+' : '−'}{fmtMoney(f.amount)}</b></div>
            )
          }) : <Empty>Nenhuma movimentação registrada ainda.</Empty>}
        </Panel>
      </div>
    </>
  )
}

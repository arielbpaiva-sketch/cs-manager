import { E } from '@/store'
import { fmtMoney, fmtFull, financePast, financeForecast, sponsorPortfolio, sponsorStatus, demandStatus, prizeSplit, flag } from '@/engine'
import { PageHeader, HelpTip } from '@/components/game/primitives'
import { cn } from '@/lib/utils'
import {
  Wallet, TrendingUp, TrendingDown, Timer, ArrowDownRight, ArrowUpRight,
  Handshake, Trophy, Users, Wrench, Building2, Landmark, Coins, Receipt, ArrowRightLeft, Scissors,
  Crown, ShieldCheck, ShieldAlert, ShieldX, CalendarClock, Sticker, Target,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

/* metadados de cada categoria de movimentação */
const CAT: Record<string, { label: string; icon: LucideIcon }> = {
  patrocinio: { label: 'Patrocínio', icon: Handshake },
  premiacao: { label: 'Premiação', icon: Trophy },
  comercial: { label: 'Adesivos / comercial', icon: Sticker },
  folha: { label: 'Folha salarial', icon: Users },
  staff: { label: 'Staff & operação', icon: Building2 },
  multa: { label: 'Multas', icon: Receipt },
  transferencia: { label: 'Transferências', icon: ArrowRightLeft },
  rescisao: { label: 'Rescisões', icon: Scissors },
  infra: { label: 'Infraestrutura', icon: Wrench },
  diretoria: { label: 'Diretoria', icon: Landmark },
}
const catLabel = (k: string) => CAT[k]?.label || k
const catIcon = (k: string) => CAT[k]?.icon || Coins

function StatCard({ icon, label, value, tone, sub }: { icon: React.ReactNode; label: string; value: React.ReactNode; tone?: string; sub?: React.ReactNode }) {
  return (
    <div className="flex flex-col rounded-xl border border-border bg-card/70 p-3.5 shadow-sm">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        <span className="text-foreground/45">{icon}</span>{label}
      </div>
      <div className={cn('mt-1 font-mono-num text-xl font-bold leading-none', tone)}>{value}</div>
      {sub != null && <div className="mt-1 text-[11px] leading-snug text-muted-foreground">{sub}</div>}
    </div>
  )
}

/* barra de fluxo de caixa: 6 meses passados sólidos + mês atual (destaque) + 6 projetados (tracejados), baseline no zero */
function CashflowChart({ bars }: { bars: { label: string; net: number; future: boolean; current?: boolean }[] }) {
  const max = Math.max(1, ...bars.map(b => Math.abs(b.net)))
  return (
    <div className="rounded-xl border border-border bg-card/70 p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <b className="text-sm">Fluxo de caixa · resultado mensal</b>
        <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
          <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-grn" />entra</span>
          <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-red2" />sai</span>
          <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-sm border border-dashed border-foreground/50" />projeção</span>
        </div>
      </div>
      <div className="overflow-x-auto">
        <div className="flex min-w-[560px] items-stretch gap-1.5">
          {bars.map((b, i) => {
            const pos = b.net >= 0
            const h = Math.round((Math.abs(b.net) / max) * 46)
            return (
              <div key={i} className={cn('flex flex-1 flex-col items-center rounded-md pt-0.5', b.current && 'bg-primary/10 ring-1 ring-primary/40')} title={`${b.label}: ${b.net >= 0 ? '+' : ''}${fmtFull(b.net)}${b.future ? ' (projetado)' : b.current ? ' (mês atual)' : ''}`}>
                <div className="flex h-[46px] w-full flex-col justify-end px-0.5">
                  {pos && <div className={cn('w-full rounded-t-sm bg-grn', b.future && 'opacity-45 outline-dashed outline-1 outline-grn')} style={{ height: `${Math.max(h, b.net !== 0 ? 3 : 0)}px` }} />}
                </div>
                <div className="my-0.5 h-px w-full bg-border" />
                <div className="w-full px-0.5 h-[46px]">
                  {!pos && <div className={cn('w-full rounded-b-sm bg-red2', b.future && 'opacity-45 outline-dashed outline-1 outline-red2')} style={{ height: `${Math.max(h, b.net !== 0 ? 3 : 0)}px` }} />}
                </div>
                <span className={cn('mt-1 whitespace-nowrap text-[9px]', b.current ? 'font-bold text-primary' : b.future ? 'text-muted-foreground/70' : 'text-muted-foreground')}>{b.current ? 'agora' : b.label}</span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

/* cartão de um patrocinador (gestão automática da diretoria) */
const STATUS_ICON: Record<string, LucideIcon> = { grn: ShieldCheck, gold: ShieldAlert, red: ShieldX }
const STATUS_TONE: Record<string, string> = { grn: 'text-grn', gold: 'text-gold', red: 'text-red2' }
function SponsorRow({ sp, master, payLabel }: { sp: any; master?: boolean; payLabel: (ym: number) => string }) {
  const st = sponsorStatus(sp)
  const SIcon = STATUS_ICON[st.tone] || ShieldCheck
  const dm = sp.demand ? demandStatus(sp) : null
  return (
    <div className={cn('flex items-start gap-2.5 rounded-lg border p-2.5', master ? 'border-gold/40 bg-gold/[0.06]' : 'border-border bg-background/40')}>
      <div className={cn('mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border', master ? 'border-gold/40 text-gold' : 'border-border text-foreground/50')}>
        {master ? <Crown className="h-5 w-5" /> : <Handshake className="h-4 w-4" />}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <b className="truncate text-sm">{sp.name}</b>
          {master && <span className="rounded bg-gold/15 px-1 py-0.5 text-[8px] font-bold uppercase tracking-wide text-gold">Master</span>}
          <span className={cn('ml-auto flex shrink-0 items-center gap-0.5 text-[10px] font-semibold', STATUS_TONE[st.tone])}><SIcon className="h-2.5 w-2.5" />{st.label}</span>
        </div>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] text-muted-foreground">
          <span className="capitalize">{sp.cat}</span>
          <span className="flex items-center gap-0.5"><CalendarClock className="h-2.5 w-2.5" />{sp.yearsLeft} ano{sp.yearsLeft !== 1 ? 's' : ''} · próx. {payLabel(sp.nextPayYM)}</span>
          <span className="font-mono-num text-grn">{fmtMoney(sp.annual)}/ano</span>
        </div>
        {sp.demand && (
          <div className="mt-1 flex items-center gap-1.5 rounded-md border border-border bg-background/50 px-1.5 py-1 text-[10px]">
            <Target className="h-3 w-3 shrink-0 text-foreground/45" />
            <span className="min-w-0 flex-1 truncate text-foreground/80">{sp.demand.label}</span>
            {dm && <span className={cn('shrink-0 font-semibold', STATUS_TONE[dm.tone])}>{dm.label}</span>}
          </div>
        )}
      </div>
    </div>
  )
}

/* mini-chips das categorias que compõem um mês passado */
function CatChips({ cats }: { cats: Record<string, number> }) {
  const entries = Object.entries(cats).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 4)
  if (!entries.length) return null
  return (
    <div className="mt-1.5 flex flex-wrap gap-1">
      {entries.map(([k, v]) => {
        const Ic = catIcon(k)
        return (
          <span key={k} className="inline-flex items-center gap-1 rounded-md border border-border bg-background/50 px-1.5 py-0.5 text-[10px]">
            <Ic className="h-3 w-3 text-foreground/45" />
            <span className="text-muted-foreground">{catLabel(k)}</span>
            <span className={cn('font-mono-num', v >= 0 ? 'text-grn' : 'text-red2')}>{v >= 0 ? '+' : ''}{fmtMoney(v)}</span>
          </span>
        )
      })}
    </div>
  )
}

export default function Financeiro() {
  const u = E.userTeam()
  const past = financePast(7)          // 6 meses anteriores + o mês atual
  const fc = financeForecast(7)        // mês atual + 6 meses à frente
  const ledger = (E.getState().finance || []).slice(-16).reverse()
  const sp = sponsorPortfolio()
  const split = prizeSplit()

  const recurringNet = fc.sponsor - fc.payroll - fc.staff
  const fwd = fc.months.filter(m => !m.current)              // os 6 meses à frente (o corrente já fechou)
  const horizonNet = fwd.reduce((a, m) => a + m.net, 0)
  const endCash = u.budget + horizonNet
  // runway: quantos meses o caixa aguenta se o resultado recorrente for negativo (0 = já esgotado)
  const runway = recurringNet < 0 ? Math.max(0, Math.floor(u.budget / -recurringNet)) : null

  // gráfico: 6 meses atrás + mês atual (meio) + 6 meses à frente = 13 barras
  const chart = [
    ...past.map(m => ({ label: m.label, net: m.net, future: false, current: m.current })),
    ...fc.months.filter(m => !m.current).map(m => ({ label: m.label, net: m.net, future: true, current: false })),
  ]
  const hasHistory = past.some(m => m.count > 0)

  return (
    <>
      <PageHeader icon={<Wallet className="h-5 w-5" />} title="Financeiro" subtitle="De onde veio e para onde vai o dinheiro da organização"
        help="Acompanhe o que entrou e saiu do caixa nos últimos 6 meses e a projeção dos próximos 6 (patrocínio, premiações, folha, transferências, infra e diretoria). Patrocínios são pagos em cotas ANUAIS geridas pela diretoria — o valor acompanha ranking, estrelas e momento do time; premiações futuras são estimativas pelo seu ranking atual." />

      {/* ===== Cartões de resumo ===== */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard icon={<Wallet className="h-3.5 w-3.5" />} label="Caixa atual" value={fmtMoney(u.budget)} tone={u.budget < 0 ? 'text-red2' : 'text-grn'} />
        <StatCard icon={recurringNet >= 0 ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
          label="Resultado médio/mês" value={`${recurringNet >= 0 ? '+' : ''}${fmtMoney(recurringNet)}`} tone={recurringNet >= 0 ? 'text-grn' : 'text-red2'}
          sub="Patrocínio (média) − folha − staff, sem premiações" />
        <StatCard icon={<Coins className="h-3.5 w-3.5" />} label="Projeção 6 meses" value={`${horizonNet >= 0 ? '+' : ''}${fmtMoney(horizonNet)}`} tone={horizonNet >= 0 ? 'text-grn' : 'text-red2'}
          sub={<>Caixa projetado: <b className={cn('font-mono-num', endCash < 0 ? 'text-red2' : 'text-foreground/80')}>{fmtMoney(endCash)}</b></>} />
        <StatCard icon={<Timer className="h-3.5 w-3.5" />} label="Fôlego de caixa"
          value={runway == null ? 'Saudável' : runway === 0 ? 'Esgotado' : runway > 24 ? '24+ meses' : `${runway} ${runway === 1 ? 'mês' : 'meses'}`}
          tone={runway == null ? 'text-grn' : runway <= 3 ? 'text-red2' : runway <= 8 ? 'text-gold' : 'text-foreground'}
          sub={runway == null ? 'Operação se paga no mês' : runway === 0 ? 'Caixa já no vermelho' : 'Até o caixa zerar no ritmo atual'} />
      </div>

      {/* ===== Gráfico de fluxo ===== */}
      <div className="mt-3">
        <CashflowChart bars={chart} />
      </div>

      {/* ===== Patrocinadores ===== */}
      <div className="mt-3 rounded-xl border border-border bg-card/70 p-4 shadow-sm">
        <div className="mb-2 flex items-center gap-1.5">
          <Handshake className="h-4 w-4 text-foreground/45" />
          <b className="text-sm">Patrocinadores</b>
          <HelpTip text="A diretoria fecha e renova os contratos (1–5 anos, pagamento anual). O valor das cotas acompanha ranking, estrelas e momento da equipe. Cada patrocinador tem uma DEMANDA própria (chegar a uma colocação, disputar Majors, contratar um jogador de um país/OV, manter um jogador…). Cumprir mantém ele satisfeito; falhar gera aviso e, se persistir, ele rescinde pagando só uma fração do restante." />
          <span className="ml-auto text-[11px] text-muted-foreground">Total: <b className="font-mono-num text-grn">{fmtMoney(sp.annualTotal)}</b>/ano · <span className="font-mono-num">{fmtMoney(sp.monthlyAvg)}</span>/mês</span>
        </div>
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
          {sp.master
            ? <SponsorRow sp={sp.master} master payLabel={sp.payMonthLabel} />
            : <div className="flex items-center gap-2 rounded-lg border border-dashed border-gold/40 bg-gold/[0.04] p-2.5 text-xs text-muted-foreground"><Crown className="h-4 w-4 text-gold/60" />Sem patrocinador master — a diretoria está buscando reposição.</div>}
          {sp.minors.map((m: any) => <SponsorRow key={m.id} sp={m} payLabel={sp.payMonthLabel} />)}
          {Array.from({ length: Math.max(0, sp.targetMinors - sp.minors.length) }, (_, i) => (
            <div key={`empty-${i}`} className="flex items-center gap-2 rounded-lg border border-dashed border-border bg-background/20 p-2.5 text-[11px] text-muted-foreground/70"><Handshake className="h-4 w-4 opacity-40" />Vaga de patrocínio secundário aberta</div>
          ))}
        </div>
      </div>

      {/* ===== Passado x Futuro ===== */}
      <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2">
        {/* Últimos meses */}
        <div className="rounded-xl border border-border bg-card/70 p-4 shadow-sm">
          <div className="mb-2 flex items-center gap-1.5">
            <ArrowDownRight className="h-4 w-4 text-foreground/45" />
            <b className="text-sm">Últimos meses</b>
            <HelpTip text="Movimentações reais já fechadas. A cada dia 1 o jogo fecha o mês (patrocínio, folha e staff); premiações, transferências e obras entram na data em que aconteceram." />
          </div>
          {hasHistory ? (
            <div className="flex flex-col divide-y divide-border">
              {past.slice().reverse().map(m => (
                <div key={m.ym} className="py-2 first:pt-0 last:pb-0">
                  <div className="flex items-center gap-2">
                    <span className="w-14 shrink-0 text-xs font-semibold capitalize text-foreground/80">{m.label}{m.current && <span className="ml-1 text-[9px] text-primary">agora</span>}</span>
                    <span className="ml-auto flex items-center gap-1 font-mono-num text-xs text-grn"><ArrowUpRight className="h-3 w-3" />{fmtMoney(m.inflow)}</span>
                    <span className="flex items-center gap-1 font-mono-num text-xs text-red2"><ArrowDownRight className="h-3 w-3" />{fmtMoney(m.outflow)}</span>
                    <span className={cn('w-16 shrink-0 text-right font-mono-num text-sm font-bold', m.net >= 0 ? 'text-grn' : 'text-red2')}>{m.net >= 0 ? '+' : ''}{fmtMoney(m.net)}</span>
                  </div>
                  <CatChips cats={m.cats} />
                </div>
              ))}
            </div>
          ) : (
            <p className="py-6 text-center text-xs text-muted-foreground">Ainda sem histórico. O primeiro fechamento acontece no dia 1º do próximo mês.</p>
          )}
        </div>

        {/* Próximos meses */}
        <div className="rounded-xl border border-border bg-card/70 p-4 shadow-sm">
          <div className="mb-2 flex items-center gap-1.5">
            <ArrowUpRight className="h-4 w-4 text-foreground/45" />
            <b className="text-sm">Próximos meses</b>
            <HelpTip text="Projeção do caixa. Cotas de patrocínio caem em meses específicos (aniversário de cada contrato). Saídas = folha + staff. Premiações são estimativas pelo seu ranking atual e os torneios agendados — resultados reais variam bastante." />
          </div>
          <div className="flex flex-col divide-y divide-border">
            {fc.months.filter(m => !m.current || m.prizeEst > 0 || m.sponsor > 0).map(m => {
              const inflow = m.sponsor + m.prizeEst
              const outflow = m.payroll + m.staff
              return (
                <div key={m.ym} className="py-2 first:pt-0 last:pb-0">
                  <div className="flex items-center gap-2">
                    <span className="w-14 shrink-0 text-xs font-semibold capitalize text-foreground/80">{m.label}</span>
                    <span className="ml-auto flex items-center gap-1 font-mono-num text-xs text-grn"><ArrowUpRight className="h-3 w-3" />{fmtMoney(inflow)}</span>
                    <span className="flex items-center gap-1 font-mono-num text-xs text-red2"><ArrowDownRight className="h-3 w-3" />{fmtMoney(outflow)}</span>
                    <span className={cn('w-16 shrink-0 text-right font-mono-num text-sm font-bold', m.net >= 0 ? 'text-grn' : 'text-red2')}>{m.net >= 0 ? '+' : ''}{fmtMoney(m.net)}</span>
                  </div>
                  <div className="mt-0.5 flex items-center gap-2 text-[10px] text-muted-foreground">
                    <span>caixa projetado</span>
                    <span className={cn('font-mono-num', m.endCash < 0 ? 'text-red2' : 'text-foreground/70')}>{fmtMoney(m.endCash)}</span>
                  </div>
                  {m.sponsorEvents.map((ev: any, i: number) => (
                    <div key={`s${i}`} className="mt-1 flex items-center gap-1.5 text-[10px]">
                      <Handshake className="h-3 w-3 text-grn" />
                      <span className="truncate text-muted-foreground">Cota {ev.name}{ev.tier === 'master' ? ' (master)' : ''}</span>
                      <span className="ml-auto shrink-0 font-mono-num text-grn">+{fmtMoney(ev.annual)}</span>
                    </div>
                  ))}
                  {m.prizeEvents.map((ev: any, i: number) => (
                    <div key={`p${i}`} className="mt-1 flex items-center gap-1.5 text-[10px]">
                      <Trophy className="h-3 w-3 text-gold" />
                      <span className="truncate text-muted-foreground">{ev.name}</span>
                      <span className="ml-auto shrink-0 font-mono-num text-grn">~{fmtMoney(ev.est)}</span>
                    </div>
                  ))}
                  {m.payroll > 0 && (
                    <div className="mt-1 flex items-center gap-1.5 text-[10px]">
                      <Users className="h-3 w-3 text-red2/70" />
                      <span className="truncate text-muted-foreground">Folha (jogadores)</span>
                      <span className="ml-auto shrink-0 font-mono-num text-red2">−{fmtMoney(m.payroll)}</span>
                    </div>
                  )}
                  {m.staff > 0 && (
                    <div className="mt-1 flex items-center gap-1.5 text-[10px]">
                      <Building2 className="h-3 w-3 text-red2/70" />
                      <span className="truncate text-muted-foreground">Staff &amp; operação</span>
                      <span className="ml-auto shrink-0 font-mono-num text-red2">−{fmtMoney(m.staff)}</span>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
          <p className="mt-2 text-[10px] leading-snug text-muted-foreground">Projeção assume renovação dos patrocínios. Bons resultados valorizam as cotas; sequências ruins podem custar um contrato.</p>
        </div>
      </div>

      {/* ===== Divisão de premiação ===== */}
      {split && split.players.length > 0 && (
        <div className="mt-3 rounded-xl border border-border bg-card/70 p-4 shadow-sm">
          <div className="mb-2 flex items-center gap-1.5">
            <Trophy className="h-4 w-4 text-gold" />
            <b className="text-sm">Divisão de premiação</b>
            <HelpTip text="Prêmio total já conquistado em eventos e como ele foi repartido: cada jogador leva a % de premiação do contrato (teto coletivo 60%); do que sobra para a org, quem tem % de lucro no contrato recebe sua fatia. A coluna de lucro só aparece se algum jogador tiver essa cláusula." />
            <span className="ml-auto text-[11px] text-muted-foreground">Prêmio total: <b className="font-mono-num text-gold">{fmtMoney(split.gross)}</b></span>
          </div>
          {/* resumo do rateio */}
          <div className="mb-3 grid grid-cols-3 gap-2">
            <div className="rounded-lg border border-border bg-background/40 p-2">
              <div className="text-[10px] uppercase tracking-wide text-muted-foreground">Org ficou com</div>
              <div className="font-mono-num text-sm font-bold text-grn">{fmtMoney(split.orgNet)}</div>
            </div>
            <div className="rounded-lg border border-border bg-background/40 p-2">
              <div className="text-[10px] uppercase tracking-wide text-muted-foreground">Jogadores (premiação)</div>
              <div className="font-mono-num text-sm font-bold text-foreground/80">{fmtMoney(split.playersPrize)}</div>
            </div>
            <div className="rounded-lg border border-border bg-background/40 p-2">
              <div className="text-[10px] uppercase tracking-wide text-muted-foreground">Jogadores (lucro)</div>
              <div className="font-mono-num text-sm font-bold text-foreground/80">{split.hasProfit ? fmtMoney(split.playersProfit) : '—'}</div>
            </div>
          </div>
          {/* cabeçalho da tabela */}
          <div className="flex items-center gap-2 border-b border-border pb-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
            <span className="flex-1">Jogador</span>
            <span className="w-14 text-right">% prem.</span>
            <span className="w-20 text-right">Ganho prem.</span>
            {split.hasProfit && <><span className="w-14 text-right">% lucro</span><span className="w-20 text-right">Ganho lucro</span></>}
          </div>
          <div className="flex flex-col divide-y divide-border">
            {split.players.map((pl: any, i: number) => (
              <div key={i} className="flex items-center gap-2 py-1.5 text-xs">
                <span className="flex-1 truncate"><span className="mr-1">{flag(pl.nat)}</span>{pl.n}</span>
                <span className="w-14 text-right font-mono-num text-foreground/70">{pl.prizeShare}%</span>
                <span className="w-20 text-right font-mono-num text-grn">{pl.earnPrize > 0 ? fmtMoney(pl.earnPrize) : '—'}</span>
                {split.hasProfit && <>
                  <span className="w-14 text-right font-mono-num text-foreground/70">{pl.profitShare > 0 ? `${pl.profitShare}%` : '—'}</span>
                  <span className="w-20 text-right font-mono-num text-grn">{pl.earnProfit > 0 ? fmtMoney(pl.earnProfit) : '—'}</span>
                </>}
              </div>
            ))}
          </div>
          {split.gross === 0 && <p className="mt-2 text-[10px] text-muted-foreground">Ainda sem premiação nesta campanha — os percentuais acima são os do contrato de cada jogador.</p>}
        </div>
      )}

      {/* ===== Movimentações recentes ===== */}
      <div className="mt-3 rounded-xl border border-border bg-card/70 p-4 shadow-sm">
        <div className="mb-2 flex items-center gap-1.5">
          <Receipt className="h-4 w-4 text-foreground/45" />
          <b className="text-sm">Movimentações recentes</b>
        </div>
        {ledger.length ? (
          <div className="flex flex-col divide-y divide-border">
            {ledger.map((f: any, i: number) => {
              const Ic = catIcon(f.cat)
              return (
                <div key={i} className="flex items-center gap-2.5 py-1.5">
                  <div className={cn('flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border', f.dir === 'in' ? 'border-grn/30 bg-grn/10 text-grn' : 'border-red2/30 bg-red2/10 text-red2')}>
                    <Ic className="h-3.5 w-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-medium">{f.note || catLabel(f.cat)}</div>
                    <div className="text-[10px] text-muted-foreground">{catLabel(f.cat)} · {f.date}</div>
                  </div>
                  <span className={cn('shrink-0 font-mono-num text-sm font-bold', f.dir === 'in' ? 'text-grn' : 'text-red2')}>{f.dir === 'in' ? '+' : '−'}{fmtMoney(f.amount)}</span>
                </div>
              )
            })}
          </div>
        ) : (
          <p className="py-6 text-center text-xs text-muted-foreground">Nenhuma movimentação registrada ainda.</p>
        )}
      </div>
    </>
  )
}

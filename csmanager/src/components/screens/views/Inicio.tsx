import { useEffect } from 'react'
import { E } from '@/store'
import { fmtMoney, flag, teamStrength, computeChemistry, findNextStop, qualifies, stripTime, MONTHS, fmtDate, boardConfidence } from '@/engine'
import { Panel } from '@/components/game/Panel'
import { NewsBadge } from '@/components/game/news'
import { newsKind, NEWS_KIND } from '@/components/game/news-kind'
import { StatBar, Trend, HelpTip } from '@/components/game/primitives'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  Inbox, Landmark, BarChart3, Trophy, Calendar, Target, Ticket, Coins, Megaphone,
  Newspaper, Users, CircleCheck, TriangleAlert, Handshake, X, ChevronRight,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

type Cat = { Icon: LucideIcon; tone: string; bg: string; label: string }
const CAT: Record<string, Cat> = {
  convite: { Icon: Ticket, tone: 'text-primary', bg: 'bg-primary/15', label: 'Convite' },
  proposta: { Icon: Coins, tone: 'text-grn', bg: 'bg-[hsl(var(--grn))]/15', label: 'Proposta' },
  negociacao: { Icon: Handshake, tone: 'text-pur', bg: 'bg-[hsl(var(--pur))]/15', label: 'Negociação' },
  vestiario: { Icon: Megaphone, tone: 'text-red2', bg: 'bg-[hsl(var(--red))]/15', label: 'Vestiário' },
  serio: { Icon: Newspaper, tone: 'text-blu', bg: 'bg-[hsl(var(--blu))]/15', label: 'Imprensa' },
  torcida: { Icon: Users, tone: 'text-primary', bg: 'bg-primary/15', label: 'Torcida' },
  evento: { Icon: Trophy, tone: 'text-pur', bg: 'bg-[hsl(var(--pur))]/15', label: 'Evento' },
  bom: { Icon: CircleCheck, tone: 'text-grn', bg: 'bg-[hsl(var(--grn))]/15', label: 'Boa' },
  ruim: { Icon: TriangleAlert, tone: 'text-red2', bg: 'bg-[hsl(var(--red))]/15', label: 'Alerta' },
}

function Avatar({ cat }: { cat: Cat }) {
  return <div className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-lg', cat.bg)}><cat.Icon className={cn('h-[18px] w-[18px]', cat.tone)} /></div>
}
function Chip({ cat }: { cat: Cat }) {
  return <span className={cn('rounded px-1.5 py-px text-[10px] font-bold uppercase tracking-wider', cat.bg, cat.tone)}>{cat.label}</span>
}

const NEG_TXT: Record<string, string> = {
  clubPending: 'Aguardando a organização responder', playerPending: 'Aguardando o jogador',
  clubCountered: 'A organização fez contraproposta', clubAccepted: 'Organização liberou — proponha o contrato',
  playerCountered: 'O jogador pede mais',
}

/** Lembrete do que VOCÊ propôs (e o que estão pedindo). */
function negLine(n: any): string {
  if (n.stage === 'clubCountered') return `Sua oferta ${fmtMoney(n.fee)} · pedem ${fmtMoney(n.counterFee)}`
  if (n.stage === 'clubAccepted') return `Liberado por ${fmtMoney(n.acceptedFee || n.fee)} — falta o contrato`
  if (n.stage === 'clubPending') return `Sua oferta: ${fmtMoney(n.fee)}`
  if (n.terms) {
    const want = n.stage === 'playerCountered'
      ? ` · quer ${n.counterField === 'prize' ? `${n.counterValue}% premiação` : n.counterField === 'years' ? `${n.counterValue} anos` : `${fmtMoney(n.wantSalary)}/mês`}`
      : ''
    return `Sua proposta: ${fmtMoney(n.terms.salary)}/mês · ${n.terms.years}a${want}`
  }
  return ''
}

export default function Inicio({ onNav }: { onNav?: (v: string) => void }) {
  const u = E.userTeam()
  const G = E.getState()
  E.recalcRanking()
  useEffect(() => { E.markNewsSeen() })   // abriu a caixa de entrada → tudo passa a "visto"
  const next = findNextStop()
  const demands = u.roster.filter((p: any) => p.demandPending || p.wantsOut)
  const negs = (G.negotiations || []).filter((n: any) => !['failed', 'done'].includes(n.stage))
  const news = G.news.slice(0, 14)

  const top = G.world.slice(0, 8)
  const fixtures = G.calendar
    .filter((t: any) => t.date >= stripTime(G.date))
    .sort((a: any, b: any) => a.date - b.date)
    .slice(1, 6)

  const unread = (G.pendingInvite ? 1 : 0) + (G.pendingOffer ? 1 : 0) + demands.length + negs.length
    + news.filter((n: any) => n.detail).length

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_320px]">
      {/* ===== Inbox ===== */}
      <div className="min-w-0">
        <Panel className="!p-0 overflow-hidden">
          <div className="flex items-center gap-2 border-b border-border bg-background/40 px-4 py-2.5">
            <Inbox className="h-4 w-4 text-primary" />
            <span className="text-[13px] font-bold">Caixa de entrada</span>
            {unread > 0 && <span className="rounded-full bg-primary/20 px-2 py-px text-[11px] font-bold text-primary">{unread}</span>}
            <HelpTip align="left" text="Sua central de comando. Aqui cai tudo que pede atenção: convites de campeonato, propostas pelos seus jogadores, pedidos e crises no vestiário e as notícias do cenário. Ao lado fica o boletim do seu time (moral, química, forma). Comece sempre por aqui e use Avançar, no topo, para tocar o tempo." />
            {news.length > 0 && (
              <button onClick={() => E.clearNews()} className="ml-auto text-[11px] text-muted-foreground hover:text-foreground">limpar notícias</button>
            )}
          </div>

          <div className="divide-y divide-border">
            {/* Convite de torneio */}
            {G.pendingInvite && (() => {
              const cat = CAT.convite
              return (
                <div className="flex gap-3 border-l-[3px] border-l-primary bg-primary/[0.05] px-4 py-3">
                  <Avatar cat={cat} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                      <Chip cat={cat} />
                      <span className="ml-auto text-[11px] text-muted-foreground">confirmar até {fmtDate(new Date(G.pendingInvite.deadline))}</span>
                    </div>
                    <div className="mt-1 text-[15px] font-extrabold">{flag(G.pendingInvite.country)} {G.pendingInvite.tName}</div>
                    <div className="text-xs text-muted-foreground">{G.pendingInvite.city} · {G.pendingInvite.major ? 'MAJOR' : G.pendingInvite.tier === 3 ? 'Minor (tier 3)' : `Tier ${G.pendingInvite.tier}`}</div>
                    <div className="mt-2 flex gap-2">
                      <Button size="sm" onClick={() => E.respondInvite(true)}>Confirmar presença</Button>
                      <Button size="sm" variant="destructive" onClick={() => E.respondInvite(false)}>Recusar</Button>
                    </div>
                  </div>
                </div>
              )
            })()}

            {/* Proposta por jogador */}
            {G.pendingOffer && (() => {
              const cat = CAT.proposta
              return (
                <div className="flex gap-3 border-l-[3px] border-l-grn bg-[hsl(var(--grn))]/[0.05] px-4 py-3">
                  <Avatar cat={cat} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-grn" />
                      <Chip cat={cat} />
                      <span className="ml-auto text-[11px] text-muted-foreground">{G.pendingOffer.fromTeamName}</span>
                    </div>
                    <div className="mt-1 text-[15px] font-extrabold">{G.pendingOffer.fromTeamName} quer {G.pendingOffer.playerName}</div>
                    <div className="text-xs text-muted-foreground">OV {G.pendingOffer.ov} · oferta {fmtMoney(G.pendingOffer.fee)} · {fmtMoney(G.pendingOffer.salary)}/mês · {G.pendingOffer.years} anos</div>
                    {G.pendingOffer.wantsOut && <p className="mt-1 text-[12px] text-red2">Ele pediu pra sair — recusar aumenta a insatisfação.</p>}
                    <div className="mt-2 flex gap-2">
                      <Button size="sm" onClick={() => E.respondOffer(true)}>Aceitar {fmtMoney(G.pendingOffer.fee)}</Button>
                      <Button size="sm" variant="destructive" onClick={() => E.respondOffer(false)}>Recusar</Button>
                    </div>
                  </div>
                </div>
              )
            })()}

            {/* Negociações pendentes — ação direto do inbox */}
            {negs.map((n: any) => {
              const cat = CAT.negociacao
              const due = Math.max(0, Math.ceil((n.replyDate - G.date.getTime()) / 86400000))
              const actionable = n.stage === 'clubAccepted' || n.stage === 'clubCountered' || n.stage === 'playerCountered'
              return (
                <div key={'neg' + n.id} className="flex gap-3 border-l-[3px] border-l-pur bg-[hsl(var(--pur))]/[0.05] px-4 py-3">
                  <Avatar cat={cat} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-pur" />
                      <Chip cat={cat} />
                      <span className="ml-auto text-[11px] text-muted-foreground">{n.fromTeamName}</span>
                    </div>
                    <button onClick={() => E.openModal({ type: 'player', id: n.playerId, tab: 'geral' })} className="mt-1 block text-[14px] font-bold text-blu hover:underline">{flag(n.playerNat)} {n.playerName}</button>
                    <div className="text-xs text-muted-foreground">{NEG_TXT[n.stage] || n.stage}{(n.stage === 'clubPending' || n.stage === 'playerPending') ? ` · ~${due}d` : ''}</div>
                    <div className="text-[11px] text-muted-foreground">{negLine(n)}</div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {n.stage === 'clubAccepted' && <Button size="sm" onClick={() => E.openModal({ type: 'contract', playerId: n.playerId, fromTeamId: n.fromTeamId, negId: n.id })}>Propor contrato</Button>}
                      {n.stage === 'clubCountered' && <>
                        <Button size="sm" onClick={() => E.acceptClubCounter(n.id)}>Aceitar {fmtMoney(n.counterFee)}</Button>
                        <Button size="sm" variant="secondary" onClick={() => E.openModal({ type: 'clubOffer', playerId: n.playerId, teamId: n.fromTeamId, negId: n.id })}>Renegociar</Button>
                      </>}
                      {n.stage === 'playerCountered' && <>
                        <Button size="sm" onClick={() => E.acceptPlayerCounter(n.id)}>Aceitar {n.counterField === 'prize' ? `${n.counterValue}% premiação` : n.counterField === 'years' ? `${n.counterValue} anos` : `${fmtMoney(n.wantSalary)}/mês`}</Button>
                        <Button size="sm" variant="secondary" onClick={() => E.openModal({ type: 'contract', playerId: n.playerId, fromTeamId: n.fromTeamId, negId: n.id })}>Renegociar</Button>
                      </>}
                      {actionable
                        ? <Button size="sm" variant="ghost" className="text-red2 hover:text-red2" onClick={() => E.withdrawNegotiation(n.id)}>Desistir</Button>
                        : <Button size="sm" variant="secondary" onClick={() => onNav?.('mercado')}>Ver no mercado <ChevronRight className="ml-1 h-3.5 w-3.5" /></Button>}
                    </div>
                  </div>
                </div>
              )
            })}

            {/* Pendências de vestiário */}
            {demands.map((p: any) => {
              const cat = CAT.vestiario
              return (
                <div key={p.id} className="flex gap-3 border-l-[3px] border-l-red2 bg-[hsl(var(--red))]/[0.04] px-4 py-3">
                  <Avatar cat={cat} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-red2" />
                      <Chip cat={cat} />
                      <button onClick={() => E.openModal({ type: 'player', id: p.id, tab: 'geral' })} className="ml-auto text-[11px] text-muted-foreground hover:text-foreground">{flag(p.nat)} {p.n}{p.wantsOut && ' · quer sair'} ›</button>
                    </div>
                    <div className="mt-1 text-[13px]">{p.demandPending?.txt || `${p.n} está insatisfeito e quer sair.`}</div>
                    {p.demandPending && (
                      <div className="mt-2 flex gap-2">
                        <Button size="sm" onClick={() => E.resolveDemand(p.id, true)}>Atender</Button>
                        <Button size="sm" variant="destructive" onClick={() => E.resolveDemand(p.id, false)}>Negar</Button>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}

            {/* Notícias / mídia — clicáveis + dispensáveis */}
            {news.map((n: any) => {
              const meta = NEWS_KIND[newsKind(n.who, n.type)]
              return (
                <div
                  key={n.id}
                  onClick={() => n.detail && E.openModal({ type: 'news', id: n.id })}
                  className={cn('group flex gap-3 px-4 py-2.5', n.detail && 'cursor-pointer hover:bg-secondary/40')}
                >
                  <NewsBadge n={n} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      {!n.seen && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary animate-pulse" />}
                      <span className="shrink-0 rounded bg-foreground/[0.07] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-muted-foreground">{meta.label}</span>
                      <span className="truncate text-[11px] text-muted-foreground">{n.who}</span>
                      <span className="ml-auto shrink-0 text-[11px] text-muted-foreground">{n.date}</span>
                      <button
                        onClick={e => { e.stopPropagation(); E.dismissNews(n.id) }}
                        aria-label="Dispensar"
                        className="shrink-0 rounded p-0.5 text-muted-foreground/50 transition hover:bg-foreground/10 hover:text-foreground sm:opacity-0 sm:group-hover:opacity-100"
                      ><X className="h-3.5 w-3.5" /></button>
                    </div>
                    <div className="mt-0.5 text-[13px] font-semibold leading-snug">{n.txt}</div>
                    {n.detail && <p className="mt-0.5 line-clamp-2 text-[12px] text-muted-foreground">{n.detail.split('\n').filter(Boolean)[0]} <span className="whitespace-nowrap text-primary">› abrir</span></p>}
                  </div>
                </div>
              )
            })}

            {news.length === 0 && !demands.length && !negs.length && !G.pendingInvite && !G.pendingOffer && (
              <p className="px-4 py-6 text-center text-sm text-muted-foreground">Caixa de entrada vazia.</p>
            )}
          </div>
        </Panel>
      </div>

      {/* ===== Right rail ===== */}
      <div className="space-y-4">
        {/* Confiança da diretoria */}
        {(() => {
          const bc = boardConfidence(u)
          const tone = bc.value >= 80 ? 'hsl(var(--grn))' : bc.value >= 60 ? 'hsl(var(--primary))' : bc.value >= 40 ? 'hsl(var(--primary))' : 'hsl(var(--red))'
          const txt = bc.value >= 60 ? 'text-grn' : bc.value >= 40 ? 'text-primary' : 'text-red2'
          return (
            <Panel className="mb-0">
              <RailHeader Icon={Landmark}>Confiança da diretoria</RailHeader>
              <div className="mb-1 flex items-baseline justify-between">
                <span className={cn('text-sm font-bold', txt)}>{bc.label}</span>
                <span className="font-mono-num text-lg font-extrabold" style={{ color: tone }}>{bc.value}</span>
              </div>
              <div className="h-[7px] w-full overflow-hidden rounded-full bg-foreground/10">
                <div className="h-full rounded-full transition-all" style={{ width: `${bc.value}%`, background: tone }} />
              </div>
              <div className="mt-2 flex items-center gap-2 rounded-lg bg-background/40 px-2.5 py-1.5">
                <Target className="h-4 w-4 shrink-0 text-primary" />
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Objetivo da temporada</div>
                  <div className="text-[13px] font-semibold">{bc.objective}</div>
                </div>
              </div>
            </Panel>
          )
        })()}

        {next && (
          <Panel className="mb-0">
            <RailHeader Icon={Target}>Próximo evento</RailHeader>
            <div className="text-sm font-bold">{next.name}</div>
            <div className="mt-0.5 text-xs text-muted-foreground">{flag(next.country)} {next.city} · {next.date.getDate()} {MONTHS[next.date.getMonth()]} · {fmtMoney(next.prize)}</div>
            <div className="mt-2">
              {(() => {
                const confirmed = next.field ? next.field.includes(u.id) : (next.invites ? next.invites.some((iv: any) => iv.teamId === u.id && iv.status === 'confirmed') : null)
                const invited = next.invites ? next.invites.some((iv: any) => iv.teamId === u.id && iv.status !== 'declined') : null
                if (confirmed) return <span className="inline-block rounded-full bg-[hsl(var(--grn))]/15 px-2 py-1 text-xs font-semibold text-grn">Presença confirmada</span>
                if (invited) return <span className="inline-block rounded-full bg-primary/15 px-2 py-1 text-xs font-semibold text-primary">Convidado · responda o convite</span>
                if (next.invites) return <span className="inline-block rounded-full bg-[hsl(var(--red))]/15 px-2 py-1 text-xs font-semibold text-red2">Fora deste evento</span>
                return <span className="inline-block rounded-full bg-muted/40 px-2 py-1 text-xs font-semibold text-muted-foreground">Convites abrem ~60 dias antes</span>
              })()}
            </div>
          </Panel>
        )}

        <Panel className="mb-0">
          <RailHeader Icon={BarChart3}>Relatório da org</RailHeader>
          <ReportBar label="Moral" value={u.morale} />
          <ReportBar label="Química" value={computeChemistry(u)} />
          <ReportBar label="Força" value={Math.round(teamStrength(u))} />
        </Panel>

        <Panel className="mb-0">
          <button onClick={() => onNav?.('rank')} className="mb-2 flex w-full items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground">
            <Trophy className="h-3.5 w-3.5" /> Valve Ranking <span className="ml-auto flex items-center text-primary">ver tudo <ChevronRight className="h-3.5 w-3.5" /></span>
          </button>
          <div className="space-y-px">
            {top.map((t: any) => (
              <div key={t.id} className={cn('flex items-center gap-2 rounded px-1.5 py-1 text-[13px]', t.isUser && 'bg-primary/10')}>
                <span className="w-5 text-right font-mono-num text-muted-foreground">{t.rank}</span>
                <span className="truncate">{flag(t.country)} {t.name}</span>
                <span className="ml-auto font-mono-num font-semibold text-primary">{t.points}</span>
              </div>
            ))}
          </div>
        </Panel>

        <Panel className="mb-0">
          <button onClick={() => onNav?.('calendario')} className="mb-2 flex w-full items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground">
            <Calendar className="h-3.5 w-3.5" /> Próximas partidas <span className="ml-auto flex items-center text-primary">calendário <ChevronRight className="h-3.5 w-3.5" /></span>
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

function RailHeader({ Icon, children }: { Icon: LucideIcon; children: React.ReactNode }) {
  return (
    <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
      <Icon className="h-3.5 w-3.5" /> {children}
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

import { useMemo, useState } from 'react'
import { useGame, E } from '@/store'
import {
  fmtMoney, fmtFull, flag, findPlayerById, findTeamById, clubAsking, renewAsk, sellQuote, releaseFee, ovDisplay,
} from '@/engine'
import PlayerCard from '@/components/game/PlayerCard'
import { OvBadge, RoleTag, HelpTip } from '@/components/game/primitives'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ClipboardList, Check } from 'lucide-react'
import { cn } from '@/lib/utils'

function Overlay({ children, onClose, wide }: { children: React.ReactNode; onClose: () => void; wide?: boolean }) {
  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/70 p-4 animate-in-fade" onClick={onClose}>
      <div className={wide ? 'w-full max-w-[1180px] animate-pop' : 'w-full max-w-[520px] animate-pop'} onClick={e => e.stopPropagation()}>
        {children}
      </div>
    </div>
  )
}

function Box({ children }: { children: React.ReactNode }) {
  return <div className="max-h-[90vh] overflow-auto rounded-xl border border-border bg-card shadow-2xl">{children}</div>
}

/** Shared player identity header for transfer/renew/sell modals. */
function PlayerHeader({ p, sub, help }: { p: any; sub?: React.ReactNode; help?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 border-b border-border bg-background/40 px-5 py-3.5">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-lg font-extrabold text-primary">
        {p.n.slice(0, 2).toUpperCase()}
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-lg font-extrabold leading-none">{flag(p.nat)} {p.n}</span>
          <span className="text-xs text-muted-foreground">{p.age}a</span>
        </div>
        <div className="mt-1 flex flex-wrap gap-1">{p.roles.map((r: string) => <RoleTag key={r} role={r} />)}</div>
      </div>
      <div className="ml-auto flex flex-col items-end gap-0.5">
        <div className="flex items-center gap-1.5">
          {help && <HelpTip text={help} />}
          <OvBadge value={ovDisplay(p)} />
        </div>
        {sub && <span className="text-[11px] text-muted-foreground">{sub}</span>}
      </div>
    </div>
  )
}

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <div>
      <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</label>
      {children}
      {hint && <p className="mt-0.5 text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  )
}

function Foot({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-wrap gap-2 border-t border-border px-5 py-3.5">{children}</div>
}

/** Campo de dinheiro com separador de milhar (pt-BR) aplicado ao vivo, enquanto digita.
    Canoniza o texto no próprio evento (tira zero à esquerda mesmo quando o número não muda). */
function MoneyInput({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <Input
      type="text"
      inputMode="numeric"
      value={value ? value.toLocaleString('pt-BR') : ''}
      onChange={e => { const d = e.target.value.replace(/\D/g, ''); const n = d ? parseInt(d, 10) : 0; onChange(n); e.target.value = n ? n.toLocaleString('pt-BR') : '' }}
    />
  )
}

/** Campo numérico inteiro (%, anos). type=text p/ o React não deixar zero fantasma grudado. */
function NumInput({ value, onChange, min, max }: { value: number; onChange: (n: number) => void; min?: number; max?: number }) {
  return (
    <Input
      type="text"
      inputMode="numeric"
      value={String(value)}
      onChange={e => {
        const d = e.target.value.replace(/\D/g, '')
        let n = d === '' ? (min ?? 0) : parseInt(d, 10)
        if (max != null && n > max) n = max
        if (min != null && n < min) n = min
        onChange(n)
        e.target.value = String(n)   // canoniza já (remove zero à esquerda mesmo se o número não mudou)
      }}
    />
  )
}

export default function ModalHost() {
  const { modal, G } = useGame()
  if (G?.pendingEvent) return <EventModal />
  if (!modal) return null

  switch (modal.type) {
    case 'player': { const p = findPlayerById(modal.id); if (!p) return null
      return <Overlay wide onClose={() => E.closeModal()}><PlayerCard player={p} initialTab={modal.tab} /></Overlay> }
    case 'news': return <NewsModal id={modal.id} />
    case 'renew': return <RenewModal playerId={modal.playerId} />
    case 'clubOffer': return <ClubOfferModal playerId={modal.playerId} teamId={modal.teamId} negId={modal.negId} />
    case 'contract': return <ContractModal playerId={modal.playerId} fromTeamId={modal.fromTeamId} negId={modal.negId} />
    case 'sell': return <SellModal playerId={modal.playerId} />
    case 'release': return <ReleaseModal playerId={modal.playerId} />
    case 'lineup': return <LineupModal />
    default: return null
  }
}

function LineupModal() {
  const G = E.getState()
  const t = G.matchToday?.tournament
  const u = E.userTeam()
  const avail = u.roster.filter((p: any) => p.injuredDays <= 0)
  const injured = u.roster.filter((p: any) => p.injuredDays > 0)
  const enough = avail.length >= 5
  const def = avail.filter((p: any) => !p.benched).slice(0, 5).map((p: any) => p.id)
  const [sel, setSel] = useState<number[]>(enough ? (def.length === 5 ? def : avail.slice(0, 5).map((p: any) => p.id)) : [])
  if (!t) return null
  const toggle = (id: number) => setSel(s => s.includes(id) ? s.filter(x => x !== id) : (s.length >= 5 ? s : [...s, id]))
  const fmt = t.major ? 'MAJOR' : t.tier === 3 ? 'Minor (tier 3)' : `Tier ${t.tier}`
  return (
    <Overlay onClose={() => E.closeModal()}>
      <Box>
        <div className="border-b border-border bg-background/40 px-5 py-3.5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-primary"><ClipboardList className="mr-1.5 inline h-3.5 w-3.5" /> Registro de line-up</div>
          <div className="text-lg font-extrabold">{flag(t.country)} {t.name}</div>
          <div className="text-xs text-muted-foreground">{t.city} · {fmt} · registre os 5 jogadores que disputarão este torneio</div>
        </div>
        {!enough ? (
          <div className="px-5 py-4">
            <p className="rounded-lg border border-red2/40 bg-red2/10 px-3 py-2 text-[13px]">
              Você tem apenas <b>{avail.length}</b> jogador(es) disponível(is). É preciso registrar <b>5</b> — sem isso você é <b>eliminado automaticamente</b> deste torneio.
            </p>
            <p className="mt-2 text-[12px] text-muted-foreground">Feche e contrate reforços na janela para completar o elenco, ou aceite a eliminação.</p>
          </div>
        ) : (
          <div className="px-5 py-3">
            <div className="mb-2 text-[12px] text-muted-foreground">Selecionados <b className={sel.length === 5 ? 'text-grn' : 'text-primary'}>{sel.length}</b>/5</div>
            <div className="space-y-1">
              {avail.map((p: any) => {
                const on = sel.includes(p.id)
                return (
                  <button key={p.id} onClick={() => toggle(p.id)} className={cn('flex w-full items-center gap-3 rounded-lg border px-3 py-2 text-left transition', on ? 'border-primary bg-primary/10' : 'border-border bg-background/40 hover:border-primary/40')}>
                    <span className={cn('flex h-5 w-5 shrink-0 items-center justify-center rounded border text-[11px] font-bold', on ? 'border-primary bg-primary text-primary-foreground' : 'border-border')}>{on ? <Check className="h-3.5 w-3.5" /> : null}</span>
                    <span className="font-semibold">{flag(p.nat)} {p.n}</span>
                    <span className="flex gap-1">{p.roles.map((r: string) => <RoleTag key={r} role={r} />)}</span>
                    <span className="ml-auto"><OvBadge value={ovDisplay(p)} /></span>
                  </button>
                )
              })}
            </div>
            {injured.length > 0 && <p className="mt-2 text-[11px] text-muted-foreground">Indisponíveis (lesão): {injured.map((p: any) => p.n).join(', ')}</p>}
          </div>
        )}
        <Foot>
          {enough
            ? <Button className="flex-1" disabled={sel.length !== 5} onClick={() => E.confirmTournamentLineup(sel)}>Confirmar line-up e jogar</Button>
            : <Button variant="destructive" className="flex-1" onClick={() => E.forfeitCurrentTournament()}>Aceitar eliminação</Button>}
          <Button variant="ghost" onClick={() => E.closeModal()}>Voltar</Button>
        </Foot>
      </Box>
    </Overlay>
  )
}

function EventModal() {
  const ev = E.getState().pendingEvent
  return (
    <Overlay onClose={() => {}}>
      <Box>
        <div className="p-5">
          <h2 className="mb-2 text-xl font-extrabold">{ev.title}</h2>
          <p className="text-[14px] text-muted-foreground">{ev.text}</p>
        </div>
        <Foot>
          {ev.choices.map((c: any, i: number) => (
            <Button key={i} variant={i === 0 ? 'default' : 'secondary'} className={i === 0 ? 'flex-1' : ''} onClick={() => E.resolveEvent(i)}>{c.t}</Button>
          ))}
        </Foot>
      </Box>
    </Overlay>
  )
}

function NewsModal({ id }: { id: number }) {
  const n = E.getState().news.find((x: any) => x.id === id)
  if (!n) return null
  return (
    <Overlay onClose={() => E.closeModal()}>
      <Box>
        <div className="p-5">
          <div className="mb-1 text-[11px] uppercase tracking-wider text-muted-foreground">{n.who} · {n.date}</div>
          <h2 className="mb-3 text-lg font-bold">{n.txt}</h2>
          <div className="whitespace-pre-line text-[13px] leading-relaxed">{n.detail || 'Sem mais detalhes.'}</div>
        </div>
        <Foot>
          {n.action?.type === 'reoffer'
            ? <><Button className="flex-1" onClick={() => E.reopenContractOffer(n.action.negId)}>Fazer nova oferta</Button>
                <Button variant="secondary" onClick={() => E.closeModal()}>Fechar</Button></>
            : <Button variant="secondary" className="ml-auto" onClick={() => E.closeModal()}>Fechar</Button>}
        </Foot>
      </Box>
    </Overlay>
  )
}

function Summary({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <div className="rounded-lg border border-primary/30 bg-primary/[0.07] px-3 py-2.5 text-[13px]">
      {rows.map(([k, v], i) => (
        <div key={i} className="flex justify-between py-0.5">
          <span className="text-muted-foreground">{k}</span><b className="font-mono-num">{v}</b>
        </div>
      ))}
    </div>
  )
}

function RenewModal({ playerId }: { playerId: number }) {
  const p = E.userTeam().roster.find((x: any) => x.id == playerId)
  if (!p) return null
  const ask = renewAsk(p)
  const [years, setYears] = useState(3)
  const [y1, setY1] = useState(Math.max(p.salary, ask))
  const [step, setStep] = useState(Math.round(ask * 0.12 / 1000) * 1000)
  const [buyout, setBuyout] = useState(p.buyout || p.value * 3)
  const sched = Array.from({ length: years }, (_, i) => y1 + step * i)
  const total = sched.reduce((a, b) => a + b * 12, 0)
  const avg = sched.reduce((a, b) => a + b, 0) / sched.length
  const ok = avg >= ask * 0.88
  return (
    <Overlay onClose={() => E.closeModal()}>
      <Box>
        <PlayerHeader p={p} sub={`espera ~${fmtMoney(ask)}/mês`} />
        <div className="space-y-3 p-5">
          <p className="text-[13px] text-muted-foreground">Contrato atual: <b>{fmtMoney(p.salary)}/mês</b> · {p.contract} ano(s) restantes{p.ego > 70 && ' · ego elevado'}{p.recentForm > 0.3 && ' · vindo de bons campeonatos'}.</p>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Duração (anos)"><NumInput value={years} onChange={setYears} min={1} max={4} /></Field>
            <Field label="Salário ano 1 ($/mês)"><MoneyInput value={y1} onChange={setY1} /></Field>
            <Field label="Progressão/ano (+$/mês)"><MoneyInput value={step} onChange={setStep} /></Field>
            <Field label="Cláusula (buyout)"><MoneyInput value={buyout} onChange={setBuyout} /></Field>
          </div>
          <Summary rows={[
            ['Progressão', sched.map((s, i) => `A${i + 1} ${fmtMoney(s)}`).join(' · ')],
            ['Custo total estimado', fmtMoney(total)],
            ['Aceite provável', ok ? 'sim' : 'média abaixo do pedido'],
          ]} />
        </div>
        <Foot>
          <Button variant="secondary" onClick={() => E.closeModal()}>Cancelar</Button>
          <Button className="flex-1" onClick={() => E.submitRenew(p.id, years, y1, step, buyout)}>Oferecer renovação</Button>
        </Foot>
      </Box>
    </Overlay>
  )
}

function ClubOfferModal({ playerId, teamId, negId }: { playerId: number; teamId: number; negId?: number | null }) {
  const player = findPlayerById(playerId)
  const team = findTeamById(teamId)
  const u = E.userTeam()
  const neg = negId != null ? E.getNegotiation(negId) : null
  const ask = clubAsking(team, player)
  const [fee, setFee] = useState(neg && neg.counterFee ? neg.counterFee : (ask.star ? player.buyout : ask.price))
  return (
    <Overlay onClose={() => E.closeModal()}>
      <Box>
        <PlayerHeader p={player} sub={`cláusula ${fmtMoney(player.buyout)}`} />
        <div className="space-y-3 p-5">
          {neg && neg.counterFee
            ? <p className="text-[13px]"><b className="text-primary">Renegociando</b> com <b>{team.name}</b>. Sua última oferta foi <b>{fmtFull(neg.fee)}</b>; eles pediram <b>{fmtFull(neg.counterFee)}</b>. Faça uma nova proposta.</p>
            : <p className="text-[13px] text-muted-foreground">
                Vendedor: <b>{team.name}</b> (caixa {fmtFull(team.budget)}).{' '}
                {ask.star ? <span className="text-red2">Considerado inegociável — só libera pela cláusula.</span> : <>Pede em torno de <b>{fmtFull(ask.price)}</b>{player.frustration > 55 && ' (jogador insatisfeito, pode sair por menos)'}.</>}
              </p>}
          <Field label="Valor da sua proposta ($)" hint="A resposta da organização leva 1–2 dias."><MoneyInput value={fee} onChange={setFee} /></Field>
          <Summary rows={[['Seu caixa', fmtFull(u.budget)], ['Cláusula (liberação imediata)', fmtFull(player.buyout)]]} />
        </div>
        <Foot>
          <Button variant="secondary" onClick={() => E.closeModal()}>Cancelar</Button>
          <Button variant="secondary" disabled={u.budget < player.buyout} onClick={() => E.submitClubOffer(player, team, player.buyout, true, negId ?? null)}>Pagar cláusula</Button>
          <Button className="flex-1" onClick={() => { if (u.budget < fee * 0.5) { E.toast('Proposta acima do seu caixa.'); return } E.submitClubOffer(player, team, Math.max(0, fee), false, negId ?? null) }}>{neg ? 'Enviar nova proposta' : 'Enviar proposta'}</Button>
        </Foot>
      </Box>
    </Overlay>
  )
}

function ContractModal({ playerId, fromTeamId, negId }: { playerId: number; fromTeamId: number | null; negId: number | null }) {
  const player = findPlayerById(playerId)
  if (!player) return null
  const u = E.userTeam()
  const isFA = fromTeamId == null
  const fromTeam = fromTeamId != null ? findTeamById(fromTeamId) : null
  const signing = isFA ? Math.round(player.value * 0.25) : 0
  const ideal = useMemo(() => E.contractIdeal(player, u, fromTeam), [playerId])   // campos abrem no ideal do jogador
  const [f, setF] = useState<any>(() => ({ ...ideal }))                    // valores em edição
  const [patience, setPatience] = useState(() => E.contractPatience(player)) // energia da negociação (interna)
  const [lastScore, setLastScore] = useState<number | null>(null)          // valor do pacote na rodada anterior
  const [feedback, setFeedback] = useState('')
  const setK = (k: string) => (v: number) => setF((s: any) => ({ ...s, [k]: v }))
  const submit = () => {
    const res: any = E.evalOffer(player, f, patience, lastScore, u, fromTeam)
    if (res.outcome === 'accept') { E.acceptContractDeal(playerId, fromTeamId, negId, f); return }
    if (res.outcome === 'walk') { E.abandonContract(playerId, negId, res.reason); return }
    setF(res.display); setFeedback(res.feedback); setPatience(res.patience); setLastScore(res.score)
  }
  // humor é uma ESTIMATIVA (banda grosseira, com viés por jogador) — sem número exato
  const mood = E.contractMoodEstimate(player, f, u, fromTeam)
  const mColor = mood.band >= 3 ? 'hsl(var(--grn))' : mood.band === 2 ? 'hsl(var(--gold))' : 'hsl(var(--red))'
  return (
    <Overlay onClose={() => E.closeModal()}>
      <Box>
        <PlayerHeader p={player} sub={isFA ? `luvas ${fmtFull(signing)}` : findTeamById(fromTeamId!)!.name}
          help={isFA
            ? <>Agente livre. Os campos abrem no <b>ideal dele</b>. Ele avalia o <b>pacote inteiro</b> — dá pra baixar num campo se compensar em outro. Mas <b>evolua a cada rodada</b>: empacar ou insistir na pechincha esgota a paciência dele, e ele pode desistir.</>
            : <><b>{findTeamById(fromTeamId!)!.name}</b> liberou o jogador. Os campos abrem no <b>ideal dele</b> — negocie o <b>pacote</b>, compensando entre os campos, sem empacar em cima da mesma oferta.</>} />
        <div className="space-y-3 p-5">
          <div>
            <div className="mb-1 flex items-center justify-between text-[11px]">
              <span className="font-semibold uppercase tracking-wider text-muted-foreground" title="Leitura do empresário — é uma estimativa, não uma certeza.">Leitura do empresário</span>
              <b className="font-mono-num" style={{ color: mColor }}>{mood.label}</b>
            </div>
            <div className="flex gap-1">
              {[0, 1, 2, 3, 4].map(i => (
                <div key={i} className="h-1.5 flex-1 rounded-full transition-all" style={{ background: i <= mood.band ? mColor : 'hsl(var(--border))' }} />
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Salário mensal ($)"><MoneyInput value={f.salary} onChange={setK('salary')} /></Field>
            <Field label="Duração (anos)"><NumInput value={f.years} onChange={setK('years')} min={1} max={4} /></Field>
            <Field label="% Premiação"><NumInput value={f.prize} onChange={setK('prize')} max={100} /></Field>
            <Field label="% Lucro da org"><NumInput value={f.profit} onChange={setK('profit')} max={100} /></Field>
            <Field label="Multa rescisória ($)"><MoneyInput value={f.multa} onChange={setK('multa')} /></Field>
            <Field label="Buyout ($)"><MoneyInput value={f.buyout} onChange={setK('buyout')} /></Field>
          </div>
          {feedback && <div className="rounded-lg border border-gold/40 bg-gold/[0.08] px-3 py-2 text-[13px]">💬 {feedback}</div>}
          <Summary rows={[
            ['Custo anual (salário)', fmtFull(f.salary * 12)],
            ['Custo total + luvas', fmtFull(f.salary * 12 * f.years + signing)],
            ['Seu caixa', fmtFull(u.budget)],
          ]} />
        </div>
        <Foot>
          <Button variant="secondary" onClick={() => E.closeModal()}>Desistir</Button>
          <Button className="flex-1" onClick={submit}>{lastScore != null ? 'Responder' : 'Enviar proposta'}</Button>
        </Foot>
      </Box>
    </Overlay>
  )
}

function SellModal({ playerId }: { playerId: number }) {
  const player = E.userTeam().roster.find((p: any) => p.id == playerId)
  if (!player) return null
  const [q] = useState(() => sellQuote(player))
  return (
    <Overlay onClose={() => E.closeModal()}>
      <Box>
        <PlayerHeader p={player} sub={`valor ${fmtMoney(player.value)}`} />
        <div className="p-5">
          <Summary rows={[
            [q.buyer ? `Oferta de ${q.buyerName}` : 'Sem comprador forte · rescisão', <span className="text-grn">{fmtMoney(q.offer)}</span>],
            ['Valor de mercado', fmtMoney(player.value)],
          ]} />
        </div>
        <Foot>
          <Button variant="secondary" onClick={() => E.closeModal()}>Cancelar</Button>
          <Button variant="destructive" className="flex-1" onClick={() => E.doSell(player.id, q.offer, q.buyer ? q.buyer.id : null)}>Vender por {fmtMoney(q.offer)}</Button>
        </Foot>
      </Box>
    </Overlay>
  )
}

function ReleaseModal({ playerId }: { playerId: number }) {
  const player = E.userTeam().roster.find((p: any) => p.id == playerId)
  if (!player) return null
  const fee = releaseFee(player)
  return (
    <Overlay onClose={() => E.closeModal()}>
      <Box>
        <PlayerHeader p={player} />
        <div className="p-5">
          <p className="text-[13px] text-muted-foreground">Dispensar agora custa <b className="text-red2">{fmtMoney(fee)}</b> de rescisão. O jogador vai para o mercado de agentes livres.</p>
        </div>
        <Foot>
          <Button variant="secondary" onClick={() => E.closeModal()}>Cancelar</Button>
          <Button variant="destructive" className="flex-1" onClick={() => E.doRelease(player.id)}>Dispensar ({fmtMoney(fee)})</Button>
        </Foot>
      </Box>
    </Overlay>
  )
}

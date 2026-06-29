import { useGame, E } from '@/store'
import {
  fmtMoney, flag, findPlayerById, findTeamById, clubAsking, renewAsk, sellQuote, releaseFee, isOwned,
} from '@/engine'
import PlayerCard from '@/components/game/PlayerCard'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useState } from 'react'

function Overlay({ children, onClose, wide }: { children: React.ReactNode; onClose: () => void; wide?: boolean }) {
  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/70 p-4 animate-in-fade" onClick={onClose}>
      <div className={wide ? 'w-full max-w-[1180px] animate-pop' : 'w-full max-w-[560px] animate-pop'} onClick={e => e.stopPropagation()}>
        {children}
      </div>
    </div>
  )
}

function Box({ children }: { children: React.ReactNode }) {
  return <div className="max-h-[90vh] overflow-auto rounded-xl border border-border bg-card p-5 shadow-2xl">{children}</div>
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
    case 'clubOffer': return <ClubOfferModal playerId={modal.playerId} teamId={modal.teamId} />
    case 'contract': return <ContractModal playerId={modal.playerId} fromTeamId={modal.fromTeamId} negId={modal.negId} />
    case 'sell': return <SellModal playerId={modal.playerId} />
    case 'release': return <ReleaseModal playerId={modal.playerId} />
    default: return null
  }
}

function EventModal() {
  const G = E.getState()
  const ev = G.pendingEvent
  return (
    <Overlay onClose={() => {}}>
      <Box>
        <h2 className="mb-2 text-xl font-extrabold">{ev.title}</h2>
        <p className="mb-5 text-[14px] text-muted-foreground">{ev.text}</p>
        <div className="flex flex-wrap gap-2">
          {ev.choices.map((c: any, i: number) => (
            <Button key={i} variant={i === 0 ? 'default' : 'secondary'} onClick={() => E.resolveEvent(i)}>{c.t}</Button>
          ))}
        </div>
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
        <div className="mb-1 text-[11px] text-muted-foreground">{n.who} · {n.date}</div>
        <h2 className="mb-3 text-lg font-bold">{n.txt}</h2>
        <div className="whitespace-pre-line text-[13px] leading-relaxed">{n.detail || 'Sem mais detalhes.'}</div>
        <div className="mt-5 flex"><Button variant="secondary" className="ml-auto" onClick={() => E.closeModal()}>Fechar</Button></div>
      </Box>
    </Overlay>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><label className="mb-1 block text-[11px] uppercase tracking-wider text-muted-foreground">{label}</label>{children}</div>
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
  return (
    <Overlay onClose={() => E.closeModal()}>
      <Box>
        <h2 className="mb-1 text-xl font-extrabold">📝 Renovar — {flag(p.nat)} {p.n}</h2>
        <p className="mb-3 text-xs text-muted-foreground">Contrato atual: {fmtMoney(p.salary)}/mês · {p.contract} ano(s). Espera ~<b>{fmtMoney(ask)}</b>/mês{p.ego > 70 && ' · ego elevado'}.</p>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Duração (anos)"><Input type="number" min={1} max={4} value={years} onChange={e => setYears(+e.target.value)} /></Field>
          <Field label="Salário ano 1 ($/mês)"><Input type="number" value={y1} onChange={e => setY1(+e.target.value)} /></Field>
          <Field label="Progressão/ano (+$/mês)"><Input type="number" value={step} onChange={e => setStep(+e.target.value)} /></Field>
          <Field label="Cláusula (buyout)"><Input type="number" value={buyout} onChange={e => setBuyout(+e.target.value)} /></Field>
        </div>
        <div className="mt-3 rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 text-[13px]">
          {sched.map((s, i) => <span key={i}>Ano {i + 1}: <b>{fmtMoney(s)}</b>{i < sched.length - 1 ? ' · ' : ''}</span>)}
          <div className="mt-1 text-muted-foreground">Custo total estimado: {fmtMoney(total)}</div>
        </div>
        <div className="mt-4 flex gap-2">
          <Button variant="secondary" onClick={() => E.closeModal()}>Cancelar</Button>
          <Button className="flex-1" onClick={() => E.submitRenew(p.id, years, y1, step, buyout)}>Oferecer renovação</Button>
        </div>
      </Box>
    </Overlay>
  )
}

function ClubOfferModal({ playerId, teamId }: { playerId: number; teamId: number }) {
  const player = findPlayerById(playerId)
  const team = findTeamById(teamId)
  const u = E.userTeam()
  const ask = clubAsking(team, player)
  const [fee, setFee] = useState(ask.star ? player.buyout : ask.price)
  return (
    <Overlay onClose={() => E.closeModal()}>
      <Box>
        <h2 className="mb-1 text-xl font-extrabold">Proposta por {flag(player.nat)} {player.n} <span className="text-sm font-normal text-muted-foreground">{player.age}a · OV {player.ov}</span></h2>
        <p className="mb-3 text-xs text-muted-foreground">
          Vendedor: <b>{team.name}</b> (caixa {fmtMoney(team.budget)}).{' '}
          {ask.star ? <span className="text-red2">Inegociável — só pela cláusula de {fmtMoney(player.buyout)}.</span> : <>Pede em torno de <b>{fmtMoney(ask.price)}</b>.</>}
        </p>
        <Field label="Valor da sua proposta ($)"><Input type="number" value={fee} onChange={e => setFee(+e.target.value)} /></Field>
        <div className="mt-3 rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 text-[13px]">Caixa: {fmtMoney(u.budget)}. Resposta em 1–2 dias. Pagar a cláusula garante liberação imediata.</div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => E.closeModal()}>Cancelar</Button>
          <Button variant="secondary" disabled={u.budget < player.buyout} onClick={() => E.submitClubOffer(player, team, player.buyout, true)}>Pagar cláusula {fmtMoney(player.buyout)}</Button>
          <Button className="flex-1" onClick={() => { if (u.budget < fee * 0.5) { E.setToast('Proposta acima do seu caixa.'); return } E.submitClubOffer(player, team, Math.max(0, fee), false) }}>Enviar proposta</Button>
        </div>
      </Box>
    </Overlay>
  )
}

function ContractModal({ playerId, fromTeamId, negId }: { playerId: number; fromTeamId: number | null; negId: number | null }) {
  const player = findPlayerById(playerId)
  if (!player) return null
  const expected = Math.round(player.value * 0.013 / 1000) * 1000
  const isFA = fromTeamId == null
  const signing = isFA ? Math.round(player.value * 0.25) : 0
  const [salary, setSalary] = useState(Math.max(player.salary, expected))
  const [yearsN, setYearsN] = useState(2)
  const [multa, setMulta] = useState(player.value * 2)
  const [buyout, setBuyout] = useState(player.value * 3)
  const [prize, setPrize] = useState(player.prizeShare)
  const [profit, setProfit] = useState(player.profitShare)
  return (
    <Overlay onClose={() => E.closeModal()}>
      <Box>
        <h2 className="mb-1 text-xl font-extrabold">Contrato — {flag(player.nat)} {player.n}</h2>
        <p className="mb-3 text-xs text-muted-foreground">
          {isFA ? `Agente livre · luvas de assinatura ${fmtMoney(signing)}` : `${findTeamById(fromTeamId)!.name} já aceitou a transferência. Agora convença o jogador.`} Espera ~<b>{fmtMoney(expected)}</b>/mês.
        </p>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Salário mensal ($)"><Input type="number" value={salary} onChange={e => setSalary(+e.target.value)} /></Field>
          <Field label="Duração (anos)"><Input type="number" min={1} max={4} value={yearsN} onChange={e => setYearsN(+e.target.value)} /></Field>
          <Field label="Multa rescisória ($)"><Input type="number" value={multa} onChange={e => setMulta(+e.target.value)} /></Field>
          <Field label="Buyout ($)"><Input type="number" value={buyout} onChange={e => setBuyout(+e.target.value)} /></Field>
          <Field label="% Premiação"><Input type="number" value={prize} onChange={e => setPrize(+e.target.value)} /></Field>
          <Field label="% Lucro da org"><Input type="number" value={profit} onChange={e => setProfit(+e.target.value)} /></Field>
        </div>
        <div className="mt-3 rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 text-[13px]">Salário alto aumenta a chance de aceite. Jogadores preferem times com ambição. Resposta em 1–2 dias.</div>
        <div className="mt-4 flex gap-2">
          <Button variant="secondary" onClick={() => E.closeModal()}>Cancelar</Button>
          <Button className="flex-1" onClick={() => E.submitContract(playerId, fromTeamId, negId, { salary, years: yearsN, multa, buyout, prize, profit, signing })}>Enviar proposta de contrato</Button>
        </div>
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
        <h2 className="mb-2 text-xl font-extrabold">Vender {player.n}?</h2>
        <p className="mb-4 text-[13px] text-muted-foreground">
          {q.buyer ? <><b>{q.buyerName}</b> oferece <b className="text-primary">{fmtMoney(q.offer)}</b></> : <>Sem comprador forte. Rescisão renderia {fmtMoney(q.offer)}</>}<br />
          Valor de mercado: {fmtMoney(player.value)}
        </p>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => E.closeModal()}>Cancelar</Button>
          <Button variant="destructive" onClick={() => E.doSell(player.id, q.offer, q.buyer ? q.buyer.id : null)}>Vender por {fmtMoney(q.offer)}</Button>
        </div>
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
        <h2 className="mb-2 text-xl font-extrabold">Dispensar {player.n}?</h2>
        <p className="mb-4 text-[13px] text-muted-foreground">Custo de rescisão ~{fmtMoney(fee)}. O jogador vai para o mercado de agentes livres.</p>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => E.closeModal()}>Cancelar</Button>
          <Button variant="destructive" onClick={() => E.doRelease(player.id)}>Dispensar ({fmtMoney(fee)})</Button>
        </div>
      </Box>
    </Overlay>
  )
}

import { useEffect, useMemo, useRef, useState } from 'react'
import { useGame, E } from '@/store'
import {
  fmtMoney, fmtFull, flag, findPlayerById, findTeamById, clubAsking, renewAsk, sellQuote, releaseFee, ovDisplay, teamPrimaryHSL,
} from '@/engine'
import PlayerCard from '@/components/game/PlayerCard'
import { NewsArticle } from '@/components/game/news'
import { HelpTip, TeamPlate, Tag } from '@/components/game/primitives'
import { PlayerAvatar, PlayerPhoto } from '@/components/game/PlayerAvatar'
import { Modal, ModalBody, ModalFoot, CloseButton } from '@/components/game/Modal'
import { Confetti } from '@/components/game/Confetti'
import { Notice } from '@/components/game/Panel'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { fieldColor } from '@/theme'
import { plain } from '@/lib/text'
import { Check, MessageCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

const close = () => E.closeModal()

/** Cabeçalho de quem está em negociação: foto, nome e a nota, na cor do time de origem. */
function PlayerHeader({ p, sub, help }: { p: any; sub?: React.ReactNode; help?: React.ReactNode }) {
  const owner = E.ownerTeamOf(p.id) || (E.userTeam().roster.some((x: any) => x.id === p.id) ? E.userTeam() : null)
  return (
    <div className={cn('flex shrink-0 items-stretch gap-4', owner ? 'on-team' : 'bg-raised')} style={owner ? { '--team': fieldColor(teamPrimaryHSL(owner.name)) } as React.CSSProperties : undefined}>
      <PlayerPhoto player={p} ratio={1.05} face={0.54} className="w-[124px]" />
      <div className="flex min-w-0 flex-1 flex-col justify-center py-3">
        <div className="flex items-center gap-2 text-sm font-semibold">{owner && <TeamPlate name={owner.name} size={24} />}{owner ? owner.name : 'Agente livre'}</div>
        <h2 className="wide truncate text-2xl font-black">{p.n}</h2>
        <p className="text-sm font-medium">{flag(p.nat)} {p.roles.join(', ')}, {p.age} anos</p>
        {sub && <p className="num text-sm font-semibold">{sub}</p>}
      </div>
      <div className="flex flex-col items-center justify-center pr-5"><b className="num wide text-4xl font-black">{ovDisplay(p)}</b><span className="flex items-center gap-1 text-sm font-semibold">Overall {help && <HelpTip text={help} className={owner ? '[&>button]:border-ink [&>button]:text-ink' : undefined} />}</span></div>
    </div>
  )
}

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-muted-foreground">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-sm text-muted-foreground">{hint}</span>}
    </label>
  )
}

/** Campo de dinheiro com separador de milhar (pt-BR) aplicado ao vivo, enquanto digita.
    Canoniza o texto no próprio evento (tira zero à esquerda mesmo quando o número não muda). */
function MoneyInput({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <Input
      type="text"
      inputMode="numeric"
      className="num text-lg font-semibold"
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
      className="num text-lg font-semibold"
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

function Summary({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <dl className="text-sm">
      {rows.map(([k, v], i) => (
        <div key={i} className="flex items-baseline justify-between gap-4 border-t py-1.5"><dt className="text-muted-foreground">{k}</dt><dd className="num text-right text-base font-bold">{v}</dd></div>
      ))}
    </dl>
  )
}

export default function ModalHost() {
  const { modal, G } = useGame()
  const signed = useSigning(G)
  if (G?.pendingEvent) return <EventModal />
  if (!modal) return signed.player ? <Signed player={signed.player} neg={signed.neg} onClose={signed.clear} /> : null

  switch (modal.type) {
    case 'player': { const p = findPlayerById(modal.id); if (!p) return null
      return <Modal key={modal.id} label={`Ficha de ${p.n}`} width={1120} className="h-[860px]" onClose={close}><PlayerCard player={p} initialTab={modal.tab} /></Modal> }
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

/* ---------- contratação fechada ----------
   O engine só manda um aviso de texto. Aqui a negociação que passa a `done` com o
   jogador já no elenco vira um momento de tela. */
function useSigning(G: any) {
  const known = useRef<{ save: any; done: Set<any> } | null>(null)
  const [neg, setNeg] = useState<any>(null)
  const done = (G?.negotiations || []).filter((n: any) => n.stage === 'done')
  const key = done.map((n: any) => n.id).join()
  useEffect(() => {
    if (!G) { known.current = null; setNeg(null); return }
    const k = known.current
    if (!k || k.save !== G) { known.current = { save: G, done: new Set(done.map((n: any) => n.id)) }; return }
    const fresh = done.filter((n: any) => !k.done.has(n.id))
    fresh.forEach((n: any) => k.done.add(n.id))
    const last = fresh.reverse().find((n: any) => E.userTeam().roster.some((p: any) => p.id === n.playerId))
    if (last) setNeg(last)
  }, [G, key])
  const player = neg && E.userTeam()?.roster.find((p: any) => p.id === neg.playerId)
  return { player, neg, clear: () => setNeg(null) }
}

function Signed({ player: p, neg, onClose }: { player: any; neg: any; onClose: () => void }) {
  const u = E.userTeam()
  const t = neg.terms || {}
  return (
    <Modal label={`${p.n} contratado`} width={860} onClose={onClose}>
      <div className="on-team wipe relative overflow-hidden">
        <CloseButton onClick={onClose} className="absolute right-2 top-2 z-10" />
        <div className="grid items-end sm:grid-cols-[1fr_auto]">
          <div className="self-center p-7">
            <div className="flex items-center gap-3 text-lg font-bold"><TeamPlate name={u.name} size={56} />Reforço confirmado</div>
            <h2 className={cn('wide mt-3 break-words font-black', p.n.length > 8 ? 'text-4xl' : 'text-5xl')}>{p.n}</h2>
            <p className="mt-2 text-lg font-semibold">{flag(p.nat)} {p.roles.join(', ')}, {p.age} anos, overall {ovDisplay(p)}</p>
          </div>
          <PlayerPhoto player={p} ratio={0.98} face={0.5} className="mx-auto h-[300px]" />
        </div>
        <Confetti />
      </div>
      <dl className="grid grid-cols-2 gap-4 px-7 py-4 sm:grid-cols-4">
        {[['Salário por mês', fmtMoney(t.salary || p.salary)], ['Contrato', `${t.years || p.contract} ano${(t.years || p.contract) > 1 ? 's' : ''}`], [neg.fromTeamId == null ? 'Luvas' : 'Pago ao clube', fmtMoney(neg.fromTeamId == null ? (t.signing || 0) : (neg.acceptedFee || neg.fee || 0))], ['Caixa agora', fmtMoney(u.budget)]].map(([k, v]) => (
          <div key={k} className="flex flex-col-reverse"><dt className="text-sm text-muted-foreground">{k}</dt><dd className="num wide text-xl font-extrabold">{v}</dd></div>
        ))}
      </dl>
      <ModalFoot><Button onClick={onClose}>Bem-vindo ao time</Button><Button variant="ghost" onClick={() => { onClose(); E.openModal({ type: 'player', id: p.id }) }}>Abrir a ficha</Button></ModalFoot>
    </Modal>
  )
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
  const fmt = t.tier === 3 ? 'Minor (tier 3)' : `Tier ${t.tier}`
  return (
    <Modal label="Registro de line-up" width={860} onClose={close}>
      <div className="on-team relative flex shrink-0 items-center gap-4 px-6 py-5 pr-14">
        <TeamPlate name={u.name} size={64} />
        <div className="min-w-0">
          <h2 className="wide truncate text-2xl font-black">{t.name}</h2>
          <p className="text-sm font-semibold">{t.city} {flag(t.country)}, {t.major ? 'Major' : fmt}. Registre os 5 jogadores que disputarão este torneio.</p>
        </div>
        <CloseButton onClick={close} className="absolute right-2 top-2" />
      </div>
      <ModalBody>
        {!enough ? (
          <>
            <Notice tone="bad">Você tem apenas <b>{avail.length}</b> jogador(es) disponível(is). É preciso registrar <b>5</b>. Sem isso você é <b>eliminado automaticamente</b> deste torneio.</Notice>
            <p className="mt-3 text-sm text-muted-foreground">Feche e contrate reforços na janela para completar o elenco, ou aceite a eliminação.</p>
          </>
        ) : (
          <>
            <p className="mb-3 text-base">Selecionados <b className={cn('num', sel.length === 5 && 'text-grn')}>{sel.length}</b> de 5</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
              {avail.map((p: any) => {
                const on = sel.includes(p.id)
                return (
                  <button key={p.id} type="button" aria-pressed={on} onClick={() => toggle(p.id)} className={cn('relative overflow-hidden rounded-lg text-left transition-colors focus-visible:outline-offset-[-3px]', on ? 'on-team' : 'bg-raised')}>
                    <PlayerPhoto player={p} ratio={1.1} face={0.54} dim={!on} className="w-full" />
                    {on && <span className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-ink text-plate"><Check className="h-4 w-4" strokeWidth={3} /></span>}
                    <span className="flex items-end justify-between gap-1 px-2 py-1.5">
                      <span className="min-w-0"><span className="block truncate text-base font-bold leading-tight">{p.n}</span><span className="block truncate text-xs font-medium">{p.roles.join(', ')}</span></span>
                      <b className="num wide text-xl font-extrabold leading-none">{ovDisplay(p)}</b>
                    </span>
                  </button>
                )
              })}
            </div>
            {injured.length > 0 && <p className="mt-3 text-sm text-muted-foreground">Indisponíveis (lesão): {injured.map((p: any) => p.n).join(', ')}</p>}
          </>
        )}
      </ModalBody>
      <ModalFoot>
        {enough
          ? <Button size="lg" disabled={sel.length !== 5} onClick={() => E.confirmTournamentLineup(sel)}>Confirmar line-up e jogar</Button>
          : <Button size="lg" variant="destructive" onClick={() => E.forfeitCurrentTournament()}>Aceitar eliminação</Button>}
        <Button variant="ghost" onClick={close}>Voltar</Button>
      </ModalFoot>
    </Modal>
  )
}

function EventModal() {
  const ev = E.getState().pendingEvent
  return (
    <Modal label={plain(ev.title)} width={560}>
      <ModalBody className="py-6">
        <h2 className="text-2xl font-extrabold">{plain(ev.title)}</h2>
        <p className="mt-3 text-lg text-muted-foreground">{plain(ev.text)}</p>
      </ModalBody>
      <ModalFoot>
        {ev.choices.map((c: any, i: number) => (
          <Button key={i} variant={i === 0 ? 'default' : 'secondary'} className="h-auto min-h-10 whitespace-normal py-2 text-left" onClick={() => E.resolveEvent(i)}>{plain(c.t)}</Button>
        ))}
      </ModalFoot>
    </Modal>
  )
}

function NewsModal({ id }: { id: number }) {
  const n = E.getState().news.find((x: any) => x.id === id)
  if (!n) return null
  return (
    <Modal label={plain(n.txt)} width={720} onClose={close}>
      <div className="min-h-0 flex-1 overflow-y-auto"><NewsArticle n={n} /></div>
      <ModalFoot>
        {n.action?.type === 'reoffer' && <Button onClick={() => E.reopenContractOffer(n.action.negId)}>Fazer nova oferta</Button>}
        <Button variant="secondary" onClick={close}>Fechar</Button>
      </ModalFoot>
    </Modal>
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
  const floor = E.renewFloor(p)
  const low = y1 < floor
  const ok = !low && avg >= ask * 0.88
  return (
    <Modal label={`Renovar com ${p.n}`} onClose={close}>
      <PlayerHeader p={p} sub={`espera ~${fmtMoney(ask)}/mês`} />
      <ModalBody className="space-y-4">
        <p className="text-sm text-muted-foreground">Contrato atual: <b className="text-foreground">{fmtMoney(p.salary)}/mês</b>, {p.contract} ano(s) restantes{p.ego > 70 && ', ego elevado'}{p.recentForm > 0.3 && ', vindo de bons campeonatos'}.</p>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Duração (anos)"><NumInput value={years} onChange={setYears} min={1} max={4} /></Field>
          <Field label="Salário ano 1 ($/mês)"><MoneyInput value={y1} onChange={setY1} /></Field>
          <Field label="Progressão/ano (+$/mês)"><MoneyInput value={step} onChange={setStep} /></Field>
          <Field label="Cláusula (buyout)"><MoneyInput value={buyout} onChange={setBuyout} /></Field>
        </div>
        <Summary rows={[
          ['Progressão', sched.map((s, i) => `A${i + 1} ${fmtMoney(s)}`).join(', ')],
          ['Custo total estimado', fmtMoney(total)],
          ['Multa se dispensar', fmtMoney(E.renewedMulta(p, y1, years))],
          ['Mínimo que ele aceita por mês', fmtFull(floor)],
          ['Aceite provável', <span className={ok ? 'text-grn' : 'text-red2'}>{ok ? 'sim' : low ? 'salário abaixo do mínimo' : 'média abaixo do pedido'}</span>],
        ]} />
      </ModalBody>
      <ModalFoot>
        <Button className="flex-1" onClick={() => E.submitRenew(p.id, years, y1, step, buyout)}>Oferecer renovação</Button>
        <Button variant="secondary" onClick={close}>Cancelar</Button>
      </ModalFoot>
    </Modal>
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
    <Modal label={`Proposta por ${player.n}`} onClose={close}>
      <PlayerHeader p={player} sub={`cláusula ${fmtMoney(player.buyout)}`} />
      <ModalBody className="space-y-4">
        {neg && neg.counterFee
          ? <Notice tone="warn"><b>Renegociando</b> com {team.name}. Sua última oferta foi <b className="num">{fmtFull(neg.fee)}</b>; eles pediram <b className="num">{fmtFull(neg.counterFee)}</b>. Faça uma nova proposta.</Notice>
          : <p className="text-base">
              <span className="text-muted-foreground">Vendedor: {team.name} (caixa {fmtFull(team.budget)}).</span>{' '}
              {ask.star ? <b className="text-red2">Considerado inegociável: só libera pela cláusula.</b> : <>Pede em torno de <b className="num">{fmtFull(ask.price)}</b>{player.frustration > 55 && ' (jogador insatisfeito, pode sair por menos)'}.</>}
            </p>}
        <Field label="Valor da sua proposta ($)" hint="A resposta da organização leva 1 a 2 dias."><MoneyInput value={fee} onChange={setFee} /></Field>
        <Summary rows={[['Seu caixa', fmtFull(u.budget)], ['Cláusula (liberação imediata)', fmtFull(player.buyout)]]} />
      </ModalBody>
      <ModalFoot>
        <Button className="flex-1" onClick={() => { if (u.budget < fee * 0.5) { E.toast('Proposta acima do seu caixa.'); return } E.submitClubOffer(player, team, Math.max(0, fee), false, negId ?? null) }}>{neg ? 'Enviar nova proposta' : 'Enviar proposta'}</Button>
        <Button variant="secondary" disabled={u.budget < player.buyout} title={u.budget < player.buyout ? 'Seu caixa não cobre a cláusula' : undefined} onClick={() => E.submitClubOffer(player, team, player.buyout, true, negId ?? null)}>Pagar cláusula</Button>
        <Button variant="ghost" onClick={close}>Cancelar</Button>
      </ModalFoot>
    </Modal>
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
  const pool = E.prizePool(u) + f.prize   // acima do teto, a fatia é redividida entre os jogadores
  // humor é uma ESTIMATIVA (banda grosseira, com viés por jogador), sem número exato
  const mood = E.contractMoodEstimate(player, f, u, fromTeam)
  const [bg, tx] = mood.band >= 3 ? ['bg-grn', 'text-grn'] : mood.band === 2 ? ['bg-gold', 'text-gold'] : ['bg-red2', 'text-red2']
  return (
    <Modal label={`Contrato de ${player.n}`} width={620} onClose={close}>
      <PlayerHeader p={player} sub={isFA ? `luvas ${fmtFull(signing)}` : undefined}
        help={isFA
          ? <>Agente livre. Os campos abrem no <b>ideal dele</b>. Ele avalia o <b>pacote inteiro</b>: dá pra baixar num campo se compensar em outro. Mas <b>evolua a cada rodada</b>: empacar ou insistir na pechincha esgota a paciência dele, e ele pode desistir.</>
          : <><b>{fromTeam!.name}</b> liberou o jogador. Os campos abrem no <b>ideal dele</b>. Negocie o <b>pacote</b>, compensando entre os campos, sem empacar em cima da mesma oferta.</>} />
      <ModalBody className="space-y-4">
        <div title="Leitura do empresário: é uma estimativa, não uma certeza.">
          <div className="mb-1.5 flex items-baseline justify-between"><span className="text-sm text-muted-foreground">Leitura do empresário</span><b className={cn('text-lg font-bold', tx)}>{mood.label}</b></div>
          <div className="flex gap-1" aria-hidden>{[0, 1, 2, 3, 4].map(i => <span key={i} className={cn('h-2.5 flex-1 rounded-sm transition-colors duration-base', i <= mood.band ? bg : 'bg-foreground/10')} />)}</div>
        </div>
        {feedback && <div key={feedback + lastScore} className="enter flex items-start gap-3"><PlayerAvatar player={player} size={36} className="rounded-full" /><p className="rounded-xl rounded-tl-none bg-raised px-3.5 py-2 text-base">{plain(feedback)}</p></div>}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Field label="Salário mensal ($)"><MoneyInput value={f.salary} onChange={setK('salary')} /></Field>
          <Field label="Duração (anos)"><NumInput value={f.years} onChange={setK('years')} min={1} max={4} /></Field>
          <Field label="Multa rescisória ($)"><MoneyInput value={f.multa} onChange={setK('multa')} /></Field>
          <Field label="% Premiação"><NumInput value={f.prize} onChange={setK('prize')} max={100} /></Field>
          <Field label="% Lucro da org"><NumInput value={f.profit} onChange={setK('profit')} max={100} /></Field>
          <Field label="Buyout ($)"><MoneyInput value={f.buyout} onChange={setK('buyout')} /></Field>
        </div>
        <Summary rows={[
          ['Custo anual (salário)', fmtFull(f.salary * 12)],
          ['Premiação somada do elenco', <span className={pool > E.PRIZE_CAP ? 'text-gold' : undefined}>{pool}%{pool > E.PRIZE_CAP ? `, passa do teto de ${E.PRIZE_CAP}%` : ` de ${E.PRIZE_CAP}%`}</span>],
          ['Custo total + luvas', fmtFull(f.salary * 12 * f.years + signing)],
          ['Multa se dispensar antes do fim', fmtFull(f.multa)],
          ['Seu caixa', fmtFull(u.budget)],
        ]} />
      </ModalBody>
      <ModalFoot>
        <Button className="flex-1" onClick={submit}><MessageCircle />{lastScore != null ? 'Responder' : 'Enviar proposta'}</Button>
        <Button variant="secondary" onClick={close}>Desistir</Button>
      </ModalFoot>
    </Modal>
  )
}

function SellModal({ playerId }: { playerId: number }) {
  const player = E.userTeam().roster.find((p: any) => p.id == playerId)
  if (!player) return null
  const [q] = useState(() => sellQuote(player))
  return (
    <Modal label={`Vender ${player.n}`} onClose={close}>
      <PlayerHeader p={player} sub={`valor ${fmtMoney(player.value)}`} />
      <ModalBody>
        <div className="flex items-center gap-3 pb-4">
          {q.buyer ? <TeamPlate name={q.buyerName} size={48} /> : <Tag>Rescisão</Tag>}
          <div><div className="text-sm text-muted-foreground">{q.buyer ? `Oferta de ${q.buyerName}` : 'Sem comprador forte'}</div><div className="num wide text-3xl font-black text-grn">{fmtMoney(q.offer)}</div></div>
        </div>
        <Summary rows={[['Valor de mercado', fmtMoney(player.value)]]} />
      </ModalBody>
      <ModalFoot>
        <Button variant="destructive" className="flex-1" onClick={() => E.doSell(player.id, q.offer, q.buyer ? q.buyer.id : null)}>Vender por {fmtMoney(q.offer)}</Button>
        <Button variant="secondary" onClick={close}>Cancelar</Button>
      </ModalFoot>
    </Modal>
  )
}

function ReleaseModal({ playerId }: { playerId: number }) {
  const player = E.userTeam().roster.find((p: any) => p.id == playerId)
  if (!player) return null
  const fee = releaseFee(player)
  return (
    <Modal label={`Dispensar ${player.n}`} onClose={close}>
      <PlayerHeader p={player} />
      <ModalBody><p className="text-base text-muted-foreground">Dispensar agora custa <b className="num text-red2">{fmtMoney(fee)}</b> de rescisão. O jogador vai para o mercado de agentes livres.</p></ModalBody>
      <ModalFoot>
        <Button variant="destructive" className="flex-1" onClick={() => E.doRelease(player.id)}>Dispensar ({fmtMoney(fee)})</Button>
        <Button variant="secondary" onClick={close}>Cancelar</Button>
      </ModalFoot>
    </Modal>
  )
}

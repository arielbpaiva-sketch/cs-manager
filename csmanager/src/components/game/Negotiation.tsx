import { E } from '@/store'
import { fmtMoney, flag, findPlayerById } from '@/engine'
import { Button } from '@/components/ui/button'
import { PlayerPhoto } from './PlayerAvatar'

const STAGE: Record<string, string> = {
  clubPending: 'Aguardando a organização responder', playerPending: 'Aguardando o jogador',
  clubCountered: 'A organização fez contraproposta', clubAccepted: 'Organização liberou, proponha o contrato', playerCountered: 'O jogador pede mais',
}
const wants = (n: any) => n.counterField === 'prize' ? `${n.counterValue}% premiação` : n.counterField === 'years' ? `${n.counterValue} anos` : `${fmtMoney(n.wantSalary)}/mês`

/** Lembrete do que VOCÊ propôs (e o que estão pedindo). */
function summary(n: any): string {
  if (n.stage === 'clubCountered') return `Sua oferta ${fmtMoney(n.fee)}, pedem ${fmtMoney(n.counterFee)}`
  if (n.stage === 'clubAccepted') return `Liberado por ${fmtMoney(n.acceptedFee || n.fee)}, falta o contrato`
  if (n.stage === 'clubPending') return `Sua oferta: ${fmtMoney(n.fee)}`
  if (n.terms) return `Sua proposta: ${fmtMoney(n.terms.salary)}/mês, ${n.terms.years}a${n.stage === 'playerCountered' ? `, quer ${wants(n)}` : ''}`
  return ''
}

export const openNegotiations = () => (E.getState().negotiations || []).filter((n: any) => !['failed', 'done'].includes(n.stage))

/** Assunto que espera decisão: foto ou logo, o fato em destaque, os botões. */
export function Decision({ media, title, meta, note, children }: { media: React.ReactNode; title: React.ReactNode; meta?: React.ReactNode; note?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-4 border-t px-4 py-3 first:border-t-0">
      {media}
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-2">
        <div className="min-w-[220px] flex-1">
          <div className="text-lg font-bold leading-snug">{title}</div>
          {meta && <div className="text-sm text-muted-foreground">{meta}</div>}
          {note && <div className="num text-sm font-semibold">{note}</div>}
        </div>
        {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
      </div>
    </div>
  )
}

export function NegotiationRow({ n }: { n: any }) {
  const G = E.getState()
  const due = Math.max(0, Math.ceil((n.replyDate - G.date.getTime()) / 86400000))
  const pending = n.stage === 'clubPending' || n.stage === 'playerPending'
  const p = findPlayerById(n.playerId) || { n: n.playerName }
  const renegotiate = () => n.stage === 'clubCountered'
    ? E.openModal({ type: 'clubOffer', playerId: n.playerId, teamId: n.fromTeamId, negId: n.id })
    : E.openModal({ type: 'contract', playerId: n.playerId, fromTeamId: n.fromTeamId, negId: n.id })
  return (
    <Decision media={<PlayerPhoto player={p} size={64} face={0.6} className="rounded" />}
      title={<button type="button" className="text-left hover:underline" onClick={() => E.openModal({ type: 'player', id: n.playerId, tab: 'geral' })}>{n.playerName} {flag(n.playerNat)}</button>}
      meta={`${n.fromTeamName}. ${STAGE[n.stage] || n.stage}${pending ? `, ~${due}d` : ''}`} note={summary(n)}>
      {n.stage === 'clubAccepted' && <Button onClick={renegotiate}>Propor contrato</Button>}
      {n.stage === 'clubCountered' && <Button onClick={() => E.acceptClubCounter(n.id)}>Aceitar {fmtMoney(n.counterFee)}</Button>}
      {n.stage === 'playerCountered' && <Button onClick={() => E.acceptPlayerCounter(n.id)}>Aceitar {wants(n)}</Button>}
      {(n.stage === 'clubCountered' || n.stage === 'playerCountered') && <Button variant="secondary" onClick={renegotiate}>Renegociar</Button>}
      <Button variant="ghost" className="text-red2 hover:text-red2" onClick={() => E.withdrawNegotiation(n.id)}>Desistir</Button>
    </Decision>
  )
}

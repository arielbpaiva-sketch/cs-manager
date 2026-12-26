import { useEffect } from 'react'
import { E } from '@/store'
import { fmtMoney, flag, teamStrength, computeChemistry, findNextStop, findPlayerById, qualifies, stripTime, MONTHS, fmtDate, boardConfidence, teamPrimaryHSL } from '@/engine'
import { Panel } from '@/components/game/Panel'
import { NewsThumb, newsSubject } from '@/components/game/news'
import { newsKind, NEWS_KIND } from '@/components/game/news-kind'
import { Decision, NegotiationRow, openNegotiations } from '@/components/game/Negotiation'
import { PlayerPhoto } from '@/components/game/PlayerAvatar'
import { StatBar, HelpTip, Tag, TeamPlate, Empty } from '@/components/game/primitives'
import { Button } from '@/components/ui/button'
import { fieldColor, rateText } from '@/theme'
import { plain } from '@/lib/text'
import { cn } from '@/lib/utils'
import { ArrowRight, X } from 'lucide-react'

const tierName = (t: any) => (t.major ? 'Major' : t.tier === 3 ? 'Minor (tier 3)' : `Tier ${t.tier}`)
const openNews = (n: any) => E.openModal({ type: 'news', id: n.id })
const openPlayer = (id: any) => E.openModal({ type: 'player', id, tab: 'geral' })

export default function Inicio({ onNav }: { onNav?: (v: string) => void }) {
  const u = E.userTeam()
  const G = E.getState()
  E.recalcRanking()
  useEffect(() => { E.markNewsSeen() })   // abriu a caixa de entrada → tudo passa a "visto"
  const next = findNextStop()
  const demands = u.roster.filter((p: any) => p.demandPending || p.wantsOut)
  const negs = openNegotiations()
  const news = G.news.slice(0, 14)
  const inv = G.pendingInvite, offer = G.pendingOffer
  const waiting = (inv ? 1 : 0) + (offer ? 1 : 0) + demands.length + negs.length

  // manchete: a notícia recente que dá pra abrir e que tem foto ou logo; convite toma o lugar dela
  const lead = inv ? null : news.slice(0, 5).find((n: any) => { const s = newsSubject(n); return n.detail && (s.player || s.team) })
  const rest = news.filter((n: any) => n !== lead)

  const top = G.world.slice(0, 8)
  const fixtures = G.calendar
    .filter((t: any) => t.date >= stripTime(G.date))
    .sort((a: any, b: any) => a.date - b.date)
    .slice(1, 6)

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="min-w-0 space-y-4">
        {inv && <Invite inv={inv} />}
        {lead && <Lead n={lead} />}

        {waiting - (inv ? 1 : 0) > 0 && (
          <Panel title="Esperando sua decisão" flush>
            {offer && (() => {
              const p = u.roster.find((x: any) => x.n === offer.playerName) || findPlayerById(offer.playerId) || { n: offer.playerName }
              return (
                <Decision media={<PlayerPhoto player={p} size={64} face={0.6} className="rounded" />} title={`${offer.fromTeamName} quer ${offer.playerName}`}
                  meta={<>OV {offer.ov}, oferta {fmtMoney(offer.fee)}, {fmtMoney(offer.salary)}/mês, {offer.years} anos</>}
                  note={offer.wantsOut && <span className="text-red2">Ele pediu pra sair: recusar aumenta a insatisfação.</span>}>
                  <Button onClick={() => E.respondOffer(true)}>Aceitar {fmtMoney(offer.fee)}</Button>
                  <Button variant="destructive" onClick={() => E.respondOffer(false)}>Recusar</Button>
                </Decision>
              )
            })()}
            {negs.map((n: any) => <NegotiationRow key={n.id} n={n} />)}
            {demands.map((p: any) => (
              <Decision key={p.id} media={<PlayerPhoto player={p} size={64} face={0.6} className="rounded" />}
                title={<button type="button" className="text-left hover:underline" onClick={() => openPlayer(p.id)}>{p.n} {flag(p.nat)}{p.wantsOut && <span className="text-red2"> quer sair</span>}</button>}
                meta={plain(p.demandPending?.txt || `${p.n} está insatisfeito e quer sair.`)}>
                {p.demandPending && <>
                  <Button onClick={() => E.resolveDemand(p.id, true)}>Atender</Button>
                  <Button variant="destructive" onClick={() => E.resolveDemand(p.id, false)}>Negar</Button>
                </>}
              </Decision>
            ))}
          </Panel>
        )}

        <Panel flush title={<span className="flex items-center gap-2">Caixa de entrada <HelpTip align="left" text="Sua central de comando. Aqui cai tudo que pede atenção: convites de campeonato, propostas pelos seus jogadores, pedidos e crises no vestiário e as notícias do cenário. Ao lado fica o boletim do seu time (moral, química, força). Comece sempre por aqui e use Avançar, no topo, para tocar o tempo." /></span>}
          right={news.length > 0 && <button type="button" onClick={() => E.clearNews()} className="hover:text-foreground hover:underline">limpar notícias</button>}>
          {rest.length === 0 && !lead && !waiting && <Empty>Caixa de entrada vazia. Avance os dias para receber notícias e convites.</Empty>}
          <ul>
            {rest.map((n: any) => (
              <li key={n.id} className="group relative flex items-center gap-3 border-t px-4 py-2.5 transition-colors hover:bg-raised">
                <NewsThumb n={n} size={52} />
                <div className="min-w-0 flex-1">
                  <h3 className={cn('text-base leading-snug', n.seen ? 'font-medium' : 'font-bold')}>
                    {n.detail ? <button type="button" onClick={() => openNews(n)} className="text-left after:absolute after:inset-0 after:content-['']">{plain(n.txt)}</button> : plain(n.txt)}
                  </h3>
                  <p className="truncate text-sm text-muted-foreground">{!n.seen && <b className="text-primary">Nova. </b>}{NEWS_KIND[newsKind(n.who, n.type)].label}, {n.date}{n.detail && `. ${plain(n.detail.split('\n').filter(Boolean)[0])}`}</p>
                </div>
                <button type="button" onClick={() => E.dismissNews(n.id)} aria-label={`Dispensar: ${plain(n.txt)}`} className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-foreground/10 hover:text-foreground"><X className="h-4 w-4" /></button>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <aside className="min-w-0 space-y-4">
        {next && <NextEvent next={next} u={u} today={G.date} />}
        <Org u={u} />
        <Panel flush title="Valve Ranking" right={<More onClick={() => onNav?.('rank')}>ver tudo</More>} className="pb-2">
          {top.map((t: any) => (
            <div key={t.id} className={cn('flex h-9 items-center gap-2 px-4 text-sm', t.isUser && 'on-team font-bold')}>
              <span className="num w-4 text-right font-bold">{t.rank}</span><TeamPlate name={t.name} size={24} /><span className="truncate">{t.name}</span>
              <span className={cn('num ml-auto', !t.isUser && 'text-muted-foreground')}>{t.points}</span>
            </div>
          ))}
        </Panel>
        <Panel title="Próximos campeonatos" right={<More onClick={() => onNav?.('calendario')}>calendário</More>}>
          {fixtures.map((t: any, i: number) => {
            const q = qualifies(u, t)
            return (
              <div key={i} className="flex items-baseline gap-3 border-t py-1.5 text-sm first:border-t-0">
                <span className="num w-12 shrink-0 font-bold">{t.date.getDate()} {MONTHS[t.date.getMonth()]}</span>
                <span className={cn('truncate', !q && 'text-muted-foreground')}>{t.name} {flag(t.country)}</span>
                <span className={cn('ml-auto shrink-0 text-xs', q ? 'font-semibold text-grn' : 'text-muted-foreground')}>{q ? 'classificado' : 'fora'}</span>
              </div>
            )
          })}
        </Panel>
      </aside>
    </div>
  )
}

const More = ({ children, onClick }: { children: React.ReactNode; onClick: () => void }) => <button type="button" onClick={onClick} className="font-medium hover:text-foreground hover:underline">{children}</button>

/** Convite de torneio: ocupa a manchete enquanto não for respondido. */
function Invite({ inv }: { inv: any }) {
  return (
    <section className="on-team enter rounded-lg p-6">
      <p className="text-base font-semibold">Convite de campeonato, responda até {fmtDate(new Date(inv.deadline))}</p>
      <h1 className="wide mt-1 text-3xl font-black xl:text-4xl">{inv.tName}</h1>
      <p className="mt-1 text-lg font-semibold">{inv.city} {flag(inv.country)}, {tierName(inv)}</p>
      <div className="mt-5 flex flex-wrap gap-2">
        <Button size="lg" className="bg-ink text-plate" onClick={() => E.respondInvite(true)}>Confirmar presença</Button>
        <Button size="lg" variant="ghost" className="text-ink hover:text-ink" onClick={() => E.respondInvite(false)}>Recusar</Button>
      </div>
    </section>
  )
}

/** Manchete do dia, como capa de portal. */
function Lead({ n }: { n: any }) {
  const { player, team } = newsSubject(n)
  const owner = team || (player && E.ownerTeamOf(player.id)?.name) || E.userTeam().name
  return (
    <button type="button" onClick={() => openNews(n)} key={n.id} className="on-team enter group flex w-full items-stretch overflow-hidden rounded-lg text-left" style={{ '--team': fieldColor(teamPrimaryHSL(owner)) } as React.CSSProperties}>
      <span className="flex min-w-0 flex-1 flex-col justify-center p-6">
        <span className="flex items-center gap-2 text-sm font-semibold"><TeamPlate name={owner} size={32} />{NEWS_KIND[newsKind(n.who, n.type)].label}, {n.date}</span>
        <span className="narrow mt-3 text-2xl font-extrabold xl:text-3xl">{plain(n.txt)}</span>
        <span className="mt-2 line-clamp-2 text-base font-medium">{plain(n.detail.split('\n').filter(Boolean)[0])}</span>
        <span className="mt-3 inline-flex items-center gap-1 text-sm font-bold group-hover:underline">Ler a matéria<ArrowRight className="h-4 w-4" /></span>
      </span>
      {player && <PlayerPhoto player={player} ratio={1.02} face={0.5} className="hidden w-[232px] self-stretch sm:block xl:w-[268px]" />}
    </button>
  )
}

function NextEvent({ next, u, today }: { next: any; u: any; today: Date }) {
  const days = Math.round((stripTime(next.date).getTime() - stripTime(today).getTime()) / 86400000)
  const confirmed = next.field ? next.field.includes(u.id) : (next.invites ? next.invites.some((iv: any) => iv.teamId === u.id && iv.status === 'confirmed') : null)
  const invited = next.invites ? next.invites.some((iv: any) => iv.teamId === u.id && iv.status !== 'declined') : null
  return (
    <Panel title="Próximo evento">
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0"><div className="wide text-lg font-extrabold">{next.name}</div><div className="mt-1 text-sm text-muted-foreground">{next.city} {flag(next.country)}, {next.date.getDate()} {MONTHS[next.date.getMonth()]}<br />{fmtMoney(next.prize)} em prêmios</div></div>
        <div className="shrink-0 text-right"><div className="num wide text-4xl font-black">{days}</div><div className="text-sm text-muted-foreground">{days === 1 ? 'dia' : 'dias'}</div></div>
      </div>
      <div className="mt-3">
        {confirmed ? <Tag tone="grn">Presença confirmada</Tag> : invited ? <Tag tone="gold">Convidado, responda o convite</Tag> : next.invites ? <Tag tone="red">Fora deste evento</Tag> : <Tag>Convites abrem ~60 dias antes</Tag>}
      </div>
    </Panel>
  )
}

function Org({ u }: { u: any }) {
  const bc = boardConfidence(u)
  const tone = bc.value >= 60 ? 'text-grn' : bc.value >= 40 ? 'text-gold' : 'text-red2'
  return (
    <Panel title="Diretoria">
      <div className="flex items-end justify-between gap-3"><span className={cn('text-base font-bold', tone)}>{bc.label.replace(' — ', ', ')}</span><span className="num wide text-3xl font-black">{bc.value}</span></div>
      <StatBar value={bc.value} tone={bc.value >= 60 ? 'grn' : bc.value >= 40 ? 'gold' : 'red'} className="mt-1" />
      <p className="mt-2 text-sm"><span className="text-muted-foreground">Objetivo da temporada:</span> <b>{bc.objective}</b></p>
      <dl className="mt-4 grid grid-cols-3 gap-2 border-t pt-3">
        {([['Moral', u.morale], ['Química', computeChemistry(u)], ['Força', Math.round(teamStrength(u))]] as [string, number][]).map(([l, v]) => (
          <div key={l} className="flex flex-col-reverse"><dt className="text-sm text-muted-foreground">{l}</dt><dd className={cn('num wide text-xl font-extrabold', rateText(v))}>{v}</dd></div>
        ))}
      </dl>
    </Panel>
  )
}

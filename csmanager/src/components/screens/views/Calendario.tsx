import { useState } from 'react'
import { E } from '@/store'
import { fmtMoney, flag, MONTHS, findNextStop, eventKey, stripTime } from '@/engine'
import { Panel } from '@/components/game/Panel'
import { PageHeader, Tag, TeamPlate, Empty } from '@/components/game/primitives'
import { ChevronLeft, ChevronRight, Share2, Ticket, Trophy } from 'lucide-react'
import { cn } from '@/lib/utils'
import { plain } from '@/lib/text'
import { Button } from '@/components/ui/button'
import SeasonCard from '../SeasonCard'

const TIER: Record<number, string> = { 1: 'S-Tier', 2: 'A-Tier' }
const place = (h: any) => h.champion ? 'Campeão' : h.dnp ? 'Não joguei' : plain(h.posLabel || h.placement)

export default function Calendario() {
  const u = E.userTeam()
  const G = E.getState()
  const next = findNextStop()

  const years = (Array.from(new Set(G.calendar.map((t: any) => t.date.getFullYear()))) as number[]).sort((a, b) => a - b)
  const [viewYear, setViewYear] = useState<number>(G.year)
  const [cardOpen, setCardOpen] = useState(false)
  const yr = years.includes(viewYear) ? viewYear : G.year
  const minY = years[0], maxY = years[years.length - 1]
  const isCurrent = yr === G.year

  const events = G.calendar
    .filter((t: any) => t.date.getFullYear() === yr)
    .sort((a: any, b: any) => a.date - b.date)

  // resumo da campanha do usuário no ano selecionado
  const seasonHist = (u.history || []).filter((h: any) => h.year === yr)
  const played = seasonHist.filter((h: any) => !h.dnp)
  const titles = seasonHist.filter((h: any) => h.champion).length
  const best = played.reduce((b: any, h: any) => (h.finalPos != null && (b == null || h.finalPos < b.finalPos)) ? h : b, null)

  return (
    <>
      <PageHeader title="Calendário" subtitle="Convites abrem ~60 dias antes. Minors dão palco a orgs pequenas e podem valer vaga direta."
        right={
          <div className="flex items-center gap-1" role="group" aria-label="Temporada">
            <Button variant="secondary" size="icon" onClick={() => setViewYear(yr - 1)} disabled={yr <= minY} aria-label="Ano anterior"><ChevronLeft /></Button>
            <span className="num wide w-[84px] text-center text-xl font-extrabold">{yr}</span>
            <Button variant="secondary" size="icon" onClick={() => setViewYear(yr + 1)} disabled={yr >= maxY} aria-label="Próximo ano"><ChevronRight /></Button>
          </div>}
        help="A agenda de campeonatos da temporada: datas, prêmios, formato e seu histórico em cada um. Os convites chegam ~60 dias antes. Use as setas ‹ › para revisitar temporadas passadas e ver o que você conquistou." />

      {played.length > 0 ? (
        <div className="mb-4 flex flex-wrap items-center gap-x-8 gap-y-3 rounded-lg bg-card px-5 py-4">
          <div className="min-w-0 flex-1"><div className={cn('wide truncate text-3xl font-black', best?.champion && 'text-gold')}>{best ? place(best) : 'Em andamento'}</div><div className="truncate text-sm text-muted-foreground">melhor resultado{isCurrent && ' até aqui'}{best?.t && `, ${best.t}`}</div></div>
          <div><b className="num wide text-3xl font-black">{titles}</b><div className="text-sm text-muted-foreground">título{titles !== 1 && 's'}</div></div>
          <div><b className="num wide text-3xl font-black">{played.length}</b><div className="text-sm text-muted-foreground">torneio{played.length > 1 && 's'} jogado{played.length > 1 && 's'}</div></div>
          <Button variant="secondary" onClick={() => setCardOpen(true)}><Share2 />Cartão da temporada</Button>
        </div>
      ) : <p className="mb-4 text-base text-muted-foreground">{isCurrent ? 'Temporada em andamento, sem torneios jogados ainda.' : 'Sem participações registradas neste ano.'}</p>}

      <SeasonCard open={cardOpen} year={yr} onClose={() => setCardOpen(false)} />

      <Panel flush as="div" className="overflow-hidden">
        <ol>
          {events.map((t: any, i: number) => {
            const inv = t.invites ? t.invites.find((x: any) => x.teamId === u.id) : null
            const confirmed = t.field ? t.field.includes(u.id) : inv && inv.status === 'confirmed'
            const invited = inv && inv.status !== 'declined'
            const ek = eventKey(t)
            const done = G.nextTournamentDone.has(ek)
            const hist = done ? (u.history.find((h: any) => h.key === ek) || u.history.find((h: any) => h.t === t.name && h.year === t.date.getFullYear())) : null
            const isNext = !!next && next.name === t.name && next.date.getTime() === t.date.getTime()
            const days = Math.round((stripTime(t.date).getTime() - stripTime(G.date).getTime()) / 86400000)
            const month = i === 0 || events[i - 1].date.getMonth() !== t.date.getMonth()
            return (
              <li key={i} aria-current={isNext ? 'date' : undefined} className={cn('flex items-center gap-4 border-t px-5', isNext ? 'on-team border-transparent py-5' : 'py-2.5', done && !hist && 'text-muted-foreground')}>
                <div className="flex w-[84px] shrink-0 items-baseline gap-1.5"><b className={cn('num wide w-9 text-right font-black', isNext ? 'text-3xl' : 'text-xl')}>{t.date.getDate()}</b><span className={cn('text-sm font-semibold', !month && !isNext && 'text-muted-foreground')}>{MONTHS[t.date.getMonth()]}</span></div>
                <div className="min-w-0 flex-1">
                  <div className={cn('flex flex-wrap items-center gap-x-3', isNext ? 'wide text-xl font-black' : 'text-base font-bold')}>{t.name}{t.major && <span className={cn('text-sm font-bold', !isNext && 'text-gold')}>Major</span>}</div>
                  <div className={cn('text-sm', isNext ? 'font-medium' : 'text-muted-foreground')}>
                    {t.city} {flag(t.country)}, {TIER[t.tier] || 'Minor'}, {t.format === 'swiss8' ? 'suíço de 8' : 'suíço de 16'}, {fmtMoney(t.prize)}
                    {t.rewardSlot && <span className={cn('ml-2 font-semibold', !isNext && 'text-blu')}><Ticket className="mr-1 inline h-3.5 w-3.5" />vaga p/ {t.rewardSlot.targetEventName}</span>}
                  </div>
                </div>
                {hist && !hist.dnp && hist.opp && (
                  <div className="hidden items-center gap-2 text-sm md:flex">
                    <span className="text-right text-muted-foreground">{hist.champion ? 'Venceu a final' : `Caiu para ${hist.opp}`}{!hist.champion && <span className="block text-xs">{hist.round}</span>}</span>
                    <TeamPlate name={hist.opp} size={32} /><b className="num w-10 text-base">{hist.us}-{hist.them}</b>
                  </div>
                )}
                <div className="w-[136px] shrink-0 text-right">
                  {isNext && <div className="num text-lg font-extrabold">{days <= 0 ? 'hoje' : `em ${days} dia${days > 1 ? 's' : ''}`}</div>}
                  {done
                    ? hist
                      ? <span className={cn('inline-flex items-center gap-1.5 text-base font-bold', hist.champion ? 'text-gold' : hist.dnp ? 'text-red2' : hist.finalPos <= 4 ? '' : 'text-muted-foreground')}>{hist.champion && <Trophy className="h-4 w-4" />}{place(hist)}</span>
                      : <span className="text-sm">Não participei</span>
                    : isNext ? <span className="text-sm font-semibold">{confirmed ? 'Presença confirmada' : invited ? 'Convidado' : t.invites ? 'Fora' : 'Convites em breve'}</span>
                      : confirmed ? <Tag tone="grn">Confirmado</Tag> : invited ? <Tag tone="gold">Convidado</Tag> : <span className="text-sm text-muted-foreground">{t.invites ? 'Fora' : 'Convites em breve'}</span>}
                </div>
              </li>
            )
          })}
        </ol>
        {events.length === 0 && <Empty>Sem eventos neste ano.</Empty>}
      </Panel>
    </>
  )
}

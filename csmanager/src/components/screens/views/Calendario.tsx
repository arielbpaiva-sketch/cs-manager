import { useState } from 'react'
import { E } from '@/store'
import { fmtMoney, flag, MONTHS, findNextStop, eventKey } from '@/engine'
import { Panel } from '@/components/game/Panel'
import { PageHeader } from '@/components/game/primitives'
import { CalendarDays, Ticket, ChevronLeft, ChevronRight, Trophy, Share2 } from "lucide-react"
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import SeasonCard from '../SeasonCard'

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
      <PageHeader icon={<CalendarDays className="h-5 w-5" />} title="Calendário" subtitle="Convites abrem ~60 dias antes · minors dão palco a orgs pequenas e podem valer vaga direta · use ‹ › para ver temporadas passadas"
        help="A agenda de campeonatos da temporada: datas, prêmios, formato e seu histórico em cada um. Os convites chegam ~60 dias antes. Use as setas ‹ › para revisitar temporadas passadas e ver o que você conquistou." />

      {/* ===== Seletor de ano + resumo da temporada ===== */}
      <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-border bg-card/70 p-3">
        <div className="flex items-center gap-1">
          <button
            onClick={() => setViewYear(yr - 1)} disabled={yr <= minY} aria-label="Ano anterior"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background/50 transition-colors enabled:hover:border-primary/50 enabled:hover:text-primary disabled:opacity-35"
          ><ChevronLeft className="h-4 w-4" /></button>
          <span className="font-display w-16 text-center text-xl font-bold tracking-wide">{yr}</span>
          <button
            onClick={() => setViewYear(yr + 1)} disabled={yr >= maxY} aria-label="Próximo ano"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background/50 transition-colors enabled:hover:border-primary/50 enabled:hover:text-primary disabled:opacity-35"
          ><ChevronRight className="h-4 w-4" /></button>
        </div>
        {isCurrent && <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[11px] font-bold text-primary">temporada atual</span>}

        {played.length > 0 ? (
          <div className="ml-auto flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px]">
            <span className="text-muted-foreground">{played.length} torneio{played.length > 1 ? 's' : ''} jogado{played.length > 1 ? 's' : ''}</span>
            <span className="flex items-center gap-1"><Trophy className="h-3.5 w-3.5 text-gold" /> <b>{titles}</b> título{titles !== 1 ? 's' : ''}</span>
            {best && <span className="text-muted-foreground">melhor: <b className="text-foreground">{best.champion ? '🏆 Campeão' : (best.posLabel || best.placement)}</b> <span className="text-foreground/50">· {best.t}</span></span>}
            <Button size="sm" variant="secondary" className="font-semibold" onClick={() => setCardOpen(true)}><Share2 className="mr-1.5 h-4 w-4" /> Cartão da temporada</Button>
          </div>
        ) : (
          <span className="ml-auto text-[13px] text-muted-foreground">{isCurrent ? 'temporada em andamento' : 'sem participações registradas'}</span>
        )}
      </div>

      <SeasonCard open={cardOpen} year={yr} onClose={() => setCardOpen(false)} />


      <div className="space-y-2">
        {events.map((t: any, i: number) => {
          const inv = t.invites ? t.invites.find((x: any) => x.teamId === u.id) : null
          const confirmed = t.field ? t.field.includes(u.id) : inv && inv.status === 'confirmed'
          const invited = inv && inv.status !== 'declined'
          const done = G.nextTournamentDone.has(eventKey(t))
          const ek = eventKey(t)
          const hist = done ? (u.history.find((h: any) => h.key === ek) || u.history.find((h: any) => h.t === t.name && h.year === t.date.getFullYear())) : null
          const played = hist && !hist.dnp
          const posCls = !hist ? '' : hist.champion ? 'text-gold' : hist.finalPos === 2 ? 'text-[#c0c0c0]' : hist.finalPos <= 4 ? 'text-primary' : hist.dnp ? 'text-red2' : 'text-muted-foreground'
          const isNext = next && next.name === t.name && next.date.getTime() === t.date.getTime()
          const tierLabel = t.tier === 1 ? 'S-TIER' : t.tier === 2 ? 'A-TIER' : 'MINOR'
          const tierCls = t.tier === 1 ? 'bg-[#ffd700]/15 text-[#ffd700]' : t.tier === 2 ? 'bg-[#c0c0c0]/15 text-[#c0c0c0]' : 'bg-[#cd7f32]/15 text-[#cd7f32]'
          return (
            <div
              key={i}
              className={cn(
                'flex items-center gap-3 rounded-xl border bg-card/70 p-3 shadow-sm transition-colors animate-in-fade',
                isNext ? 'border-primary/60 ring-1 ring-inset ring-primary/30' : 'border-border',
                done && 'opacity-55',
              )}
            >
              <div className="flex w-12 shrink-0 flex-col items-center rounded-lg border border-border bg-background/50 py-1.5">
                <span className="font-mono-num text-lg font-extrabold leading-none">{t.date.getDate()}</span>
                <span className="text-[10px] uppercase text-muted-foreground">{MONTHS[t.date.getMonth()]}</span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <b className="text-sm">{t.name}</b>
                  {t.major && <span className="rounded bg-primary/20 px-1.5 py-px text-[10px] font-bold text-primary">MAJOR</span>}
                  <span className={cn('rounded px-1.5 py-px text-[10px] font-bold', tierCls)}>{tierLabel}</span>
                  <span className="rounded bg-secondary px-1.5 py-px text-[10px] font-bold text-muted-foreground">{t.format === 'swiss8' ? 'Suíço 8' : 'Suíço 16'}</span>
                  {t.rewardSlot && <span className="rounded bg-blu/20 px-1.5 py-px text-[10px] font-bold text-blu"><Ticket className="mr-0.5 inline h-3 w-3" /> vaga p/ {t.rewardSlot.targetEventName}</span>}
                  {isNext && <span className="rounded bg-primary px-1.5 py-px text-[10px] font-bold text-primary-foreground">PRÓXIMO</span>}
                </div>
                <div className="mt-0.5 text-xs text-muted-foreground">{flag(t.country)} {t.city} · prêmio {fmtMoney(t.prize)}</div>
                {played && hist.opp && (
                  <div className={cn('mt-1 text-xs', hist.champion ? 'text-gold' : 'text-red2')}>
                    {hist.champion
                      ? <>🏆 Campeão — venceu {flag(hist.oppCountry)} <b>{hist.opp}</b> por <b className="font-mono-num">{hist.us}-{hist.them}</b> na final</>
                      : <>Eliminado por {flag(hist.oppCountry)} <b>{hist.opp}</b> ({hist.round}) — <b className="font-mono-num">{hist.us}-{hist.them}</b></>}
                  </div>
                )}
                {played && !hist.opp && <div className="mt-1 text-xs text-muted-foreground">Campanha encerrada em {hist.placement}</div>}
                {hist && hist.dnp && <div className="mt-1 text-xs text-red2">Não joguei — elenco incompleto</div>}
              </div>
              <div className="shrink-0 text-right text-xs">
                {done
                  ? hist
                    ? <span
                        className={cn('rounded-full px-2 py-1 font-semibold', hist.dnp ? 'bg-[hsl(var(--red))]/15' : !hist.champion && 'bg-secondary', posCls)}
                        style={hist.champion ? { background: 'hsl(var(--gold) / 0.15)' } : undefined}
                      >{hist.champion ? '🏆 Campeão' : hist.dnp ? 'Não joguei' : (hist.posLabel || hist.placement)}</span>
                    : <span className="rounded-full bg-secondary px-2 py-1 text-muted-foreground">Não participei</span>
                  : confirmed ? <span className="rounded-full bg-[hsl(var(--grn))]/15 px-2 py-1 font-semibold text-grn">Confirmado ✓</span>
                    : invited ? <span className="rounded-full bg-primary/15 px-2 py-1 font-semibold text-primary">Convidado</span>
                      : t.invites ? <span className="rounded-full bg-secondary px-2 py-1 text-muted-foreground">Fora</span>
                        : <span className="rounded-full bg-secondary px-2 py-1 text-muted-foreground">Convites em breve</span>}
              </div>
            </div>
          )
        })}
        {events.length === 0 && <Panel><p className="text-sm text-muted-foreground">Sem eventos neste ano.</p></Panel>}
      </div>
    </>
  )
}

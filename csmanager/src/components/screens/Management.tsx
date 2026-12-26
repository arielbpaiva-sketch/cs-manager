import { useEffect, useState } from 'react'
import { useGame, E } from '@/store'
import { fmtMoney, fmtDate, DAYS, computeChemistry, findNextStop, stripTime } from '@/engine'
import { cn } from '@/lib/utils'
import {
  Banknote, Building2, CalendarDays, CircleHelp, ChevronsRight, Crosshair, HeartHandshake, Inbox, ListOrdered, Repeat2, Save, Users,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { TeamPlate, ThemeToggle, Tick } from '@/components/game/primitives'
import Onboarding, { tutorialDone } from './Onboarding'
import Inicio from './views/Inicio'
import Elenco from './views/Elenco'
import Quimica from './views/Quimica'
import Tatica from './views/Tatica'
import Mercado from './views/Mercado'
import Calendario from './views/Calendario'
import Infra from './views/Infra'
import Financeiro from './views/Financeiro'
import Rank from './views/Rank'
import SaveView from './views/SaveView'

const NAV: [string, string, LucideIcon][] = [
  ['inicio', 'Início', Inbox], ['elenco', 'Elenco', Users], ['quimica', 'Química', HeartHandshake], ['tatica', 'Táticas', Crosshair],
  ['mercado', 'Mercado', Repeat2], ['calendario', 'Calendário', CalendarDays], ['infra', 'Infra', Building2], ['financeiro', 'Financeiro', Banknote], ['rank', 'Ranking', ListOrdered], ['save', 'Saves', Save],
]

/** O que o botão grande faz agora: [ação, detalhe]. */
function nextStop(G: any): [string, string] {
  if (G.matchToday) return ['Jogar', G.matchToday.tournament.name]
  if (G.pendingInvite) return ['Convite', G.pendingInvite.tName]
  if (G.pendingOffer) return ['Proposta', G.pendingOffer.playerName]
  if (E.userNegPending()) return ['Negociação', 'aguardando resposta']
  const ns = findNextStop()
  if (!ns) return ['Avançar', '']
  const days = Math.round((stripTime(ns.date).getTime() - stripTime(G.date).getTime()) / 86400000)
  return ['Avançar', `${ns.name} (${days}d)`]
}

export default function Management() {
  const { G } = useGame()
  const [view, setView] = useState('inicio')
  useEffect(() => { window.scrollTo(0, 0) }, [view])
  const [tut, setTut] = useState(() => !tutorialDone())
  const u = E.userTeam()
  E.recalcRanking()

  const alerts = u.roster.filter((p: any) => p.demandPending || p.wantsOut).length
    + (G.pendingInvite ? 1 : 0) + (G.pendingOffer ? 1 : 0) + (E.userNegPending() ? 1 : 0)
  const unseen = (G.news || []).filter((n: any) => !n.seen).length
  const waiting = !!(G.matchToday || G.pendingInvite || G.pendingOffer || E.userNegPending())
  const [act, detail] = nextStop(G)

  function onAdvance() {
    if (G.matchToday) { E.enterTournament(); return }
    if (G.pendingInvite || G.pendingOffer || E.userNegPending()) { setView('inicio'); return }
    const before = G.news.length
    E.advance()
    const g2 = E.getState()
    // pulou os dias e algo novo apareceu → leva pra caixa de entrada
    if (g2.news.length !== before || g2.matchToday || g2.pendingInvite || g2.pendingOffer || E.userNegPending()) setView('inicio')
  }

  const chem = computeChemistry(u)
  const stats: [string, string, string | number][] = [
    ['Caixa', fmtMoney(u.budget), u.budget], ['Ranking', `${u.rank}º`, u.rank], ['Moral', String(u.morale), u.morale], ['Química', String(chem), chem],
  ]

  return (
    <div className="flex min-h-screen flex-col">
      <header className="on-team sticky top-0 z-40 flex h-[72px] items-center gap-3 px-3 lg:gap-4 lg:pl-3 lg:pr-5">
        <TeamPlate name={u.name} size={56} />
        <div className="min-w-0">
          <div className="wide truncate text-xl font-black leading-tight">{u.name}</div>
          <div className="num truncate text-sm font-medium">{DAYS[G.date.getDay()]}, {fmtDate(G.date)}<span className="hidden xl:inline">, temporada {G.season}</span></div>
        </div>
        <dl className="ml-auto hidden items-center gap-6 md:flex">
          {stats.map(([l, v, key]) => (
            <div key={l} className="flex flex-col-reverse text-right">
              <dt className="text-xs font-semibold">{l}</dt>
              <dd className={cn('num wide text-lg font-extrabold leading-tight', l === 'Caixa' && u.budget < 0 && 'rounded-sm bg-ink px-1 text-red2')}><Tick value={key}>{v}</Tick></dd>
            </div>
          ))}
        </dl>
        <div className="ml-auto flex items-center gap-1 md:ml-2">
          <button type="button" onClick={() => setTut(true)} aria-label="Como jogar" title="Como jogar" className="hidden h-9 w-9 items-center justify-center rounded-lg transition-colors hover:bg-ink/10 sm:flex"><CircleHelp className="h-[18px] w-[18px]" /></button>
          <ThemeToggle className="hover:bg-ink/10" />
          <button type="button" onClick={onAdvance}
            className="ml-1 flex h-12 max-w-[300px] items-center gap-3 rounded-lg bg-ink pl-4 pr-3 text-left text-plate transition-transform active:translate-y-px">
            <span className="min-w-0">
              <span className="block text-base font-bold leading-tight">{act}</span>
              {detail && <span className="hidden truncate text-xs leading-tight text-plate/80 sm:block">{detail}</span>}
            </span>
            <ChevronsRight className={cn('h-5 w-5 shrink-0', waiting && 'now')} />
          </button>
        </div>
      </header>

      <div className="flex flex-1 flex-col lg:flex-row">
        <nav aria-label="Seções" className="z-30 flex shrink-0 gap-0.5 overflow-x-auto bg-card p-2 lg:sticky lg:top-[72px] lg:h-[calc(100vh-72px)] lg:w-[172px] lg:flex-col lg:overflow-y-auto">
          {NAV.map(([k, l, Icon]) => {
            const badge = k === 'inicio' ? (alerts || (view !== 'inicio' ? unseen : 0)) : 0
            return (
              <button key={k} type="button" onClick={() => setView(k)} aria-current={view === k ? 'page' : undefined}
                className={cn('flex h-10 shrink-0 items-center gap-2.5 rounded-lg px-3 text-sm font-semibold transition-colors',
                  view === k ? 'bg-foreground text-background' : 'text-muted-foreground hover:bg-raised hover:text-foreground')}>
                <span>{l}</span>
                <Icon className="order-first h-[18px] w-[18px] shrink-0" />
                {badge > 0 && <span className={cn('num ml-auto rounded-sm px-1.5 text-xs font-bold', alerts ? 'bg-red2 text-status-ink' : 'on-team')} title={alerts ? `${alerts} alerta${alerts > 1 ? 's' : ''}` : `${unseen} não lida${unseen > 1 ? 's' : ''}`}>{badge}</span>}
              </button>
            )
          })}
        </nav>

        <main key={view} className="enter mx-auto w-full min-w-0 max-w-[1500px] flex-1 p-4 pb-10 lg:p-6">
          {view === 'inicio' && <Inicio onNav={setView} />}
          {view === 'elenco' && <Elenco />}
          {view === 'quimica' && <Quimica />}
          {view === 'tatica' && <Tatica />}
          {view === 'mercado' && <Mercado />}
          {view === 'calendario' && <Calendario />}
          {view === 'infra' && <Infra />}
          {view === 'financeiro' && <Financeiro />}
          {view === 'rank' && <Rank />}
          {view === 'save' && <SaveView />}
        </main>
      </div>

      <Onboarding open={tut} onClose={() => setTut(false)} orgName={u.name} />
    </div>
  )
}

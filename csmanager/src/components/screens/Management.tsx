import { useState } from 'react'
import { useGame, E } from '@/store'
import {
  fmtMoney, fmtDate, DAYS, computeChemistry, findNextStop, stripTime,
} from '@/engine'
import { cn } from '@/lib/utils'
import { ChevronLeft, ChevronRight, ChevronsRight, ChevronRight as Caret, HelpCircle } from 'lucide-react'
import { Crest, ThemeToggle } from '@/components/game/primitives'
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

const NAV: [string, string][] = [
  ['inicio', 'Início'], ['elenco', 'Elenco'], ['quimica', 'Química'], ['tatica', 'Táticas'],
  ['mercado', 'Mercado'], ['calendario', 'Calendário'], ['infra', 'Infra'], ['financeiro', 'Financeiro'], ['rank', 'Ranking'], ['save', 'Saves'],
]

function nextStopLabel(G: any) {
  if (G.matchToday) return `JOGAR · ${G.matchToday.tournament.name}`
  if (G.pendingInvite) return `CONVITE · ${G.pendingInvite.tName}`
  if (G.pendingOffer) return `PROPOSTA · ${G.pendingOffer.playerName}`
  if (E.userNegPending()) return `NEGOCIAÇÃO aguardando resposta`
  const ns = findNextStop()
  if (!ns) return 'Avançar'
  const days = Math.round((stripTime(ns.date).getTime() - stripTime(G.date).getTime()) / 86400000)
  return `Avançar · ${ns.name} (${days}d)`
}

function StatChip({ label, value, tone }: { label: string; value: React.ReactNode; tone?: string }) {
  return (
    <div className="flex flex-col rounded-lg border border-foreground/10 bg-foreground/[0.06] px-2.5 py-1 leading-tight backdrop-blur-sm">
      <span className="text-[9px] font-semibold uppercase tracking-wider text-foreground/55">{label}</span>
      <span className={cn('font-mono-num text-sm font-bold', tone)}>{value}</span>
    </div>
  )
}

const NAV_LABEL: Record<string, string> = Object.fromEntries(NAV)

const NAV_KEYS = NAV.map(([k]) => k)

export default function Management() {
  const { G } = useGame()
  const [view, setView] = useState('inicio')
  const [tut, setTut] = useState(() => !tutorialDone())
  const navIdx = NAV_KEYS.indexOf(view)
  const canBack = navIdx > 0
  const canFwd = navIdx >= 0 && navIdx < NAV_KEYS.length - 1
  const u = E.userTeam()
  E.recalcRanking()

  const next = findNextStop()
  const alerts = u.roster.filter((p: any) => p.demandPending || p.wantsOut).length
    + (G.pendingInvite ? 1 : 0) + (G.pendingOffer ? 1 : 0) + (E.userNegPending() ? 1 : 0)
  const unseen = (G.news || []).filter((n: any) => !n.seen).length

  function onAdvance() {
    if (G.matchToday) { E.enterTournament(); return }
    if (G.pendingInvite || G.pendingOffer || E.userNegPending()) { setView('inicio'); return }
    const before = G.news.length
    E.advance()
    const g2 = E.getState()
    // pulou os dias e algo novo apareceu → leva pra caixa de entrada
    if (g2.news.length !== before || g2.matchToday || g2.pendingInvite || g2.pendingOffer || E.userNegPending()) setView('inicio')
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* ===== Branded top bar ===== */}
      <header className="bar-grad deco-underline sticky top-0 z-40 border-b border-white/10 shadow-lg">
        <div className="mx-auto flex max-w-[1320px] items-center gap-3 px-3 py-2.5 sm:px-5">
          <div className="flex items-center">
            <button
              onClick={() => canBack && setView(NAV_KEYS[navIdx - 1])}
              disabled={!canBack}
              aria-label="Seção anterior"
              title={canBack ? `Ir para ${NAV_LABEL[NAV_KEYS[navIdx - 1]]}` : undefined}
              className="flex h-8 w-7 items-center justify-center rounded-l-lg border border-border bg-card/60 transition-colors enabled:hover:border-primary/50 enabled:hover:text-primary disabled:opacity-35"
            ><ChevronLeft className="h-4 w-4" /></button>
            <button
              onClick={() => canFwd && setView(NAV_KEYS[navIdx + 1])}
              disabled={!canFwd}
              aria-label="Próxima seção"
              title={canFwd ? `Ir para ${NAV_LABEL[NAV_KEYS[navIdx + 1]]}` : undefined}
              className="flex h-8 w-7 items-center justify-center rounded-r-lg border border-l-0 border-border bg-card/60 transition-colors enabled:hover:border-primary/50 enabled:hover:text-primary disabled:opacity-35"
            ><ChevronRight className="h-4 w-4" /></button>
          </div>
          <Crest country={u.country} name={u.name} size={42} />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 truncate text-[15px] font-extrabold leading-tight">
              {u.name}
              <Caret className="h-3.5 w-3.5 text-foreground/35" />
              <span className="font-semibold text-primary">{NAV_LABEL[view]}</span>
            </div>
            <div className="text-[11px] text-foreground/55">{DAYS[G.date.getDay()]}, {fmtDate(G.date)} · Temporada {G.season}</div>
          </div>

          <div className="ml-auto hidden items-center gap-2 lg:flex">
            <StatChip label="Caixa" value={fmtMoney(u.budget)} tone={u.budget < 0 ? 'text-red2' : 'text-grn'} />
            <StatChip label="Rank" value={`#${u.rank}`} tone="text-primary" />
            <StatChip label="Moral" value={u.morale} />
            <StatChip label="Química" value={computeChemistry(u)} />
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setTut(true)}
              aria-label="Como jogar"
              title="Como jogar"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-card/60 text-foreground/70 transition-colors hover:border-primary/50 hover:text-primary"
            ><HelpCircle className="h-4 w-4" /></button>
            <ThemeToggle />
            <button
              onClick={onAdvance}
              className={cn(
                'cta-grad flex items-center gap-1.5 rounded-lg px-3 py-2 text-[13px] font-bold transition sm:px-4',
                (G.matchToday || G.pendingInvite || G.pendingOffer || E.userNegPending()) && 'animate-pulse',
              )}
            >
              <span className="hidden truncate sm:inline">{nextStopLabel(G)}</span>
              <span className="sm:hidden">{G.matchToday ? 'Jogar' : G.pendingInvite ? 'Convite' : G.pendingOffer ? 'Proposta' : E.userNegPending() ? 'Negociar' : 'Avançar'}</span>
              <ChevronsRight className="h-4 w-4 shrink-0" />
            </button>
          </div>
        </div>

        {/* nav row */}
        <nav className="mx-auto flex max-w-[1320px] items-center gap-0.5 overflow-x-auto px-2 sm:px-4">
          {NAV.map(([k, l]) => (
            <button
              key={k}
              onClick={() => setView(k)}
              className={cn(
                'relative whitespace-nowrap px-3 py-2.5 text-[13px] font-semibold transition-colors',
                view === k ? 'text-primary' : 'text-foreground/55 hover:text-foreground',
              )}
            >
              {l}
              {k === 'inicio' && unseen > 0 && view !== 'inicio' && <span className="absolute right-0.5 top-1.5 h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />}
              {view === k && <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-primary" />}
            </button>
          ))}
          {/* mobile stat strip */}
          <div className="ml-auto hidden items-center gap-1.5 pr-1 md:flex lg:hidden">
            <span className="font-mono-num text-xs font-bold text-grn">{fmtMoney(u.budget)}</span>
            <span className="font-mono-num text-xs font-bold text-primary">#{u.rank}</span>
          </div>
        </nav>
      </header>

      {/* ===== Content ===== */}
      <main className="mx-auto w-full max-w-[1320px] flex-1 px-3 py-4 pb-16 sm:px-5">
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

      {/* ===== Bottom status bar ===== */}
      <footer className="sticky bottom-0 z-30 border-t border-white/10 bg-card/85 backdrop-blur">
        <div className="mx-auto flex max-w-[1320px] items-center gap-4 px-3 py-1.5 text-[12px] sm:px-5">
          <span className="flex items-center gap-1.5">
            <span className="text-foreground/45">Caixa</span>
            <b className={cn('font-mono-num', u.budget < 0 ? 'text-red2' : 'text-grn')}>{fmtMoney(u.budget)}</b>
          </span>
          {next && (
            <span className="flex items-center gap-1.5 truncate text-foreground/70">
              <span className="text-foreground/45">Próximo</span>
              <span className="truncate">{next.name}</span>
              <span className="shrink-0 text-foreground/45">({Math.max(0, Math.round((stripTime(next.date).getTime() - stripTime(G.date).getTime()) / 86400000))}d)</span>
            </span>
          )}
          <button onClick={() => setView('inicio')} className="ml-auto shrink-0">
            {alerts > 0
              ? <span className="rounded-full bg-red2/15 px-2 py-0.5 font-semibold text-red2">{alerts} alerta{alerts > 1 ? 's' : ''}</span>
              : <span className="text-foreground/45">sem alertas</span>}
          </button>
        </div>
      </footer>

      <Onboarding open={tut} onClose={() => setTut(false)} orgName={u.name} />
    </div>
  )
}

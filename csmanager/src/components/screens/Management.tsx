import { useState } from 'react'
import { useGame, E } from '@/store'
import {
  fmtMoney, fmtDate, DAYS, computeChemistry, findNextStop, stripTime,
} from '@/engine'
import { cn } from '@/lib/utils'
import { Crest, ThemeToggle } from '@/components/game/primitives'
import Inicio from './views/Inicio'
import Elenco from './views/Elenco'
import Quimica from './views/Quimica'
import Tatica from './views/Tatica'
import Mercado from './views/Mercado'
import Calendario from './views/Calendario'
import Infra from './views/Infra'
import Rank from './views/Rank'
import SaveView from './views/SaveView'

const NAV: [string, string][] = [
  ['inicio', 'Início'], ['elenco', 'Elenco'], ['quimica', 'Química'], ['tatica', 'Táticas'],
  ['mercado', 'Mercado'], ['calendario', 'Calendário'], ['infra', 'Infra'], ['rank', 'Ranking'], ['save', 'Saves'],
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

export default function Management() {
  const { G } = useGame()
  const [view, setView] = useState('inicio')
  const u = E.userTeam()
  E.recalcRanking()

  return (
    <div className="flex min-h-screen flex-col">
      {/* ===== Branded top bar ===== */}
      <header className="bar-grad sticky top-0 z-40 border-b border-white/10 shadow-lg">
        <div className="mx-auto flex max-w-[1320px] items-center gap-3 px-3 py-2.5 sm:px-5">
          <Crest country={u.country} name={u.name} size={42} />
          <div className="min-w-0">
            <div className="truncate text-[15px] font-extrabold leading-tight">{u.name}</div>
            <div className="text-[11px] text-foreground/55">{DAYS[G.date.getDay()]}, {fmtDate(G.date)} · Temporada {G.season}</div>
          </div>

          <div className="ml-auto hidden items-center gap-2 lg:flex">
            <StatChip label="Caixa" value={fmtMoney(u.budget)} tone={u.budget < 0 ? 'text-red2' : 'text-grn'} />
            <StatChip label="Rank" value={`#${u.rank}`} tone="text-primary" />
            <StatChip label="Moral" value={u.morale} />
            <StatChip label="Química" value={computeChemistry(u)} />
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              onClick={() => { if (G.matchToday) E.enterTournament(); else if (G.pendingInvite || G.pendingOffer) setView('inicio'); else if (E.userNegPending()) setView('mercado'); else E.advance() }}
              className={cn(
                'cta-grad flex items-center gap-1.5 rounded-lg px-3 py-2 text-[13px] font-bold transition sm:px-4',
                (G.matchToday || G.pendingInvite || G.pendingOffer || E.userNegPending()) && 'animate-pulse',
              )}
            >
              <span className="hidden truncate sm:inline">{nextStopLabel(G)}</span>
              <span className="sm:hidden">{G.matchToday ? 'Jogar' : G.pendingInvite ? 'Convite' : G.pendingOffer ? 'Proposta' : E.userNegPending() ? 'Negociar' : 'Avançar'}</span>
              <span>▶▶</span>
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
        {view === 'rank' && <Rank />}
        {view === 'save' && <SaveView />}
      </main>
    </div>
  )
}

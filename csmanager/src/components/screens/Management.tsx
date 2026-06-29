import { useState } from 'react'
import { useGame, E } from '@/store'
import {
  fmtMoney, flag, fmtDate, DAYS, computeChemistry, teamStrength, findNextStop, stripTime,
} from '@/engine'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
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
  ['inicio', '🏠 Início'], ['elenco', '👥 Elenco'], ['quimica', '🔗 Química'], ['tatica', '♟️ Táticas & Mapas'],
  ['mercado', '💱 Mercado'], ['calendario', '📅 Calendário'], ['infra', '🏢 Infra'], ['rank', '🏆 Ranking'], ['save', '💾 Saves'],
]

function nextStopLabel(G: any) {
  if (G.matchToday) return `🎮 JOGAR: ${G.matchToday.tournament.name}`
  const ns = findNextStop()
  if (!ns) return 'Avançar ▶'
  const days = Math.round((stripTime(ns.date).getTime() - stripTime(G.date).getTime()) / 86400000)
  return `Avançar · ${ns.name} (${days}d)`
}

export default function Management() {
  const { G } = useGame()
  const [view, setView] = useState('inicio')
  const u = E.userTeam()
  E.recalcRanking()

  const stats = [
    { label: '💰 Caixa', value: fmtMoney(u.budget), tone: u.budget < 0 ? 'text-red2' : 'text-grn' },
    { label: '📊 Valve Rank', value: `#${u.rank}` },
    { label: '😀 Moral', value: u.morale },
    { label: '🔗 Química', value: computeChemistry(u) },
  ]

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-[230px] shrink-0 flex-col gap-2.5 overflow-auto border-r border-border bg-card/60 p-3 backdrop-blur md:flex">
        <div>
          <div className="text-base font-extrabold leading-tight">{flag(u.country)} {u.name}</div>
          <div className="mt-0.5 text-[11px] text-muted-foreground">{DAYS[G.date.getDay()]}, {fmtDate(G.date)} · Temp. {G.season}</div>
        </div>
        <Button
          className={cn('w-full font-bold', G.matchToday && 'animate-pulse')}
          variant={G.matchToday ? 'default' : 'secondary'}
          onClick={() => { if (G.matchToday) E.enterTournament(); else E.advance() }}
        >
          {nextStopLabel(G)} ▶
        </Button>
        <div className="flex flex-col gap-1.5">
          {stats.map(s => (
            <div key={s.label} className="flex items-center justify-between rounded-lg border border-border bg-background/60 px-2.5 py-1.5 text-xs">
              <span className="text-muted-foreground">{s.label}</span>
              <b className={cn('font-mono-num', (s as any).tone || 'text-primary')}>{s.value}</b>
            </div>
          ))}
        </div>
        <nav className="mt-1 flex flex-col gap-0.5">
          {NAV.map(([k, l]) => (
            <button
              key={k}
              onClick={() => setView(k)}
              className={cn(
                'rounded-lg px-3 py-2 text-left text-sm font-semibold transition-colors',
                view === k ? 'bg-secondary text-primary' : 'text-muted-foreground hover:bg-secondary/60 hover:text-foreground',
              )}
            >
              {l}
            </button>
          ))}
        </nav>
        <div className="mt-auto pt-2 text-center text-[10px] text-muted-foreground">CS Manager v1.7.0</div>
      </aside>

      {/* Mobile top nav */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="sticky top-0 z-30 flex items-center gap-2 border-b border-border bg-card/80 px-3 py-2 backdrop-blur md:hidden">
          <div className="text-sm font-extrabold">{flag(u.country)} {u.name}</div>
          <span className="ml-1 text-[11px] text-muted-foreground">{fmtMoney(u.budget)} · #{u.rank}</span>
          <Button size="sm" className="ml-auto" variant={G.matchToday ? 'default' : 'secondary'} onClick={() => { if (G.matchToday) E.enterTournament(); else E.advance() }}>
            {G.matchToday ? '🎮 Jogar' : 'Avançar ▶'}
          </Button>
        </div>
        <div className="flex gap-1 overflow-x-auto border-b border-border bg-background/60 px-2 py-1.5 md:hidden">
          {NAV.map(([k, l]) => (
            <button key={k} onClick={() => setView(k)} className={cn('whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-semibold', view === k ? 'bg-secondary text-primary' : 'text-muted-foreground')}>{l}</button>
          ))}
        </div>

        <main className="mx-auto w-full max-w-[1180px] px-3 py-4 pb-20 sm:px-5">
          {view === 'inicio' && <Inicio />}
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
    </div>
  )
}

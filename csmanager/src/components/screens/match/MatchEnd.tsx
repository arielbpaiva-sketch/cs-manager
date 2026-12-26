import { E } from '@/store'
import { flag, perfLabel } from '@/engine'
import { PlayerPhoto } from '@/components/game/PlayerAvatar'
import { TeamPlate, Trend } from '@/components/game/primitives'
import { rivalVars } from '@/components/game/MatchField'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { signed } from '@/lib/text'
import { ArrowRight, Play } from 'lucide-react'
import { RoundStrip, TacticPicker, openPlayer } from './shared'

/** Fim de mapa e fim de série: a tela inteira vira o resultado. */
export default function MatchEnd({ onReview }: { onReview: () => void }) {
  const M = E.getMatch()
  const u = E.userTeam()
  const opp = M.opp
  const need = E.seriesNeed()
  const done = M.series.usMaps >= need || M.series.themMaps >= need
  const won = done ? M.series.usMaps > M.series.themMaps : M.score.us > M.score.them
  const star = (won ? M.usP : M.themP).slice().sort((a: any, b: any) => (b.k - b.d * 0.5) - (a.k - a.d * 0.5))[0]
  const title = done ? (won ? 'Série vencida!' : 'Série perdida') : (won ? 'Mapa vencido' : 'Mapa perdido')

  return (
    <div className="flex min-h-screen flex-col lg:h-screen lg:overflow-hidden" style={rivalVars(u.name, opp.name)}>
      <div className={cn('wipe relative shrink-0 overflow-hidden', won ? 'on-team' : 'bg-card')}>
        <div className="grid items-end gap-6 px-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:px-10">
          <div className="flex flex-col justify-center self-center py-8">
            <h1 className={cn('wide font-black', done ? 'text-5xl xl:text-6xl' : 'text-4xl xl:text-5xl')}>{title}</h1>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
              <TeamPlate name={u.name} size={48} />
              <span className="num wide text-4xl font-black">{done && M.series.bo > 1 ? `${M.series.usMaps} a ${M.series.themMaps}` : `${M.score.us} a ${M.score.them}`}</span>
              <TeamPlate name={opp.name} size={48} />
              <span className="text-base font-semibold">{done && M.series.bo > 1 ? `em mapas. ${M.map}: ${M.score.us} a ${M.score.them}` : M.map}<br />{M.series.label}, MD{M.series.bo}{!done && `, série ${M.series.usMaps} a ${M.series.themMaps}`}</span>
            </div>
          </div>
          {star && (
            <button type="button" onClick={() => openPlayer(star.p.id)} className="hidden items-end gap-4 self-end text-left lg:flex">
              <span className="pb-6 text-right">
                <span className="block text-sm font-semibold">{won ? 'Destaque do mapa' : `Destaque de ${opp.name}`}</span>
                <span className="wide block text-2xl font-black">{star.p.n}</span>
                <span className="num block text-base font-semibold">{star.k} abates, {star.d} mortes</span>
              </span>
              <PlayerPhoto player={star.p} ratio={1.05} face={0.5} className="h-[232px]" />
            </button>
          )}
        </div>
      </div>
      <RoundStrip us={u.name} them={opp.name} history={M.history} />

      <div className="grid min-h-0 flex-1 content-start gap-x-10 gap-y-4 overflow-y-auto p-4 md:grid-cols-2 lg:px-10 lg:pt-6">
        <Board name={u.name} rows={M.usP} mine />
        <Board name={opp.name} rows={M.themP} />
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t bg-card px-4 py-3 lg:px-10">
        <Button variant="ghost" onClick={onReview}>Rever os rounds</Button>
        {done ? (
          <Button size="lg" className="ml-auto" onClick={() => E.seriesDone()}>Continuar<ArrowRight /></Button>
        ) : (
          <>
            <div className="min-w-[280px] flex-1"><TacticPicker wide tactic={M.tactic} aggression={M.aggression} onTactic={k => E.setLiveTactic(k)} onAgg={v => E.setLiveAgg(v)} /></div>
            <div className="flex items-center gap-4">
              {M.nextMap && <span className="text-right text-sm text-muted-foreground">Próximo mapa<b className="block text-lg text-foreground">{M.nextMap}</b></span>}
              <Button size="lg" onClick={() => E.startNextMap()}><Play className="fill-current" />Iniciar próximo mapa</Button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function Board({ name, rows, mine }: { name: string; rows: any[]; mine?: boolean }) {
  const sorted = rows.slice().sort((a: any, b: any) => b.k - a.k)
  return (
    <table className="num w-full self-start text-sm 2xl:text-base">
      <thead>
        <tr className="border-b text-right text-xs text-muted-foreground">
          <th className="py-1.5 text-left text-base font-bold text-foreground"><TeamPlate name={name} size={24} className="mr-2" />{name}</th>
          <th className="w-10" title="Abates">K</th><th className="w-10" title="Mortes">D</th><th className="w-10" title="Assistências">A</th>
          {mine && <><th className="hidden w-12 xl:table-cell" title="Técnico: mira e leitura">Téc</th><th className="hidden w-12 xl:table-cell" title="Mental: confiança">Men</th></>}
          <th className="w-24">Rendimento</th>
        </tr>
      </thead>
      <tbody>
        {sorted.map((x: any) => {
          const perf = perfLabel(x)[0] as string
          const v = (n: number) => n >= 5 ? 'text-grn' : n <= -5 ? 'text-red2' : 'text-muted-foreground'
          return (
            <tr key={x.p.id} className="border-b text-right">
              <td className="py-1.5 text-left"><button className="font-semibold hover:underline" onClick={() => openPlayer(x.p.id)}>{flag(x.p.nat)} {x.p.n}</button> <span className="text-muted-foreground">{x.p.roles[0]}</span></td>
              <td className="text-base font-bold">{x.k}</td><td className="text-muted-foreground">{x.d}</td><td className="text-muted-foreground">{x.a}</td>
              {mine && <><td className={cn('hidden xl:table-cell', v(x.tech))}>{signed(x.tech)}</td><td className={cn('hidden xl:table-cell', v(x.mental))}>{signed(x.mental)}</td></>}
              <td><Trend dir={perf === 'Acima' ? 'up' : perf === 'Abaixo' ? 'down' : 'flat'} className="mr-1" />{perf}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

import { E } from '@/store'
import { fmtMoney, flag, perfLabel } from '@/engine'
import { Notice } from '@/components/game/Panel'
import { PlayerPhoto } from '@/components/game/PlayerAvatar'
import { MatchField, rivalVars } from '@/components/game/MatchField'
import { Seg, Trend } from '@/components/game/primitives'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { roundNote, signed } from '@/lib/text'
import { Brain, Check, Crosshair, Pause, Play, Skull, Star, X } from 'lucide-react'
import { END_ICON, MomentumChart, RoundStrip, TacticPicker, openPlayer } from './shared'

const SPEEDS = [{ id: 1200, label: '0.5x' }, { id: 600, label: '1x' }, { id: 250, label: '2x' }, { id: 60, label: '4x' }]
const mood = (v: number): [string, string] => v >= 5 ? ['acima do esperado', 'text-grn'] : v <= -5 ? ['abaixo do esperado', 'text-red2'] : ['na média', '']

export default function MatchLive({ onBack }: { onBack?: () => void }) {
  const M = E.getMatch()
  const u = E.userTeam()
  const opp = M.opp
  const last = M.history.find((h: any) => typeof h.r === 'number')
  const feed = M.history.filter((h: any) => h !== last)
  const avg = (k: string) => Math.round(M.usP.reduce((s: number, x: any) => s + x[k], 0) / M.usP.length)
  const tech = mood(avg('tech')), mental = mood(avg('mental'))
  // a divisa do placar: ±40 de momentum leva a cor até perto do nome do outro time
  const split = 50 + Math.max(-26, Math.min(26, M.momentum * 0.65))
  const point = !M.ot && !M.finished && (M.score.us === 12 || M.score.them === 12)
  const need = E.seriesNeed()
  const pointTxt = (() => {
    if (!point) return ''
    const us = M.score.us === 12, them = M.score.them === 12
    if (us && them) return 'Round decisivo'
    const decides = us ? M.series.usMaps + 1 >= need : M.series.themMaps + 1 >= need
    return `${decides ? 'Match point' : 'Map point'}, ${us ? u.name : opp.name}`
  })()
  const desk = M.paused && !M.finished
  const HeadIcon = last ? (END_ICON[last.end] || (last.won ? Check : X)) : null

  return (
    <div className="flex min-h-screen flex-col lg:h-screen lg:overflow-hidden" style={rivalVars(u.name, opp.name)}>
      <MatchField split={split}
        us={{ name: u.name, score: M.score.us, sub: <>{M.side === 'CT' ? 'Defendendo' : 'Atacando'} com {fmtMoney(M.usEco)}</> }}
        them={{ name: opp.name, score: M.score.them, sub: <>{M.side === 'CT' ? 'Atacando' : 'Defendendo'} com {fmtMoney(M.themEco)}</> }}>
        <div className="text-2xl font-extrabold">{M.map}</div>
        <div className="text-sm font-semibold">{M.ot ? `Prorrogação ${M.ot.period}, ${M.ot.us} a ${M.ot.them}` : `Round ${M.round}`}</div>
        {pointTxt
          ? <div key={pointTxt} className="stamp mt-1.5 inline-block rounded-md bg-ink px-2.5 py-1 text-sm font-bold text-plate">{pointTxt}</div>
          : <div className="text-sm font-medium" title="Embalo da partida: a divisa do placar avança com o time que vem ganhando rounds, e ele tem vantagem momentânea no próximo.">{M.momentum > 12 ? `Embalo de ${u.name}` : M.momentum < -12 ? `Embalo de ${opp.name}` : `${M.t.name}, ${M.ctx.stage}`}</div>}
      </MatchField>
      <RoundStrip us={u.name} them={opp.name} history={M.history} live={!M.finished} />

      <div className="grid min-h-0 flex-1 grid-cols-2 gap-px lg:grid-cols-[272px_minmax(0,1fr)_272px] 2xl:grid-cols-[372px_minmax(0,1fr)_372px]">
        <Lineup rows={M.usP} mine className="order-2 lg:order-1" />
        {/* pausado: a mesa do treinador ganha a coluna inteira, da manchete ao rodapé */}
        <div className={cn('order-1 col-span-2 grid min-h-0 gap-5 px-4 pt-4 lg:order-2 lg:col-span-1 lg:px-6 lg:pt-5', desk && 'pb-4 lg:grid-cols-[minmax(0,1fr)_336px] lg:pr-4 lg:pt-4')}>
          <div className="flex min-h-0 min-w-0 flex-col">
            <div className="flex min-h-[64px] items-start gap-3" aria-live="polite">
              {last && HeadIcon ? (
                <>
                  <span key={'i' + last.r} className={cn('stamp flex h-12 w-12 shrink-0 items-center justify-center rounded-lg text-ink', last.won ? 'bg-team' : 'bg-rival')}><HeadIcon className="h-7 w-7" strokeWidth={2.2} /></span>
                  <h1 key={last.r} className={cn('enter narrow font-bold', desk ? 'text-xl 2xl:text-2xl' : 'text-2xl 2xl:text-3xl')}>{roundNote(last.note)}</h1>
                </>
              ) : <h1 className="narrow text-2xl font-bold text-muted-foreground">Aguardando primeiro round...</h1>}
            </div>
            <ol className="mt-2 max-h-64 min-h-0 flex-1 overflow-y-auto lg:max-h-none" tabIndex={0} aria-label="Transmissão round a round">
              {feed.map((h: any, i: number) => (
                <li key={M.history.length - i} className="grid grid-cols-[34px_44px_minmax(0,1fr)] gap-2 border-t py-1.5 text-sm 2xl:grid-cols-[42px_56px_minmax(0,1fr)] 2xl:py-2 2xl:text-base">
                  <span className="num text-muted-foreground">{typeof h.r === 'number' ? `R${h.r}` : h.r}</span>
                  <b className={cn('num', h.cls === 'win' ? 'text-primary' : 'text-foreground')}>{h.score}</b>
                  <span className={cn(typeof h.r === 'number' ? 'text-muted-foreground' : 'font-semibold')}>{roundNote(h.note)}</span>
                </li>
              ))}
            </ol>
            <div className={cn('hidden pt-2 lg:block', !desk && 'pb-3')}>
              <div className="mb-1 flex justify-between text-xs font-semibold text-muted-foreground"><span>Momentum por round</span><span className="num">{signed(M.momentum)}</span></div>
              <MomentumChart history={M.history} height={56} />
            </div>
          </div>
          {desk && <PauseDesk />}
        </div>
        <Lineup rows={M.themP} className="order-3" />
      </div>

      <div className="sticky bottom-0 z-10 flex min-h-[64px] flex-wrap items-center gap-x-4 gap-y-2 border-t bg-card px-4 py-2.5 lg:static lg:px-6">
        {M.finished ? <Button onClick={onBack}>Voltar ao resultado</Button> : (
          <>
            <Button className="w-[128px]" onClick={() => E.togglePause()}>{M.paused ? <><Play className="fill-current" />Retomar</> : <><Pause className="fill-current" />Pause tático</>}</Button>
            <Seg label="Velocidade" options={SPEEDS} value={M.speed} onChange={v => E.setSpeed(v)} />
            <Button variant="secondary" disabled={M.timeoutsLeft <= 0} onClick={() => E.callTimeout()}>Timeout ({M.timeoutsLeft})</Button>
            <Button variant="secondary" disabled={!M.talkOpen || M.pepLeft <= 0} title={!M.talkOpen ? 'Só em timeout ou virada de lado' : M.pepLeft <= 0 ? 'Já usado nesta parada' : 'Motiva o time todo'} onClick={() => E.pepTalk()}>Pep talk</Button>
            <div className="ml-auto hidden gap-6 text-sm text-muted-foreground xl:flex">
              <span title="Mira e leitura do time">Técnico <b className={tech[1] || 'text-foreground'}>{tech[0]}</b></span>
              <span title="Confiança do time">Mental <b className={mental[1] || 'text-foreground'}>{mental[0]}</b></span>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

/** Os cinco de cada lado, na ordem do lineup. Quem morreu no último round fica apagado. */
function Lineup({ rows, mine, className }: { rows: any[]; mine?: boolean; className?: string }) {
  const topK = Math.max(1, ...rows.map((x: any) => x.k))
  return (
    <div className={cn('grid min-h-0 auto-rows-fr gap-px', className)}>
      {rows.map((x: any) => {
        const perf = perfLabel(x)[0] as string
        const dead = x._rd > 0
        const v = (n: number) => n >= 5 ? 'text-grn' : n <= -5 ? 'text-red2' : ''
        return (
          <button key={x.p.id} type="button" onClick={() => openPlayer(x.p.id)} title={`${x.p.n}: ${x.k} abates, ${x.d} mortes, ${x.a} assistências. Rendimento: ${perf.toLowerCase()} do esperado`}
            className={cn('group flex min-h-[72px] min-w-0 items-stretch bg-card text-left transition-colors hover:bg-raised focus-visible:outline-offset-[-3px]', !mine && 'flex-row-reverse text-right')}>
            <span className="relative w-[76px] shrink-0 overflow-hidden lg:w-[92px] 2xl:w-[156px]">
              <PlayerPhoto player={x.p} dim={dead} ratio={0.96} face={0.58} className="absolute inset-0 !aspect-auto h-full w-full" />
            </span>
            <span className={cn('flex min-w-0 flex-1 flex-col justify-center px-3', dead && 'text-muted-foreground')}>
              <span className={cn('flex items-center gap-1', !mine && 'flex-row-reverse')}>
                <span className="truncate text-base font-bold leading-tight group-hover:underline 2xl:text-lg">{x.p.n}</span>
                {x.k === topK && <Star aria-label="mais abates do time" className="h-3.5 w-3.5 shrink-0 fill-current text-gold" />}
              </span>
              <span className="truncate text-xs text-muted-foreground">{flag(x.p.nat)} {x.p.roles[0]}</span>
              <span className={cn('num mt-0.5 flex items-baseline gap-2.5', !mine && 'flex-row-reverse')}>
                <b key={x.k} className={cn('wide text-xl font-extrabold leading-none 2xl:text-2xl', x._rk > 0 && 'tick')}>{x.k}</b>
                <span className="whitespace-nowrap text-sm text-muted-foreground">{x.d} D</span>
                <span className="whitespace-nowrap text-sm text-muted-foreground">{x.a} A</span>
                <Trend dir={perf === 'Acima' ? 'up' : perf === 'Abaixo' ? 'down' : 'flat'} />
              </span>
              {mine && <span className="num mt-0.5 hidden gap-2 text-xs text-muted-foreground lg:flex"><span>Téc <b className={v(x.tech)}>{signed(x.tech)}</b></span><span>Men <b className={v(x.mental)}>{signed(x.mental)}</b></span></span>}
            </span>
            {x._rk > 0 && (
              <span key={`${x.k}`} className={cn('stamp my-2 flex h-fit shrink-0 flex-col gap-0.5 rounded-sm p-0.5 text-ink', mine ? 'mr-2 bg-team' : 'ml-2 bg-rival')} title={`${x._rk} abate(s) no último round`}>
                {Array.from({ length: Math.min(5, x._rk) }, (_, i) => <Skull key={i} className="h-3 w-3" strokeWidth={2.5} />)}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

/** Com o jogo parado: tática e conversa. */
function PauseDesk() {
  const M = E.getMatch()
  const off = !M.talkOpen || M.talkLeft <= 0
  return (
    <aside className="enter min-h-0 overflow-y-auto rounded-lg bg-card p-4" aria-label="Pausa tática">
      <TacticPicker tactic={M.tactic} aggression={M.aggression} onTactic={k => E.setLiveTactic(k)} onAgg={v => E.setLiveAgg(v)} />
      <h2 className="mb-1.5 mt-4 text-base font-bold">Conversar</h2>
      {M.halfTalk && <Notice tone="ok" className="mb-1.5">Intervalo / troca de lado: bom momento para corrigir.</Notice>}
      {!M.talkOpen && <Notice className="mb-1.5">Conversa só durante timeout ou virada de lado.</Notice>}
      {M.talkOpen && M.talkLeft <= 0 && <Notice className="mb-1.5">Você já conversou com um jogador nesta parada. Recarrega no próximo timeout / troca de lado.</Notice>}
      {M.lastTalk && <Notice className="mb-1.5">{M.lastTalk}</Notice>}
      {M.usP.map((x: any) => (
        <div key={x.p.id} className="flex items-center justify-between gap-2 py-0.5 text-sm">
          <span className="min-w-0 truncate font-semibold">{x.p.n}</span>
          <span className="flex shrink-0 gap-1">
            <Button size="sm" variant="secondary" className="px-2" title="Ajusta a leitura tática: corrige leitura e posicionamento" disabled={off} onClick={() => E.talkToPlayer(x.p.id, 'tech')}><Crosshair />Leitura</Button>
            <Button size="sm" variant="secondary" className="px-2" title="Recupera a confiança: melhora o lado mental" disabled={off} onClick={() => E.talkToPlayer(x.p.id, 'mental')}><Brain />Confiança</Button>
          </span>
        </div>
      ))}
    </aside>
  )
}

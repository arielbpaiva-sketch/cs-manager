import { useState } from 'react'
import { useGame, E } from '@/store'
import { fmtMoney, flag, teamMapStrength, effectiveOv, scaleColor, perfLabel, scoutData, teamPrimaryHSL } from '@/engine'
import { Panel, Notice } from '@/components/game/Panel'
import { PlayerAvatar } from '@/components/game/PlayerAvatar'
import { TacticalBoard } from '@/components/game/TacticalBoard'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { cn } from '@/lib/utils'
import {
  Search, TrendingUp, Map as MapIcon, Swords, Radio, BarChart3, MessagesSquare,
  Crosshair, Brain, Star, Bomb, ShieldCheck, Clock, Skull, Check, X, Trophy, Lightbulb,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

const TIP_KEY = 'csm_matchtip_done'
/** Dica discreta e dispensável para novatos, no topo da preparação. */
function FirstTimeTip() {
  const [show, setShow] = useState(() => { try { return localStorage.getItem(TIP_KEY) !== '1' } catch { return false } })
  if (!show) return null
  const dismiss = () => { try { localStorage.setItem(TIP_KEY, '1') } catch { /* ignore */ } setShow(false) }
  return (
    <div className="mb-4 flex items-start gap-2 rounded-lg border border-primary/30 bg-primary/10 px-3 py-2.5 text-[13px]">
      <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
      <div className="flex-1 leading-relaxed">
        <b>Primeira vez?</b> Deixe o IGL escolher o mapa, ajuste a postura se quiser e clique <b>Iniciar mapa</b> — o coach e o IGL conduzem o resto. Sem tempo pra jogar tudo? Use <b>Simular resultado</b>.
      </div>
      <button onClick={dismiss} aria-label="Dispensar dica" className="shrink-0 rounded p-0.5 text-muted-foreground/60 transition hover:bg-foreground/10 hover:text-foreground"><X className="h-3.5 w-3.5" /></button>
    </div>
  )
}

const END_ICON: Record<string, LucideIcon> = { bomb: Bomb, defuse: ShieldCheck, time: Clock, elim: Skull }
const END_LABEL: Record<string, string> = { bomb: 'Bomba explodiu', defuse: 'Bomba desarmada', time: 'Tempo esgotado', elim: 'Eliminação' }

/** Faixa de rounds estilo HLTV: cor por lado (CT azul / TR laranja), ícone por
 *  tipo de fim, fundo verde/vermelho por vitória/derrota. */
function RoundTimeline({ history }: { history: any[] }) {
  const rounds = history.filter((h: any) => typeof h.r === 'number').slice().reverse()
  if (!rounds.length) return null
  return (
    <div className="overflow-x-auto pb-1">
      <div className="flex gap-1">
        {rounds.map((h: any, i: number) => (
          <div key={i} className="flex shrink-0 flex-col items-center gap-0.5" title={`Round ${h.r} · ${h.side} · ${h.won ? 'ganho' : 'perdido'}${h.end ? ' · ' + END_LABEL[h.end] : ''}`}>
            <div
              className={cn('flex h-6 w-6 items-center justify-center rounded', h.won ? 'bg-[hsl(var(--grn))]/20 text-grn' : 'bg-[hsl(var(--red))]/15 text-red2')}
              style={{ boxShadow: `inset 0 2.5px 0 ${h.side === 'CT' ? 'hsl(var(--blu))' : 'hsl(var(--primary))'}` }}
            >
              {(() => { const Ic = END_ICON[h.end]; return Ic ? <Ic className="h-3.5 w-3.5" /> : (h.won ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />) })()}
            </div>
            <span className="font-mono-num text-[9px] text-muted-foreground">{h.r}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

/** Mini-gráfico de momentum round a round (−100..100), 0 no centro. */
function MomGraph({ history }: { history: any[] }) {
  const moms = history.filter((h: any) => typeof h.r === 'number').slice().reverse().map((h: any) => h.mom ?? 0)
  if (moms.length < 2) return null
  const w = Math.max(80, moms.length * 12), h = 30, mid = h / 2
  const pts = moms.map((m: number, i: number) => `${((i / (moms.length - 1)) * w).toFixed(1)},${(mid - (m / 100) * (mid - 2)).toFixed(1)}`).join(' ')
  const up = moms[moms.length - 1] >= 0
  return (
    <svg width="100%" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" height={h} className="mt-1">
      <line x1="0" y1={mid} x2={w} y2={mid} stroke="hsl(var(--border))" strokeWidth="1" strokeDasharray="3 3" />
      <polyline points={pts} fill="none" stroke={up ? 'hsl(var(--grn))' : 'hsl(var(--red))'} strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  )
}

const TACTICS: [string, string, string][] = [
  ['default', 'Padrão', 'Equilíbrio entre agressão e controle'],
  ['aggressive', 'Agressiva', 'Pressão, entries rápidas (alto risco/retorno)'],
  ['contact', 'Contato', 'Duelos de aim, ritmo alto'],
  ['tactical', 'Tática', 'Execuções lentas, uso de utility'],
  ['anti', 'Anti-strat', 'Counterar tendências do rival'],
  ['eco-heavy', 'Econômica', 'Força buy, guarda dinheiro'],
]

export default function MatchScreen() {
  const { M } = useGame()
  if (!M) return null
  return M.phase === 'setup' ? <Setup /> : <Live />
}

/* ----------------- SETUP ----------------- */
function Setup() {
  const M = E.getMatch()
  const u = E.userTeam()
  const opp = M.opp
  const sd = scoutData(opp)
  const mapNo = M.series.usMaps + M.series.themMaps + 1

  return (
    <div className="min-h-screen">
      <MatchHead left={<><div className="text-lg font-bold">{flag(u.country)} {u.name}</div><small className="text-muted-foreground">{M.t.name} · {M.ctx.stage} · MD{M.series.bo} (série {M.series.usMaps}-{M.series.themMaps})</small></>}
        mid={<div className="text-[13px] text-muted-foreground">PREPARAÇÃO · MAPA {mapNo}</div>}
        right={<><div className="text-lg font-bold">{flag(opp.country)} {opp.name}</div><small className="text-muted-foreground">Rank #{opp.rank || '?'}</small></>} />

      <div className="mx-auto w-full max-w-[760px] px-5 py-5">
        <FirstTimeTip />
        <Panel>
          <h2 className="mb-3 flex items-center gap-1.5 text-[15px] font-bold"><Search className="h-4 w-4 text-gold" /> Scouting do adversário</h2>
          <div className="text-[13px] leading-relaxed">
            Força estimada: <b>{sd.strength}</b><br />
            {sd.awp && <>• AWPer: <b>{sd.awp.n}</b> (OV {sd.awp.ov})<br /></>}
            {sd.igl && <>• IGL: <b>{sd.igl.n}</b>. Estilo: <b>{sd.depth ? sd.playStyle : 'incerto'}</b><br /></>}
            • Astro: <b>{sd.star.n}</b> (OV {sd.star.ov}) {sd.star.hard && '(hard carry)'}<br />
            {sd.depth && <>• Química ~{sd.chem} · Moral ~{sd.morale}</>}
          </div>
          <h4 className="mb-1 mt-3 flex items-center gap-1.5 text-[11px] uppercase text-muted-foreground"><TrendingUp className="h-3.5 w-3.5" /> Eficácia estimada da estratégia (probabilidades)</h4>
          {sd.fits.map((f: any) => (
            <div key={f.k} className="flex items-center justify-between border-b border-border py-1 text-[13px]">
              <span>{f.l}{M.tactic === f.k && <span className="text-muted-foreground"> (atual)</span>}</span>
              <b style={{ color: f.pct >= 60 ? 'hsl(var(--grn))' : f.pct >= 45 ? 'hsl(var(--primary))' : 'hsl(var(--red))' }}>~{f.pct}%</b>
            </div>
          ))}
          <h4 className="mb-1 mt-3 flex items-center gap-1.5 text-[11px] uppercase text-muted-foreground"><MapIcon className="h-3.5 w-3.5" /> Mapas do rival</h4>
          <div className="text-[13px]">{sd.depth ? <>Provável forte: <b className="text-grn">{sd.mapBest.join(', ')}</b> · fraco: <b className="text-red2">{sd.mapWorst.join(', ')}</b></> : <span className="text-muted-foreground">Sem analista, o mapa-pool do rival é difícil de ler.</span>}</div>
        </Panel>

        <Panel>
          <h2 className="mb-1 flex items-center gap-1.5 text-[15px] font-bold"><MapIcon className="h-4 w-4 text-gold" /> Veto de mapas</h2>
          {!M.veto ? (
            <>
              <p className="mb-2.5 text-[13px] text-muted-foreground">Bans alternados até sobrar{M.series.bo > 1 ? `em ${M.series.bo} mapas` : ' 1 mapa'} para a série. O rival vai mirar nos seus mapas fortes — bana os fracos.</p>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" onClick={() => E.startVeto(true)}>Fazer o veto eu mesmo</Button>
                <Button size="sm" variant="secondary" onClick={() => E.startVeto(false)}>Deixar o IGL vetar</Button>
              </div>
            </>
          ) : (
            <>
              {M.veto.log.length > 0 && (
                <div className="my-2 flex flex-wrap gap-1.5">
                  {M.veto.log.map((b: any, i: number) => (
                    <span key={i} className={cn('rounded px-1.5 py-0.5 text-[11px] font-semibold line-through', b.by === 'us' ? 'bg-primary/10 text-primary' : 'bg-[hsl(var(--red))]/10 text-red2')}>
                      {b.by === 'us' ? 'você' : opp.name} baniu {b.map}
                    </span>
                  ))}
                </div>
              )}
              {!M.veto.done ? (
                M.veto.order[M.veto.idx] === 'us' ? (
                  <>
                    <p className="mb-2 text-[13px]">Sua vez de <b className="text-red2">banir</b> um mapa (clique):</p>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {M.veto.pool.map((mp: string) => { const v = teamMapStrength(u, mp)
                        return (
                          <button key={mp} onClick={() => E.userBanMap(mp)}
                            className="rounded-lg border border-border px-2 py-2 text-[13px] font-semibold transition-colors hover:border-red2/60 hover:bg-[hsl(var(--red))]/5">
                            {mp} <b style={{ color: v >= 3 ? 'hsl(var(--grn))' : v <= -3 ? 'hsl(var(--red))' : 'hsl(var(--muted-foreground))' }}>{v >= 0 ? '+' : ''}{v.toFixed(1)}</b>
                          </button>
                        )
                      })}
                    </div>
                  </>
                ) : <small className="text-muted-foreground">O IGL está fazendo o veto…</small>
              ) : (
                <>
                  <p className="mb-1.5 mt-2 text-[13px]">Mapa{M.veto.maps.length > 1 ? 's' : ''} da série (o rival escolheu o resto no veto):</p>
                  <div className="flex flex-wrap gap-2">
                    {M.veto.maps.map((mp: string, i: number) => (
                      <span key={mp} className={cn('rounded-lg border px-2.5 py-1.5 text-[13px] font-semibold', i === 0 ? 'border-primary bg-primary/15 text-primary' : 'border-border')}>
                        {i === 0 ? '▶ ' : ''}{mp}
                      </span>
                    ))}
                  </div>
                  <Button size="sm" variant="ghost" className="mt-2 text-muted-foreground" onClick={() => E.resetVeto()}>Refazer veto</Button>
                </>
              )}
            </>
          )}
        </Panel>

        <Panel>
          <h2 className="mb-3 flex items-center gap-1.5 text-[15px] font-bold"><Swords className="h-4 w-4 text-gold" /> Comparativo · você vs {opp.name}</h2>
          {(() => {
            const c = E.teamCompare(u, opp, M.map)
            const dep = sd.depth
            const Cmp = ({ label, a, b }: { label: string; a: number; b: number | null }) => (
              <div className="flex items-center justify-between border-b border-border/60 py-1 text-[13px]">
                <b className={cn('w-16 text-left font-mono-num', b != null && a > b ? 'text-grn' : '')}>{a}</b>
                <span className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</span>
                <b className={cn('w-16 text-right font-mono-num', b == null ? 'text-muted-foreground' : b > a ? 'text-grn' : '')}>{b ?? '?'}</b>
              </div>
            )
            return (
              <>
                <div className="mb-1 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider">
                  <span className="text-primary">Você</span>
                  <span className="text-muted-foreground">{opp.name}{!dep && ' · sem analista'}</span>
                </div>
                <Cmp label="Força" a={c.us.str} b={c.opp.str} />
                <Cmp label="OV médio" a={c.us.ov} b={dep ? c.opp.ov : null} />
                <Cmp label="Química" a={c.us.chem} b={dep ? c.opp.chem : null} />
                {M.map && c.us.side && (
                  <>
                    <Cmp label={`Força · ${M.map}`} a={c.us.mapStr!} b={dep ? c.opp.mapStr : null} />
                    <div className="mt-2 rounded-lg border border-border bg-background/40 px-3 py-2">
                      <div className="mb-1 text-[11px] uppercase tracking-wider text-muted-foreground">Seu aproveitamento por lado · {M.map}</div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px]">
                        <span className="font-mono-num"><b style={{ color: c.us.side.strong === 'T' ? 'hsl(var(--grn))' : undefined }}>TR {c.us.side.t}%</b> · <b style={{ color: c.us.side.strong === 'CT' ? 'hsl(var(--grn))' : undefined }}>CT {c.us.side.ct}%</b></span>
                        <span className="text-[11px] text-muted-foreground">{c.us.side.diff >= 8 ? `bem melhor no ${c.us.side.strong === 'T' ? 'ataque (TR)' : 'CT'}` : 'equilibrado nos dois lados'}</span>
                      </div>
                      {dep && c.opp.side && <div className="mt-1 text-[12px] text-muted-foreground">{opp.name}: TR {c.opp.side.t}% · CT {c.opp.side.ct}%</div>}
                    </div>
                  </>
                )}
              </>
            )
          })()}
        </Panel>

        <Panel>
          <h2 className="mb-3 flex items-center gap-1.5 text-[15px] font-bold"><Swords className="h-4 w-4 text-gold" /> Estratégia da partida</h2>
          <label className="mb-1.5 block text-[11px] uppercase text-muted-foreground">Postura tática</label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {TACTICS.map(([k, l, d]) => (
              <button key={k} title={d} onClick={() => E.setMatchSetup({ tactic: k })}
                className={cn('rounded-lg border px-2 py-2 text-[13px] font-semibold', M.tactic === k ? 'border-primary bg-primary/15 text-primary' : 'border-border hover:border-primary/50')}>{l}</button>
            ))}
          </div>
          <label className="mb-1.5 mt-3 block text-[11px] uppercase text-muted-foreground">Agressividade: <b className="text-primary">{M.aggression}</b></label>
          <Slider value={[M.aggression]} min={0} max={100} step={1} onValueChange={v => E.setMatchSetup({ aggression: v[0] })} />
          <small className="mt-2 block text-muted-foreground">Durante a partida você pode pedir pause, timeout e ajustar tudo. Se não mexer, coach + IGL conduzem.</small>
        </Panel>

        <Panel>
          <h2 className="mb-3 flex items-center gap-1.5 text-[15px] font-bold"><Swords className="h-4 w-4 text-gold" /> Matchup de funções vs {opp.name}</h2>
          {(() => {
            const md = E.matchupDetail(u, opp)
            const fit = E.positionTeamMod(u)
            const sy = E.synergyMod(u)
            const total = Math.round((md.total + fit + sy) * 10) / 10
            const MATCHUP_TXT: Record<string, string> = {
              awp: 'Seu AWP vs a entrada deles',
              entry: 'Sua abertura vs o IGL deles',
              igl: 'Sua leitura vs o lurker deles',
              lurker: 'Seu lurker vs a execução deles',
              support: 'Sua utility vs o AWP deles',
            }
            const tone = (v: number) => v > 0 ? 'text-grn' : v < 0 ? 'text-red2' : 'text-muted-foreground'
            return (
              <>
                <div className="mb-3 space-y-px">
                  {md.rows.map((r: any) => (
                    <div key={r.from} className="flex items-center justify-between border-b border-border/60 py-1 text-[13px]">
                      <span className="text-muted-foreground">{MATCHUP_TXT[r.from]}</span>
                      <b className={cn('font-mono-num', tone(r.value))}>{r.value > 0 ? '+' : ''}{r.value.toFixed(1)}</b>
                    </div>
                  ))}
                  <div className="flex items-center justify-between py-1.5 text-[13px]">
                    <span className="font-semibold">Total <span className="font-normal text-muted-foreground">(matchup {md.total > 0 ? '+' : ''}{md.total.toFixed(1)} · encaixe {fit.toFixed(1)} · sinergias {sy > 0 ? '+' : ''}{sy.toFixed(1)})</span></span>
                    <b className={cn('font-mono-num text-sm', tone(total))}>{total > 0 ? '+' : ''}{total.toFixed(1)} OV</b>
                  </div>
                </div>
                <p className="mb-3 text-xs text-muted-foreground">Troque as funções abaixo para buscar um matchup melhor contra este adversário — o que funciona contra uma org pode não funcionar contra outra.</p>
                <TacticalBoard compact />
              </>
            )
          })()}
        </Panel>

        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => E.leaveMatchSetup()}>← Voltar à chave</Button>
          {mapNo === 1 && (
            <Button variant="secondary" onClick={() => E.simulateCurrentMatch()}>Simular resultado</Button>
          )}
          <Button className="flex-1 font-bold" disabled={!M.map} onClick={() => E.startMatchMap()}>{M.map ? `Iniciar mapa ${mapNo} ▶` : 'Faça o veto de mapas ↑'}</Button>
        </div>
      </div>
    </div>
  )
}

/* ----------------- LIVE ----------------- */
function Live() {
  const M = E.getMatch()
  const u = E.userTeam()
  const opp = M.opp
  const avgT = Math.round(M.usP.reduce((s: number, x: any) => s + x.tech, 0) / M.usP.length)
  const avgM = Math.round(M.usP.reduce((s: number, x: any) => s + x.mental, 0) / M.usP.length)
  const moodLbl = (v: number) => v >= 5 ? ['Acima do esperado', 'hsl(var(--grn))'] : v <= -5 ? ['Abaixo do esperado', 'hsl(var(--red))'] : ['Na média', '#c9d1d9']
  const tL = moodLbl(avgT), mL = moodLbl(avgM)
  const ended = M.finished
  const need = E.seriesNeed()
  const seriesDone = M.series.usMaps >= need || M.series.themMaps >= need

  return (
    <div className="min-h-screen">
      <MatchHead
        left={<><div className="text-base font-bold">{flag(u.country)} {u.name}</div><small className="text-muted-foreground">{M.side} · Eco {fmtMoney(M.usEco)}</small></>}
        score={<div className="flex items-center gap-5"><span className="font-mono-num text-4xl font-extrabold" style={{ color: `hsl(${teamPrimaryHSL(u.name)})` }}>{M.score.us}</span></div>}
        mid={
          <div>
            <div className="font-bold">{M.map}</div>
            <small className="text-muted-foreground">{M.t.name} · {M.ctx.stage} · {M.ot ? <b className="text-primary">Prorrogação {M.ot.period} · {M.ot.us}-{M.ot.them}</b> : `Round ${M.round}`}</small>
            <div className="my-1.5">
              <div className="mb-0.5 flex items-center justify-between text-[9px] font-semibold uppercase tracking-wider text-muted-foreground">
                <span className="max-w-[40%] truncate">{opp.name}</span>
                <span className="shrink-0 px-1">Momentum</span>
                <span className="max-w-[40%] truncate text-right">{u.name}</span>
              </div>
              <div className="relative h-3 overflow-hidden rounded-full bg-foreground/10" title="Embalo da partida: sequência recente de rounds. Pende para quem vem ganhando e dá uma vantagem momentânea no próximo round.">
                <span className="absolute left-1/2 top-0 z-10 h-full w-px -translate-x-1/2 bg-foreground/30" />
                {M.momentum >= 0
                  ? <div className="absolute left-1/2 top-0 h-full rounded-r-full transition-all" style={{ width: `${Math.min(100, M.momentum) / 2}%`, background: `hsl(${teamPrimaryHSL(u.name)})` }} />
                  : <div className="absolute right-1/2 top-0 h-full rounded-l-full transition-all" style={{ width: `${Math.min(100, -M.momentum) / 2}%`, background: `hsl(${teamPrimaryHSL(opp.name)})` }} />}
              </div>
              <div className="mt-0.5 text-center text-[9px] font-semibold uppercase tracking-wider" style={{ color: M.momentum > 12 ? `hsl(${teamPrimaryHSL(u.name)})` : M.momentum < -12 ? `hsl(${teamPrimaryHSL(opp.name)})` : 'hsl(var(--muted-foreground))' }}>
                {M.momentum > 12 ? `▶ embalo a seu favor` : M.momentum < -12 ? `embalo do ${opp.name} ◀` : 'equilibrado'}
              </div>
            </div>
          </div>
        }
        scoreR={<span className="font-mono-num text-4xl font-extrabold" style={{ color: `hsl(${teamPrimaryHSL(opp.name)})` }}>{M.score.them}</span>}
        right={<><div className="text-base font-bold">{opp.name} {flag(opp.country)}</div><small className="text-muted-foreground">Eco {fmtMoney(M.themEco)}</small></>}
      />

      <div className="mx-auto grid w-full max-w-[1100px] grid-cols-1 gap-4 px-4 py-4 lg:grid-cols-[1fr_320px]">
        {/* Left */}
        <div className="lg:order-1 order-2">
          {/* HLTV-style round timeline + momentum */}
          {M.history.some((h: any) => typeof h.r === 'number') && (
            <div className="mb-3 overflow-hidden rounded-xl border border-border bg-card/70">
              <div className="flex items-center gap-3 border-b border-border bg-background/40 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                <span className="deco-cap">Histórico de rounds</span>
                <span className="flex items-center gap-1 normal-case"><span className="h-2 w-2 rounded-sm bg-blu" /> CT</span>
                <span className="flex items-center gap-1 normal-case"><span className="h-2 w-2 rounded-sm bg-primary" /> TR</span>
                <span className="ml-auto flex items-center gap-2 normal-case text-muted-foreground/70">
                  <span className="flex items-center gap-0.5"><Bomb className="h-3 w-3" />bomba</span>
                  <span className="flex items-center gap-0.5"><ShieldCheck className="h-3 w-3" />desarme</span>
                  <span className="flex items-center gap-0.5"><Clock className="h-3 w-3" />tempo</span>
                  <span className="flex items-center gap-0.5"><Skull className="h-3 w-3" />elim</span>
                </span>
              </div>
              <div className="px-3 py-2">
                <RoundTimeline history={M.history} />
                <MomGraph history={M.history} />
              </div>
            </div>
          )}
          <div className="overflow-hidden rounded-xl border border-border bg-card/70">
            <div className="flex items-center gap-2 border-b border-border bg-background/40 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground"><Radio className="mr-1.5 h-3.5 w-3.5" /> Transmissão round a round</div>
            <div className="h-[36vh] overflow-auto">
              {M.history.length ? M.history.map((h: any, i: number) => (
                <div key={i} className={cn('flex items-start gap-2.5 border-b border-border px-3 py-2 text-[13px]',
                  h.cls === 'win' && 'border-l-[3px] border-l-[hsl(var(--grn))] bg-[hsl(var(--grn))]/10',
                  h.cls === 'lose' && 'border-l-[3px] border-l-[hsl(var(--red))] bg-[hsl(var(--red))]/10')}>
                  <span className="min-w-[34px] font-mono-num text-xs font-bold text-muted-foreground">{typeof h.r === 'number' ? 'R' + h.r : h.r}</span>
                  <span className={cn('shrink-0 rounded px-1.5 font-mono-num text-xs font-bold', h.cls === 'win' ? 'bg-[hsl(var(--grn))]/20 text-grn' : h.cls === 'lose' ? 'bg-[hsl(var(--red))]/20 text-red2' : 'bg-secondary text-muted-foreground')}>{h.score}</span>
                  <span className="min-w-0">{h.note}</span>
                </div>
              )) : <div className="px-3 py-3 text-[13px] text-muted-foreground">Aguardando primeiro round...</div>}
            </div>
          </div>
          <KdaTable title={`${u.name} — placar individual`} arr={M.usP} mine />
          <KdaTable title={`${opp.name} — placar individual`} arr={M.themP} />
        </div>

        {/* Side */}
        <div className="lg:order-2 order-1 space-y-3">
          {ended ? (
            <Panel className="text-center">
              {!seriesDone ? (
                <>
                  <h2 className="flex items-center justify-center gap-1.5 text-[15px] font-bold">{M.score.us > M.score.them ? <><Check className="h-4 w-4 text-grn" /> Mapa vencido</> : <><X className="h-4 w-4 text-red2" /> Mapa perdido</>} ({M.score.us}-{M.score.them})</h2>
                  <p className="my-1.5 text-xs text-muted-foreground">{M.series.label} · MD{M.series.bo} — série <b>{M.series.usMaps}-{M.series.themMaps}</b></p>
                  {M.nextMap && <p className="mb-2 text-[13px]">Próximo mapa: <b className="text-primary">{M.nextMap}</b></p>}
                  <div className="mb-2 text-left">
                    <label className="mb-1 block text-[10px] uppercase text-muted-foreground">Ajuste a tática para o próximo mapa</label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {TACTICS.map(([k, l, d]) => (
                        <button key={k} title={d} onClick={() => E.setLiveTactic(k)}
                          className={cn('rounded-md border px-1.5 py-1.5 text-[12px] font-semibold transition-colors', M.tactic === k ? 'border-primary bg-primary/15 text-primary' : 'border-border hover:border-primary/50')}>{l}</button>
                      ))}
                    </div>
                    <label className="mb-1 mt-2 block text-[10px] uppercase text-muted-foreground">Agressividade <b className="text-primary">{M.aggression}</b></label>
                    <Slider value={[M.aggression]} min={0} max={100} step={1} onValueChange={v => E.setLiveAgg(v[0])} />
                  </div>
                  <Button className="w-full" onClick={() => E.startNextMap()}>Iniciar próximo mapa ▶</Button>
                </>
              ) : (
                <>
                  <h2 className="flex items-center justify-center gap-1.5 text-[15px] font-bold">{M.series.usMaps > M.series.themMaps ? <><Trophy className="h-4 w-4 text-gold" /> Série vencida!</> : <><X className="h-4 w-4 text-red2" /> Série perdida</>}</h2>
                  <p className="my-1.5 text-xs text-muted-foreground">{M.series.label} · {M.series.usMaps}-{M.series.themMaps} em mapas</p>
                  <Button className="w-full" onClick={() => E.seriesDone()}>Continuar →</Button>
                </>
              )}
            </Panel>
          ) : (
            <>
              <Panel className="mb-0">
                <h3 className="mb-2 text-[11px] font-semibold uppercase text-muted-foreground">Velocidade</h3>
                <div className="flex gap-1.5">
                  {[['0.5x', 1200], ['1x', 600], ['2x', 250], ['4x', 60]].map(([l, v]: any) => (
                    <Button key={l} size="sm" variant={M.speed === v ? 'default' : 'secondary'} className="flex-1" onClick={() => E.setSpeed(v)}>{l}</Button>
                  ))}
                </div>
              </Panel>
              <Panel className="mb-0">
                <h3 className="mb-2 text-[11px] font-semibold uppercase text-muted-foreground">Intervenções</h3>
                <Button className="mb-1.5 w-full" variant="secondary" onClick={() => E.togglePause()}>{M.paused ? '▶ Retomar' : '⏸ Pause tático'}</Button>
                <div className="flex gap-2">
                  <Button size="sm" variant="secondary" className="flex-1" disabled={M.timeoutsLeft <= 0} onClick={() => E.callTimeout()}>Timeout ({M.timeoutsLeft})</Button>
                  <Button size="sm" variant="secondary" className="flex-1" disabled={!M.talkOpen || M.pepLeft <= 0} title={!M.talkOpen ? 'Só em timeout ou virada de lado' : M.pepLeft <= 0 ? 'Já usado neste mapa' : ''} onClick={() => E.pepTalk()}>Pep talk ({M.pepLeft})</Button>
                </div>
                {M.paused && (
                  <div className="mt-3 space-y-2">
                    <div>
                      <label className="mb-1 block text-[11px] uppercase text-muted-foreground">Postura</label>
                      <select value={M.tactic} onChange={e => E.setLiveTactic(e.target.value)} className="w-full rounded-md border border-input bg-background px-2 py-1.5 text-sm">
                        {['default', 'aggressive', 'contact', 'tactical', 'anti', 'eco-heavy'].map(x => <option key={x}>{x}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] uppercase text-muted-foreground">Agressividade <b>{M.aggression}</b></label>
                      <Slider value={[M.aggression]} min={0} max={100} step={1} onValueChange={v => E.setLiveAgg(v[0])} />
                    </div>
                  </div>
                )}
              </Panel>
              {M.paused && (
                <Panel className="mb-0">
                  <h3 className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase text-muted-foreground" title="Conversas restantes neste mapa"><MessagesSquare className="h-3.5 w-3.5" /> Conversar ({M.talkLeft} {M.talkLeft === 1 ? 'restante' : 'restantes'})</h3>
                  <p className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
                    <span className="flex items-center gap-1"><Crosshair className="h-3.5 w-3.5" /> ajusta a leitura tática</span>
                    <span className="flex items-center gap-1"><Brain className="h-3.5 w-3.5" /> recupera a confiança</span>
                    <span>· o rótulo ao lado do nome (<b>Dentro</b>/Acima/Abaixo) é o rendimento dele agora</span>
                  </p>
                  {M.halfTalk && <Notice tone="warn"><span className="text-xs">Intervalo / troca de lado — bom momento para corrigir.</span></Notice>}
                  {!M.talkOpen && <Notice tone="warn"><span className="text-xs">Conversa só durante timeout ou virada de lado.</span></Notice>}
                  {M.talkOpen && M.talkLeft <= 0 && <Notice tone="warn"><span className="text-xs">Você já usou sua conversa neste mapa (limite: <b>1 por mapa</b>). Recarrega no próximo mapa.</span></Notice>}
                  {M.lastTalk && <div className="mb-2 mt-2 rounded border border-border bg-background/50 px-2 py-1.5 text-[12px]">{M.lastTalk}</div>}
                  {M.usP.map((x: any) => (
                    <div key={x.p.id} className="flex items-center justify-between border-b border-border py-1 text-[12px]">
                      <span>{flag(x.p.nat)} {x.p.n} <span className="text-muted-foreground" title="Rendimento atual dele na partida" style={{ color: perfLabel(x)[1] }}>{perfLabel(x)[0]}</span></span>
                      <span className="flex gap-1">
                        <Button size="sm" variant="secondary" title="Ajuste técnico: corrige a leitura / posicionamento" disabled={!M.talkOpen || M.talkLeft <= 0} onClick={() => E.talkToPlayer(x.p.id, "tech")}><Crosshair className="h-4 w-4" /></Button>
                        <Button size="sm" variant="secondary" title="Ajuste mental: recupera a confiança" disabled={!M.talkOpen || M.talkLeft <= 0} onClick={() => E.talkToPlayer(x.p.id, "mental")}><Brain className="h-4 w-4" /></Button>
                      </span>
                    </div>
                  ))}
                </Panel>
              )}
            </>
          )}
          <Panel className="mb-0">
            <h3 className="mb-2 text-[11px] font-semibold uppercase text-muted-foreground">Estado da org</h3>
            <div className="flex items-center justify-between py-1 text-[13px]"><span>Técnico <span className="text-muted-foreground">mira/leitura</span></span><b style={{ color: tL[1] }}>{tL[0]}</b></div>
            <div className="flex items-center justify-between py-1 text-[13px]"><span>Mental <span className="text-muted-foreground">confiança</span></span><b style={{ color: mL[1] }}>{mL[0]}</b></div>
          </Panel>
          <Panel className="mb-0">
            <h3 className="mb-2 text-[11px] font-semibold uppercase text-muted-foreground">Seu lineup</h3>
            {M.usP.map((x: any) => (
              <div key={x.p.id} className="flex items-center justify-between py-1 text-[13px]">
                <span className="flex items-center gap-2">
                  <PlayerAvatar player={x.p} size={24} rounded="full" />
                  {flag(x.p.nat)} {x.p.n} <span className="text-muted-foreground">{x.p.roles[0]}</span>
                </span>
                <b style={{ color: scaleColor(Math.round(effectiveOv(x.p))) }}>{Math.round(effectiveOv(x.p))}</b>
              </div>
            ))}
          </Panel>
        </div>
      </div>
    </div>
  )
}

function KdaTable({ title, arr, mine }: { title: string; arr: any[]; mine?: boolean }) {
  const rows = arr.slice().sort((a: any, b: any) => b.k - a.k)   // ordena por abates no mapa (desc)
  const topK = Math.max(...arr.map((x: any) => x.k))
  return (
    <Panel className="mt-3 !p-0 overflow-hidden">
      <div className="flex items-center gap-2 border-b border-border bg-background/40 px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground"><BarChart3 className="mr-1.5 h-3.5 w-3.5" /> {title}</div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-[13px]">
          <thead>
            <tr className="text-[10px] uppercase tracking-wide text-muted-foreground">
              <th className="px-3 py-1.5 text-left">Jogador</th><th className="px-2 py-1.5">K</th><th className="px-2 py-1.5">D</th><th className="px-2 py-1.5">A</th>
              {mine && <><th className="px-2 py-1.5">Téc</th><th className="px-2 py-1.5">Men</th></>}<th className="px-3 py-1.5 text-right">Estado</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((x: any) => { const pl = perfLabel(x); const isTop = x.k === topK && topK > 0
              return (
                <tr key={x.p.id} className="border-b border-border transition-colors hover:bg-secondary/40">
                  <td className="px-3 py-1.5">
                    {isTop && <Star className="mr-1 inline h-3.5 w-3.5 text-gold" />}
                    <button className="font-semibold text-blu hover:underline" onClick={() => E.openModal({ type: 'player', id: x.p.id, tab: 'geral' })}>{flag(x.p.nat)} {x.p.n}</button>
                    <span className="ml-1 text-muted-foreground">{x.p.roles[0]}</span>
                  </td>
                  <td className="px-2 py-1.5 text-center font-mono-num font-bold">{x.k}</td><td className="px-2 py-1.5 text-center font-mono-num text-muted-foreground">{x.d}</td><td className="px-2 py-1.5 text-center font-mono-num text-muted-foreground">{x.a}</td>
                  {mine && <><td className="px-2 py-1.5 text-center font-mono-num" style={{ color: x.tech >= 5 ? 'hsl(var(--grn))' : x.tech <= -5 ? 'hsl(var(--red))' : '#c9d1d9' }}>{x.tech >= 0 ? '+' : ''}{x.tech}</td><td className="px-2 py-1.5 text-center font-mono-num" style={{ color: x.mental >= 5 ? 'hsl(var(--grn))' : x.mental <= -5 ? 'hsl(var(--red))' : '#c9d1d9' }}>{x.mental >= 0 ? '+' : ''}{x.mental}</td></>}
                  <td className="px-3 py-1.5 text-right font-semibold" style={{ color: pl[1] }}>{pl[0]}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </Panel>
  )
}

function MatchHead({ left, mid, right, score, scoreR }: any) {
  return (
    <div className="flex flex-wrap items-center gap-4 border-b border-border bg-card/70 px-5 py-3.5 backdrop-blur">
      <div className="min-w-[120px]">{left}</div>
      {score}
      <div className="flex-1 text-center">{mid}</div>
      {scoreR}
      <div className="min-w-[120px] text-right">{right}</div>
    </div>
  )
}

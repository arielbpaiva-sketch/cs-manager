import { useState } from 'react'
import { E } from '@/store'
import { MAPS, teamMapStrength, scoutData } from '@/engine'
import { Panel, Notice } from '@/components/game/Panel'
import { MatchField, rivalVars } from '@/components/game/MatchField'
import { TacticalBoard } from '@/components/game/TacticalBoard'
import { CloseButton } from '@/components/game/Modal'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { signed } from '@/lib/text'
import { ArrowLeft, Ban, Play } from 'lucide-react'
import { TacticPicker } from './shared'

const TIP_KEY = 'csm_matchtip_done'
/** Dica dispensável para novatos, no topo da preparação. */
function FirstTimeTip() {
  const [show, setShow] = useState(() => { try { return localStorage.getItem(TIP_KEY) !== '1' } catch { return false } })
  if (!show) return null
  const dismiss = () => { try { localStorage.setItem(TIP_KEY, '1') } catch { /* ignore */ } setShow(false) }
  return (
    <Notice className="mb-4 flex items-center gap-3">
      <p className="flex-1"><b>Primeira vez?</b> Deixe o IGL escolher o mapa, ajuste a postura se quiser e clique <b>Iniciar mapa</b>: o coach e o IGL conduzem o resto. Sem tempo pra jogar tudo? Use <b>Simular resultado</b>.</p>
      <CloseButton onClick={dismiss} />
    </Notice>
  )
}

export default function MatchSetup() {
  const M = E.getMatch()
  const u = E.userTeam()
  const opp = M.opp
  const sd = scoutData(opp)
  const mapNo = M.series.usMaps + M.series.themMaps + 1

  return (
    <div className="min-h-screen pb-20" style={rivalVars(u.name, opp.name)}>
      <MatchField tall us={{ name: u.name, sub: u.rank ? `${u.rank}º do mundo` : undefined }} them={{ name: opp.name, sub: opp.rank ? `${opp.rank}º do mundo` : 'Fora do ranking' }}>
        <div className="text-2xl font-extrabold">{M.map || `Mapa ${mapNo}`}</div>
        <div className="text-sm font-semibold">{M.t.name}, {M.ctx.stage}</div>
        <div className="num text-sm font-medium">MD{M.series.bo}{M.series.bo > 1 && `, série ${M.series.usMaps} a ${M.series.themMaps}`}</div>
      </MatchField>

      <div className="mx-auto max-w-[1400px] p-4 lg:p-6">
        <FirstTimeTip />
        <Veto />
        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          <Compare sd={sd} />
          <Scouting sd={sd} />
          <Panel title="Estratégia da partida">
            <TacticPicker tactic={M.tactic} aggression={M.aggression} onTactic={k => E.setMatchSetup({ tactic: k })} onAgg={v => E.setMatchSetup({ aggression: v })} />
            <h3 className="mb-1 mt-4 text-sm font-bold" title="Probabilidades estimadas pelo scouting">Eficácia estimada contra {opp.name}</h3>
            {sd.fits.map((f: any) => (
              <div key={f.k} className="flex items-center gap-3 py-1 text-sm">
                <span className={cn('w-24 shrink-0 truncate', M.tactic === f.k ? 'font-bold' : 'text-muted-foreground')}>{f.l}</span>
                <span className="h-1.5 flex-1 overflow-hidden rounded-sm bg-foreground/10"><span className={cn('block h-full', M.tactic === f.k ? 'bg-team' : 'bg-muted-foreground')} style={{ width: `${f.pct}%` }} /></span>
                <b className={cn('num w-11 text-right', f.pct >= 60 ? 'text-grn' : f.pct < 45 ? 'text-red2' : '')}>~{f.pct}%</b>
              </div>
            ))}
            <p className="mt-3 text-sm text-muted-foreground">Durante a partida você pode pedir pause, timeout e ajustar tudo. Se não mexer, coach + IGL conduzem.</p>
          </Panel>
        </div>
        <Matchup />
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 flex flex-wrap items-center gap-2 border-t bg-card px-4 py-2.5 lg:px-6">
        <Button variant="ghost" onClick={() => E.leaveMatchSetup()}><ArrowLeft />Voltar à chave</Button>
        {mapNo === 1 && <Button variant="secondary" onClick={() => E.simulateCurrentMatch()}>Simular resultado</Button>}
        <Button size="lg" className="ml-auto min-w-[240px]" disabled={!M.map} onClick={() => E.startMatchMap()}>
          {M.map ? <><Play className="fill-current" />Iniciar mapa {mapNo}: {M.map}</> : 'Faça o veto de mapas'}
        </Button>
      </div>
    </div>
  )
}

/** Os sete mapas lado a lado: quem baniu, o que sobrou e a nossa força em cada um. */
function Veto() {
  const M = E.getMatch(), u = E.userTeam(), opp = M.opp, v = M.veto
  const yourBan = v && !v.done && v.order[v.idx] === 'us'
  return (
    <section aria-label="Veto de mapas">
      <div className="mb-3 flex min-h-[40px] flex-wrap items-center gap-x-4 gap-y-2">
        <h1 className="wide text-xl font-extrabold">Veto de mapas</h1>
        <p className="min-w-0 flex-1 text-sm text-muted-foreground">
          {!v ? <>Bans alternados até sobrar{M.series.bo > 1 ? `em ${M.series.bo} mapas` : ' 1 mapa'} para a série. O rival vai mirar nos seus mapas fortes: bana os fracos.</>
            : v.done ? <>Mapa{v.maps.length > 1 ? 's' : ''} da série: <b className="text-foreground">{v.maps.join(', ')}</b></>
              : yourBan ? <span className="font-semibold text-foreground">Sua vez de banir um mapa (clique).</span> : 'O IGL está fazendo o veto…'}
        </p>
        {!v && <>
          <Button onClick={() => E.startVeto(false)}>Deixar o IGL vetar</Button>
          <Button variant="secondary" onClick={() => E.startVeto(true)}>Fazer o veto eu mesmo</Button>
        </>}
      </div>
      <div className="grid grid-cols-2 gap-1 sm:grid-cols-4 lg:grid-cols-7">
        {MAPS.map((mp: string) => {
          const ban = v?.log.find((b: any) => b.map === mp)
          const order = v?.done ? v.maps.indexOf(mp) : -1
          const can = yourBan && !ban && v.pool.includes(mp)
          const s = teamMapStrength(u, mp)
          return (
            <button key={mp} type="button" disabled={!can} onClick={() => E.userBanMap(mp)}
              className={cn('group relative flex h-[104px] flex-col justify-between overflow-hidden rounded-lg p-3 text-left transition-colors',
                order >= 0 ? 'on-team' : ban ? 'bg-card/50 text-muted-foreground' : 'bg-card', can && 'hover:bg-red2 hover:text-status-ink')}>
              <span className={cn('narrow text-xl font-extrabold', ban && 'line-through decoration-2')}>{mp}</span>
              <span className="flex items-end justify-between text-sm font-semibold">
                {ban ? <span className="flex items-center gap-1 truncate"><Ban className="h-3.5 w-3.5 shrink-0" />{ban.by === 'us' ? 'você baniu' : `${opp.name} baniu`}</span>
                  : order >= 0 ? <span>{v.maps.length > 1 ? `Mapa ${order + 1}` : 'Mapa da série'}</span>
                    : <span className="text-muted-foreground group-enabled:group-hover:text-status-ink">{can ? 'Banir' : 'Sua força'}</span>}
                {!ban && <span className={cn('num text-lg font-bold leading-none', order < 0 && (s >= 3 ? 'text-grn' : s <= -3 ? 'text-red2' : ''), can && 'group-hover:text-status-ink')}>{signed(s, 1)}</span>}
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}

function Compare({ sd }: { sd: any }) {
  const M = E.getMatch(), u = E.userTeam(), opp = M.opp
  const c = E.teamCompare(u, opp, M.map)
  const dep = sd.depth
  const side = c.us.side
  const rows: [string, number, number | null][] = [
    ['Força', c.us.str, c.opp.str], ['OV médio', c.us.ov, dep ? c.opp.ov : null], ['Química', c.us.chem, dep ? c.opp.chem : null],
  ]
  if (M.map && side) rows.push([`Força em ${M.map}`, c.us.mapStr!, dep ? c.opp.mapStr ?? null : null])
  return (
    <Panel title="Comparativo" right={!dep && 'sem analista'}>
      {rows.map(([label, a, b]) => {
        const share = b == null || a + b <= 0 ? 50 : Math.max(12, Math.min(88, 50 + ((a - b) / Math.max(Math.abs(a), Math.abs(b), 1)) * 90))
        return (
          <div key={label} className="mb-3">
            <div className="num flex items-baseline justify-between">
              <b className="text-xl font-extrabold">{a}</b><span className="text-sm text-muted-foreground">{label}</span><b className={cn('text-xl font-extrabold', b == null && 'text-muted-foreground')}>{b ?? '?'}</b>
            </div>
            <div className="flex h-1.5 gap-0.5 overflow-hidden rounded-sm"><span className="bg-team transition-[width] duration-slow" style={{ width: `${share}%` }} /><span className={cn('flex-1', b == null ? 'bg-raised' : 'bg-rival')} /></div>
          </div>
        )
      })}
      {M.map && side && (
        <div className="mt-4 text-sm">
          <h3 className="font-bold">Seu aproveitamento por lado em {M.map}</h3>
          <p className="num mt-1"><b className={cn('text-tr')}>TR {side.t}%</b> <b className="ml-2 text-ct">CT {side.ct}%</b> <span className="ml-2 text-muted-foreground">{side.diff >= 8 ? `bem melhor no ${side.strong === 'T' ? 'ataque (TR)' : 'CT'}` : 'equilibrado nos dois lados'}</span></p>
          {dep && c.opp.side && <p className="num text-muted-foreground">{opp.name}: TR {c.opp.side.t}%, CT {c.opp.side.ct}%</p>}
        </div>
      )}
    </Panel>
  )
}

const Row = ({ k, children }: { k: string; children: React.ReactNode }) => <div className="flex justify-between gap-3 border-t py-2 text-sm first:border-0 first:pt-0"><dt className="text-muted-foreground">{k}</dt><dd className="text-right font-semibold">{children}</dd></div>

function Scouting({ sd }: { sd: any }) {
  const opp = E.getMatch().opp
  return (
    <Panel title={`Scouting: ${opp.name}`}>
      <dl>
        <Row k="Força estimada">{sd.strength}</Row>
        <Row k="Astro">{sd.star.n} (OV {sd.star.ov}){sd.star.hard && ', hard carry'}</Row>
        {sd.awp && <Row k="AWPer">{sd.awp.n} (OV {sd.awp.ov})</Row>}
        {sd.igl && <Row k="IGL">{sd.igl.n}</Row>}
        {sd.igl && <Row k="Estilo">{sd.depth ? sd.playStyle : 'incerto'}</Row>}
        {sd.depth && <Row k="Química e moral">~{sd.chem} e ~{sd.morale}</Row>}
        {sd.depth ? <>
          <Row k="Provável forte"><span className="text-red2">{sd.mapBest.join(', ')}</span></Row>
          <Row k="Provável fraco"><span className="text-grn">{sd.mapWorst.join(', ')}</span></Row>
        </> : <p className="border-t pt-2 text-sm text-muted-foreground">Sem analista, o mapa-pool do rival é difícil de ler.</p>}
      </dl>
    </Panel>
  )
}

const MATCHUP_TXT: Record<string, string> = {
  awp: 'Seu AWP vs a entrada deles', entry: 'Sua abertura vs o IGL deles', igl: 'Sua leitura vs o lurker deles',
  lurker: 'Seu lurker vs a execução deles', support: 'Sua utility vs o AWP deles',
}
function Matchup() {
  const u = E.userTeam(), opp = E.getMatch().opp
  const md = E.matchupDetail(u, opp), fit = E.positionTeamMod(u), sy = E.synergyMod(u)
  const total = Math.round((md.total + fit + sy) * 10) / 10
  // com menos de 5 titulares de um lado o engine não fecha a conta e devolve NaN
  const show = (v: number) => Number.isFinite(v) ? signed(v, 1) : 'sem dado'
  const tone = (v: number) => v > 0 ? 'text-grn' : v < 0 ? 'text-red2' : 'text-muted-foreground'
  return (
    <Panel className="mt-4" title={`Matchup de funções vs ${opp.name}`} right={<b className={cn('num text-xl font-extrabold', tone(total))}>{show(total)}{Number.isFinite(total) && ' OV'}</b>}>
      <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
        <div>
          {md.rows.map((r: any) => (
            <div key={r.from} className="flex items-center justify-between border-b py-2 text-sm">
              <span className="text-muted-foreground">{MATCHUP_TXT[r.from]}</span><b className={cn('num', tone(r.value))}>{show(r.value)}</b>
            </div>
          ))}
          <p className="num mt-3 text-sm text-muted-foreground">Matchup {show(md.total)}, encaixe {fit.toFixed(1)}, sinergias {signed(sy, 1)}.</p>
          <p className="mt-2 text-sm text-muted-foreground">Troque as funções ao lado para buscar um matchup melhor contra este adversário: o que funciona contra uma org pode não funcionar contra outra.</p>
        </div>
        <TacticalBoard compact />
      </div>
    </Panel>
  )
}

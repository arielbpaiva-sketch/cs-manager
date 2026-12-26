import { useState } from 'react'
import { useGame, E } from '@/store'
import { flag, fmtMoney, startingFive } from '@/engine'
import { Panel } from '@/components/game/Panel'
import { Modal, ModalBody, ModalFoot } from '@/components/game/Modal'
import { MatchField, rivalVars } from '@/components/game/MatchField'
import { PlayerPhoto } from '@/components/game/PlayerAvatar'
import { TeamPlate, Tag, ThemeToggle } from '@/components/game/primitives'
import { Confetti } from '@/components/game/Confetti'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { plain, signed } from '@/lib/text'
import { ArrowRight, FastForward, Play } from 'lucide-react'

const openPlayer = (id: any) => E.openModal({ type: 'player', id, tab: 'historico' })
const ROUNDS = ['Quartas de final', 'Semifinal', 'Grande Final']

export default function TournamentHub() {
  useGame()
  const d: any = E.getTournamentHubData()
  if (!d) return null
  const { at, task, opp, swiss, po, stageLabel, highlights, media } = d
  const u = E.userTeam()
  const hl = highlights || { hotTeams: [], coldTeams: [], hotPlayers: [], coldPlayers: [] }
  const bracket = po && <Bracket po={po} />
  const groups = <Swiss swiss={swiss} />

  return (
    <div className="min-h-screen" style={opp ? rivalVars(u.name, opp.name) : undefined}>
      <header className="flex flex-wrap items-center gap-x-4 gap-y-1 bg-card px-4 py-3 lg:px-6">
        <h1 className="wide text-xl font-extrabold">{at.tName}</h1>
        {at.major && <Tag tone="gold">Major</Tag>}
        <p className="text-sm text-muted-foreground">{at.city} {flag(at.country)}, {stageLabel}, {at.format === 'swiss8' ? 'suíço de 8, passam 4' : 'suíço de 16, passam 8'}</p>
        <p className="ml-auto text-sm text-muted-foreground" title="Embalo do time dentro do campeonato">Confiança <b className={cn('num text-base', at.userMom > 0 ? 'text-grn' : at.userMom < 0 ? 'text-red2' : 'text-foreground')}>{signed(at.userMom)}</b></p>
        <ThemeToggle />
      </header>

      {at.stage === 'done' ? <Finish at={at} /> : task ? <NextMatch task={task} opp={opp} /> : (
        <div className="p-6"><Button size="lg" onClick={() => E.exitTournament()}>Voltar</Button></div>
      )}

      <div className="mx-auto max-w-[1500px] space-y-4 p-4 lg:p-6">
        {bracket}
        {groups}
        <div className="grid gap-4 lg:grid-cols-3">
          <Panel title="Organizações">
            <TeamHL title="Surpresas (acima do esperado)" teams={hl.hotTeams} good />
            <TeamHL title="Decepções (abaixo do esperado)" teams={hl.coldTeams} good={false} />
          </Panel>
          <Panel title="Jogadores" right="clique para o histórico">
            <PlayerHL title="Em alta no evento" players={hl.hotPlayers} />
            <PlayerHL title="Em baixa no evento" players={hl.coldPlayers} />
          </Panel>
          <Panel title="Mídia do evento">
            {!media?.length ? <p className="text-sm text-muted-foreground">As manchetes do campeonato aparecem aqui conforme os jogos rolam.</p> : (
              <ul>{media.map((m: any, i: number) => (
                <li key={i} className={cn('border-t py-2 text-sm first:border-0 first:pt-0', m.tone === 'bom' || m.tone === 'zebra' ? 'font-semibold' : 'text-muted-foreground')}>{plain(m.txt)}</li>
              ))}</ul>
            )}
          </Panel>
        </div>
      </div>
    </div>
  )
}

/* ---------- confronto do dia ---------- */
function NextMatch({ task, opp }: { task: any; opp: any }) {
  const u = E.userTeam()
  const [ask, setAsk] = useState(false)
  return (
    <section aria-label="Próxima partida">
      <MatchField tall us={{ name: u.name, sub: u.rank ? `${u.rank}º do mundo` : undefined }} them={{ name: opp.name, sub: opp.rank ? `${opp.rank}º do mundo` : 'Fora do ranking' }}>
        <div className="text-xl font-extrabold leading-tight">{task.label}</div>
        <div className="mb-3 text-sm font-semibold">MD{task.bo}{task.sub && `, ${task.sub}`}</div>
        <Button size="lg" className="w-[184px] bg-ink text-lg text-plate hover:bg-ink" onClick={() => E.playNextTournamentMatch()}><Play className="fill-current" />Jogar</Button>
      </MatchField>
      <div className="grid grid-cols-2 gap-px">
        <Faces team={u} />
        <Faces team={opp} right />
      </div>
      <div className="flex flex-wrap justify-center gap-2 bg-card py-2">
        <Button variant="ghost" onClick={() => E.simulateUserMatch()}>Simular resultado</Button>
        <Button variant="ghost" onClick={() => setAsk(true)}><FastForward />Simular o resto do campeonato</Button>
      </div>
      {ask && (
        <Modal label="Simular o resto do campeonato" width={440} onClose={() => setAsk(false)}>
          <ModalBody><h2 className="text-xl font-bold">Simular o resto do campeonato?</h2><p className="mt-2 text-base text-muted-foreground">Simular todas as suas partidas restantes neste campeonato de uma vez?</p></ModalBody>
          <ModalFoot><Button onClick={() => { setAsk(false); E.simulateRestOfTournament() }}>Simular tudo</Button><Button variant="ghost" onClick={() => setAsk(false)}>Cancelar</Button></ModalFoot>
        </Modal>
      )}
    </section>
  )
}

/** Os cinco titulares de cada lado, em retrato. */
function Faces({ team, right }: { team: any; right?: boolean }) {
  const five = startingFive(team)
  return (
    <div className={cn('grid grid-cols-5 gap-px', right && '[direction:rtl]')}>
      {five.map((p: any) => (
        <button key={p.id} type="button" onClick={() => openPlayer(p.id)} className="group relative overflow-hidden bg-card text-left [direction:ltr] focus-visible:outline-offset-[-3px]">
          <PlayerPhoto player={p} ratio={0.86} face={0.42} className="w-full transition-transform duration-slow group-hover:scale-[1.04]" />
          <span className="absolute inset-x-0 bottom-0 bg-shade/80 px-2 py-1">
            <span className="block truncate text-sm font-bold text-plate">{p.n}</span>
            <span className="num block truncate text-xs text-plate/85">{p.roles?.[0]} {p.ov}</span>
          </span>
        </button>
      ))}
    </div>
  )
}

/* ---------- campeão ou eliminado ---------- */
function Finish({ at }: { at: any }) {
  const u = E.userTeam()
  const champ = at.placement === 1
  const five = startingFive(u).map((p: any) => ({ p, s: at.userKDA?.[p.id] })).sort((a: any, b: any) => (b.s?.k || 0) - (a.s?.k || 0))
  const mvp = five[0]
  const run = (at.log as string[]).map(l => { const m = l.match(/^(.+?): ([VD]) vs (.+) \((\d+)-(\d+)\)$/); return m && { round: m[1], won: m[2] === 'V', opp: m[3], us: m[4], them: m[5] } }).filter(Boolean) as any[]
  return (
    <section aria-label="Resultado do campeonato">
      <div className={cn('wipe relative overflow-hidden', champ ? 'on-team' : 'bg-raised')}>
        <div className="mx-auto grid max-w-[1500px] items-end gap-6 px-6 lg:grid-cols-[minmax(0,1fr)_auto]">
          <div className={cn('self-center', champ ? 'py-10' : 'py-8')}>
            <div className="flex items-center gap-4">
              <TeamPlate name={u.name} size={champ ? 80 : 56} />
              <p className="text-lg font-semibold leading-tight">{u.name}<br />{at.tName}, {at.city} {flag(at.country)}</p>
            </div>
            <h2 className={cn('wide mt-4 font-black', champ ? 'text-6xl xl:text-7xl' : 'text-4xl')}>{champ ? 'CAMPEÃO!' : plain(at.placementLabel)}</h2>
            <Button size="lg" className={cn('mt-6', champ && 'bg-ink text-plate hover:bg-ink')} onClick={() => E.exitTournament()}>Voltar ao gerenciamento<ArrowRight /></Button>
          </div>
          {mvp && (
            <button type="button" onClick={() => openPlayer(mvp.p.id)} className="hidden items-end gap-4 text-left lg:flex">
              <span className="pb-6 text-right">
                <span className="block text-sm font-semibold">{champ ? 'Destaque da campanha' : 'Quem mais abateu'}</span>
                <span className="wide block text-2xl font-black">{mvp.p.n}</span>
                {mvp.s && <span className="num block text-base font-semibold">{mvp.s.k} abates em {mvp.s.maps} mapas</span>}
              </span>
              <PlayerPhoto player={mvp.p} ratio={0.95} face={0.46} dim={false} className={cn(champ ? 'h-[320px]' : 'h-[210px]', !champ && 'grayscale')} />
            </button>
          )}
        </div>
        {champ && <Confetti />}
      </div>
      <div className="bg-card"><div className="mx-auto max-w-[1500px] px-3">
      {run.length > 0 && (
        <ol className="flex gap-px overflow-x-auto" aria-label="Campanha">
          {run.map((r, i) => (
            <li key={i} className="enter min-w-[128px] flex-1 px-3 py-3" style={{ animationDelay: `${300 + i * 70}ms` }}>
              <div className="truncate text-xs text-muted-foreground">{r.round}</div>
              <div className="mt-1.5 flex items-center gap-2"><TeamPlate name={r.opp} size={28} /><span className={cn('num wide text-lg font-extrabold', r.won ? 'text-primary' : 'text-muted-foreground')}>{r.us} a {r.them}</span></div>
              <div className="mt-1 truncate text-sm font-semibold">{r.opp}</div>
            </li>
          ))}
        </ol>
      )}
      <p className="px-3 pb-3 text-sm text-muted-foreground">Premiação total do evento: <b className="num text-foreground">{fmtMoney(at.prize)}</b></p>
      </div></div>
    </section>
  )
}

/* ---------- chave ---------- */
function Bracket({ po }: { po: any }) {
  return (
    <Panel title="Playoffs">
      <div className="flex overflow-x-auto pb-1">
        {po.rounds.map((round: any[], ri: number) => {
          const lastCol = ri === po.rounds.length - 1
          return (
            <div key={ri} className="flex min-w-[230px] flex-1 flex-col">
              <h3 className={cn('mb-2 text-sm font-bold', !lastCol && 'pr-10')}>{ROUNDS[ri + (po.size === 4 ? 1 : 0)] || 'Grande Final'}</h3>
              {round.map((m: any, mi: number) => (
                <div key={mi} className={cn('relative flex flex-1 items-center py-1.5', !lastCol && 'pr-10')}>
                  <BracketMatch m={m} final={lastCol} />
                  {!lastCol && <>
                    <span aria-hidden className="absolute right-5 top-1/2 h-px w-5 bg-muted-foreground/50" />
                    <span aria-hidden className={cn('absolute right-5 w-px bg-muted-foreground/50', mi % 2 ? 'bottom-1/2 top-0' : 'bottom-0 top-1/2')} />
                    {mi % 2 === 0 && <span aria-hidden className="absolute bottom-0 right-0 h-px w-5 bg-muted-foreground/50" />}
                  </>}
                </div>
              ))}
            </div>
          )
        })}
      </div>
    </Panel>
  )
}

function BracketMatch({ m, final }: { m: any; final?: boolean }) {
  const row = (t: any, sc: any) => {
    const won = m?.winner && t && m.winner.id === t.id
    const lost = m?.winner && t && !won
    return (
      <div className={cn('flex items-center gap-2 px-2', final ? 'h-12 text-base' : 'h-9 text-sm', t?.isUser ? 'on-team font-bold' : 'bg-raised', won && 'font-bold', lost && !t.isUser && 'text-muted-foreground')}>
        {t ? <><TeamPlate name={t.name} size={final ? 32 : 24} /><span className={cn('truncate', lost && 'line-through decoration-1')}>{t.name}</span></> : <span className="text-muted-foreground">a definir</span>}
        <b className="num ml-auto text-base">{sc ?? ''}</b>
      </div>
    )
  }
  return <div className="w-full space-y-px overflow-hidden rounded-lg">{row(m?.a, m?.aScore)}{row(m?.b, m?.bScore)}</div>
}

/* ---------- suíça ---------- */
function Swiss({ swiss }: { swiss: any[] }) {
  return (
    <Panel title="Fase de grupos (suíço)" right="colunas por vitórias e derrotas">
      <div className="flex gap-3 overflow-x-auto pb-1">
        {swiss.map((col: any) => (
          <div key={col.key} className="min-w-[164px] flex-1">
            <h3 className={cn('num mb-2 flex items-baseline gap-2 text-lg font-extrabold', col.advanced ? 'text-grn' : col.eliminated ? 'text-red2' : '')}>
              {col.l === 0 && col.w === 0 ? 'Início' : `${col.w}-${col.l}`}
              <span className="text-xs font-semibold">{col.advanced ? 'classificado' : col.eliminated ? 'eliminado' : ''}</span>
            </h3>
            <div className="space-y-px overflow-hidden rounded-lg">
              {col.teams.map((c: any) => (
                <div key={c.id} className={cn('flex h-9 items-center gap-2 px-2 text-sm', c.team.isUser ? 'on-team font-bold' : 'bg-raised', c.eliminated && !c.team.isUser && 'text-muted-foreground')}>
                  <TeamPlate name={c.team.name} size={24} /><span className="truncate">{c.team.name}</span><span className="num ml-auto text-sm">{c.rec.w}-{c.rec.l}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Panel>
  )
}

/* ---------- destaques ---------- */
function TeamHL({ title, teams, good }: { title: string; teams: any[]; good: boolean }) {
  return (
    <div className="mb-4 last:mb-0">
      <h3 className="mb-1 text-sm font-semibold text-muted-foreground">{title}</h3>
      {!teams.length ? <p className="text-sm text-muted-foreground">Ninguém por enquanto.</p> : teams.map((t: any) => (
        <div key={t.id} className="flex items-center gap-2 border-t py-1.5 text-sm">
          <TeamPlate name={t.team.name} size={24} /><span className={cn('truncate font-semibold', t.team.isUser && 'text-primary')}>{t.team.name}</span>
          <span className="num ml-auto text-muted-foreground">{t.rec.w}-{t.rec.l}</span>
          <b className={cn('num w-10 text-right', good ? 'text-grn' : 'text-red2')}>{signed(t.form, 1)}</b>
        </div>
      ))}
    </div>
  )
}

function PlayerHL({ title, players }: { title: string; players: any[] }) {
  const tone = (r: number) => (r >= 1.15 ? 'text-grn' : r < 0.92 ? 'text-red2' : '')
  return (
    <div className="mb-4 last:mb-0">
      <h3 className="mb-1 text-sm font-semibold text-muted-foreground">{title}</h3>
      {!players.length && <p className="text-sm text-muted-foreground">Aparece depois dos primeiros jogos.</p>}
      {players.map((p: any, i: number) => (
        <button key={i} type="button" onClick={() => openPlayer(p.player.id)} className="flex w-full items-center gap-2 border-t py-1 text-left text-sm hover:bg-raised">
          <PlayerPhoto player={p.player} size={32} face={0.64} className="rounded-sm" />
          <span className="min-w-0"><span className="block truncate font-semibold">{p.player.n}</span><span className="block truncate text-xs text-muted-foreground">{p.team.name}</span></span>
          {p.real && p.k != null && <span className="num ml-auto text-muted-foreground">{p.k}-{p.d}</span>}
          <b className={cn('num w-12 text-right text-base', !(p.real && p.k != null) && 'ml-auto', tone(p.rating))}>{p.rating.toFixed(2)}</b>
        </button>
      ))}
    </div>
  )
}

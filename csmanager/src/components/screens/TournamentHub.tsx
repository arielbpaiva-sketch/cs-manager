import { useGame, E } from '@/store'
import { flag } from '@/engine'
import { Panel } from '@/components/game/Panel'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Trophy, BarChart3, Crosshair, Newspaper } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

const nm = (t: any) => (t ? `${t.isUser ? '★ ' : ''}${flag(t.country)} ${t.name}` : 'a definir')
const ratingColor = (r: number) => (r >= 1.15 ? 'text-grn' : r < 0.92 ? 'text-red2' : 'text-foreground')
const openPlayer = (id: any) => E.openModal({ type: 'player', id, tab: 'historico' })

function SectionTitle({ Icon, children, sub }: { Icon?: LucideIcon; children: any; sub?: any }) {
  return (
    <h3 className="mb-3 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
      {Icon && <Icon className="h-3.5 w-3.5 text-gold" />}
      {children}{sub && <span className="ml-1 normal-case text-muted-foreground/70">{sub}</span>}
    </h3>
  )
}

/* ---- Swiss column (record bucket), Major-style green/red ---- */
function SwissColumn({ col }: { col: any }) {
  const title = col.l === 0 && col.w === 0 ? 'Início' : `${col.w}-${col.l}`
  const tone = col.advanced ? 'text-grn' : col.eliminated ? 'text-red2' : 'text-muted-foreground'
  return (
    <div className="min-w-[148px] flex-1">
      <div className={cn('mb-1.5 text-center text-[11px] font-bold uppercase tracking-wider', tone)}>{title}</div>
      <div className="flex flex-col gap-1">
        {col.teams.map((c: any) => (
          <div
            key={c.id}
            className={cn(
              'flex items-center gap-1.5 rounded border px-2 py-1.5 text-left text-[12px]',
              c.advanced ? 'border-grn/40 bg-grn/15' : c.eliminated ? 'border-red2/40 bg-red2/10 opacity-75' : 'border-border bg-card/60',
              c.team.isUser && 'ring-1 ring-primary',
            )}
          >
            <span className="truncate">{c.team.isUser && '★ '}{flag(c.team.country)} {c.team.name}</span>
            <span className="ml-auto font-mono-num text-muted-foreground">{c.rec.w}-{c.rec.l}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function Match({ m }: { m: any }) {
  if (!m) return <div className="rounded border border-border bg-card/40 px-2 py-2 text-[12px] text-muted-foreground">a definir</div>
  const win = (t: any) => m.winner && t && m.winner.id === t.id
  const Row = ({ t, sc }: { t: any; sc: any }) => (
    <div className={cn('flex items-center gap-1.5 px-2 py-1.5', win(t) ? 'font-bold text-grn' : t && m.winner && 'text-muted-foreground opacity-70')}>
      <span className="truncate">{nm(t)}</span>
      <span className="ml-auto font-mono-num">{sc ?? ''}</span>
    </div>
  )
  return (
    <div className="rounded border border-border bg-card/60 text-[12px]">
      <Row t={m.a} sc={m.aScore} />
      <div className="border-t border-border" />
      <Row t={m.b} sc={m.bScore} />
    </div>
  )
}

/* ---- Highlights ---- */
function TeamHL({ title, teams, good }: { title: string; teams: any[]; good: boolean }) {
  return (
    <div>
      <div className={cn('mb-1.5 text-[11px] font-semibold uppercase tracking-wider', good ? 'text-grn' : 'text-red2')}>{title}</div>
      {teams.length === 0 ? (
        <p className="text-[12px] text-muted-foreground">—</p>
      ) : (
        <div className="space-y-1">
          {teams.map((t: any) => (
            <div key={t.id} className="flex items-center gap-2 rounded border border-border bg-card/60 px-2 py-1.5 text-[12px]">
              <span className="truncate">{nm(t.team)}</span>
              <span className="ml-auto font-mono-num text-muted-foreground">{t.rec.w}-{t.rec.l}</span>
              <span className={cn('font-mono-num text-[11px]', good ? 'text-grn' : 'text-red2')}>{t.form > 0 ? '+' : ''}{t.form.toFixed(1)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function PlayerHL({ title, players, good }: { title: string; players: any[]; good: boolean }) {
  return (
    <div>
      <div className={cn('mb-1.5 text-[11px] font-semibold uppercase tracking-wider', good ? 'text-grn' : 'text-red2')}>{title}</div>
      <div className="space-y-1">
        {players.map((p: any, i: number) => (
          <button
            key={i}
            onClick={() => openPlayer(p.player.id)}
            className="flex w-full items-center gap-2 rounded border border-border bg-card/60 px-2 py-1.5 text-left text-[12px] transition hover:border-primary/50"
          >
            <span className="truncate font-semibold">{flag(p.player.nat)} {p.player.n}</span>
            <span className="truncate text-[11px] text-muted-foreground">{p.team.name}</span>
            {p.real && p.k != null && <span className="ml-auto font-mono-num text-[11px] text-muted-foreground">{p.k}-{p.d}</span>}
            <span className={cn('font-mono-num font-bold', p.real ? '' : 'ml-auto', ratingColor(p.rating))}>{p.rating.toFixed(2)}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

export default function TournamentHub() {
  useGame()
  const d: any = E.getTournamentHubData()
  if (!d) return null
  const { at, task, opp, swiss, po, stageLabel, highlights, media } = d
  const u = E.userTeam()
  const roundName = ['Quartas de final', 'Semifinal', 'Grande Final']
  const hl = highlights || { hotTeams: [], coldTeams: [], hotPlayers: [], coldPlayers: [] }

  const toneCls: Record<string, string> = {
    bom: 'border-l-grn text-grn', ruim: 'border-l-red2 text-red2',
    zebra: 'border-l-primary text-primary', serio: 'border-l-border text-foreground',
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-border bg-card/70 px-5 py-3.5 backdrop-blur">
        <div>
          <div className="font-display text-xl font-bold tracking-wide">{at.tName}</div>
          <div className="text-xs text-muted-foreground">
            {at.city} {flag(at.country)} · {stageLabel} · {at.format === 'swiss8' ? 'Suíço 8 → Top 4' : 'Suíço 16 → Top 8'}
            {at.major && <span className="ml-1 rounded bg-primary/20 px-1 text-primary">MAJOR</span>}
          </div>
        </div>
        <div className="ml-auto text-right text-xs text-muted-foreground">
          Confiança: <b className={at.userMom >= 0 ? 'text-grn' : 'text-red2'}>{at.userMom >= 0 ? '+' : ''}{at.userMom}</b>
        </div>
      </div>

      <div className="mx-auto w-full max-w-[1180px] px-4 py-5">
        {/* Next match / result */}
        {at.stage === 'done' ? (
          <Panel className="text-center">
            <h2 className="font-display flex items-center justify-center gap-2 text-2xl font-bold tracking-wide">{at.placement === 1 && <Trophy className="h-7 w-7 text-gold" />}{at.placement === 1 ? "CAMPEÃO!" : at.placementLabel}</h2>
            <p className="my-2 text-sm text-muted-foreground">{at.tName} · {at.city} {flag(at.country)}</p>
            <Button className="w-full" onClick={() => E.exitTournament()}>Voltar ao gerenciamento</Button>
          </Panel>
        ) : task ? (
          <Panel>
            <SectionTitle>Próxima partida — {task.label} · MD{task.bo} {task.sub && <span className="text-primary">{task.sub}</span>}</SectionTitle>
            <div className="flex items-center justify-between text-[15px]">
              <span>{flag(u.country)} <b>{u.name}</b></span>
              <b className="text-muted-foreground">vs</b>
              <span><b>{opp.name}</b> {flag(opp.country)}</span>
            </div>
            <div className="mt-3 flex gap-2">
              <Button className="flex-1 font-bold" onClick={() => E.playNextTournamentMatch()}>Jogar ▶</Button>
              <Button variant="secondary" className="flex-1" onClick={() => E.simulateUserMatch()}>Simular resultado</Button>
            </div>
            <button
              onClick={() => { if (confirm('Simular todas as suas partidas restantes neste campeonato de uma vez?')) E.simulateRestOfTournament() }}
              className="mt-2 w-full text-center text-[12px] text-muted-foreground transition hover:text-foreground"
            >Simular o resto do campeonato ⏩</button>
          </Panel>
        ) : (
          <Panel><Button className="w-full" onClick={() => E.exitTournament()}>Voltar</Button></Panel>
        )}

        {/* Playoffs */}
        {po && (
          <Panel>
            <SectionTitle Icon={Trophy}>Playoffs</SectionTitle>
            <div className="flex gap-4 overflow-x-auto">
              {po.rounds.map((round: any[], ri: number) => (
                <div key={ri} className="flex min-w-[190px] flex-1 flex-col justify-around gap-2">
                  <div className="text-center text-[11px] uppercase tracking-wider text-muted-foreground">
                    {roundName[ri + (po.size === 4 ? 1 : 0)] || 'Grande Final'}
                  </div>
                  {round.map((m: any, mi: number) => <Match key={mi} m={m} />)}
                </div>
              ))}
            </div>
          </Panel>
        )}

        {/* Group play (swiss) */}
        <Panel>
          <SectionTitle sub="· verde = classificado · vermelho = eliminado">Fase de grupos (Suíço)</SectionTitle>
          <div className="flex gap-3 overflow-x-auto pb-1">
            {swiss.map((col: any) => <SwissColumn key={col.key} col={col} />)}
          </div>
        </Panel>

        {/* Highlights + Media */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_1fr_360px]">
          <Panel className="mb-0">
            <SectionTitle Icon={BarChart3}>Organizações</SectionTitle>
            <div className="space-y-3">
              <TeamHL title="Surpresas (acima do esperado)" teams={hl.hotTeams} good />
              <TeamHL title="Decepções (abaixo do esperado)" teams={hl.coldTeams} good={false} />
            </div>
          </Panel>

          <Panel className="mb-0">
            <SectionTitle Icon={Crosshair}>Jogadores <span className="normal-case text-muted-foreground/70">· clique p/ histórico</span></SectionTitle>
            <div className="space-y-3">
              <PlayerHL title="Em alta no evento" players={hl.hotPlayers} good />
              <PlayerHL title="Em baixa no evento" players={hl.coldPlayers} good={false} />
            </div>
          </Panel>

          <Panel className="mb-0">
            <SectionTitle Icon={Newspaper}>Mídia do evento</SectionTitle>
            {(!media || media.length === 0) ? (
              <p className="text-[12px] text-muted-foreground">As manchetes do campeonato aparecem aqui conforme os jogos rolam.</p>
            ) : (
              <div className="space-y-1.5">
                {media.map((m: any, i: number) => (
                  <div key={i} className={cn('border-l-2 bg-card/50 px-2.5 py-1.5 text-[12px]', toneCls[m.tone] || 'border-l-border')}>
                    <span className="text-foreground">{m.txt}</span>
                  </div>
                ))}
              </div>
            )}
          </Panel>
        </div>
      </div>
    </div>
  )
}

import { useGame, E } from '@/store'
import { flag } from '@/engine'
import { Panel } from '@/components/game/Panel'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

function GroupTable({ title, rows, partial }: { title: string; rows: any[]; partial: boolean }) {
  return (
    <Panel className="mb-0">
      <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{title}{partial && <span className="ml-1 normal-case text-muted-foreground">(parcial)</span>}</h3>
      <table className="w-full border-collapse text-[13px]">
        <thead><tr className="text-[11px] uppercase text-muted-foreground"><th className="px-1.5 py-1 text-left">#</th><th className="px-1.5 py-1 text-left">Time</th><th className="px-1.5 py-1 text-left">V-D</th><th className="px-1.5 py-1 text-left">Saldo</th></tr></thead>
        <tbody>
          {rows.map((s, i) => (
            <tr key={s.id} className={cn('border-b border-border', s.team.isUser && 'bg-primary/10')}>
              <td className="px-1.5 py-1">{i < 2 && <span className="text-grn">✓</span>} {i + 1}</td>
              <td className="px-1.5 py-1">{s.team.isUser && '⭐ '}{flag(s.team.country)} {s.team.name}</td>
              <td className="px-1.5 py-1 font-mono-num">{s.w}-{s.l}</td>
              <td className="px-1.5 py-1 font-mono-num">{s.rd >= 0 ? '+' : ''}{s.rd}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Panel>
  )
}

export default function TournamentHub() {
  useGame()
  const d = E.getTournamentHubData()
  if (!d) return null
  const { at, task, opp, groupA, groupB, po, stageLabel } = d
  const u = E.userTeam()

  const nm = (t: any) => t ? `${t.isUser ? '⭐' : ''}${flag(t.country)} ${t.name}` : 'a definir'

  return (
    <div className="min-h-screen">
      <div className="flex items-center gap-3 border-b border-border bg-card/70 px-5 py-3.5 backdrop-blur">
        <div>
          <div className="text-lg font-extrabold">{at.tName}</div>
          <div className="text-xs text-muted-foreground">{at.city} {flag(at.country)} · {stageLabel}</div>
        </div>
        <div className="ml-auto text-right text-xs text-muted-foreground">
          Momentum no torneio: <b className={at.userMom >= 0 ? 'text-grn' : 'text-red2'}>{at.userMom >= 0 ? '+' : ''}{at.userMom}</b>
        </div>
      </div>

      <div className="mx-auto w-full max-w-[920px] px-4 py-5">
        {at.stage === 'done' ? (
          <Panel className="text-center">
            <h2 className="text-2xl font-extrabold">{at.placement === 1 ? '🏆 CAMPEÃO!' : at.placementLabel}</h2>
            <p className="my-2 text-sm text-muted-foreground">{at.tName} · {at.city} {flag(at.country)}</p>
            <Button className="w-full" onClick={() => E.exitTournament()}>Voltar ao gerenciamento</Button>
          </Panel>
        ) : task ? (
          <Panel>
            <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Próxima partida — {task.label} · MD{task.bo}</h3>
            <div className="flex items-center justify-between text-[15px]">
              <span>{flag(u.country)} <b>{u.name}</b></span>
              <b className="text-muted-foreground">vs</b>
              <span><b>{opp.name}</b> {flag(opp.country)}</span>
            </div>
            <Button className="mt-3 w-full font-bold" onClick={() => E.playNextTournamentMatch()}>Jogar ▶</Button>
          </Panel>
        ) : (
          <Panel><Button className="w-full" onClick={() => E.exitTournament()}>Voltar</Button></Panel>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <GroupTable title="Grupo A" rows={groupA} partial={at.stage === 'groups'} />
          <GroupTable title="Grupo B" rows={groupB} partial={at.stage === 'groups'} />
        </div>

        {po && at.stage !== 'groups' && (
          <Panel className="mt-4">
            <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">🏆 Playoffs</h3>
            <h4 className="mb-1 text-[11px] text-muted-foreground">Semifinais (MD{at.fmt.semiBo})</h4>
            {po.semis.map((s: any, i: number) => (
              <div key={i} className="flex items-center justify-between border-b border-border py-1.5 text-[13px]">
                <span>{nm(s.a)} <b>vs</b> {nm(s.b)}</span>
                <b>{s.winner ? `→ ${nm(s.winner)}` : ''}</b>
              </div>
            ))}
            <h4 className="mb-1 mt-2 text-[11px] text-muted-foreground">Final (MD{at.fmt.finalBo})</h4>
            {po.final.a || po.final.b
              ? <div className="flex items-center justify-between py-1.5 text-[13px]"><span>{nm(po.final.a)} <b>vs</b> {nm(po.final.b)}</span><b>{po.final.winner ? `→ ${nm(po.final.winner)}` : ''}</b></div>
              : <div className="py-1.5 text-[13px] text-muted-foreground">aguardando finalistas</div>}
          </Panel>
        )}
      </div>
    </div>
  )
}

import { E } from '@/store'
import { flag, teamMapPool, startingFive } from '@/engine'
import { Panel } from '@/components/game/Panel'
import { SectionTitle } from '@/components/game/primitives'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { cn } from '@/lib/utils'

const STYLES: [string, string][] = [['default', 'Padrão'], ['aggressive', 'Agressivo'], ['contact', 'Contato'], ['tactical', 'Tático'], ['anti', 'Anti-strat'], ['eco-heavy', 'Econômico']]

export default function Tatica() {
  const u = E.userTeam()
  if (!u.tactics) u.tactics = { style: 'default', aggression: 50, vetoByIGL: true, mapPool: {} }
  const t = u.tactics
  const commit = () => E.persist()

  return (
    <>
      <Panel>
        <SectionTitle icon="♟️">Filosofia tática (padrão das partidas)</SectionTitle>
        <p className="mb-3 text-xs text-muted-foreground">Define como coach + IGL conduzem por padrão. Você ajusta tudo de novo antes e durante cada partida.</p>
        <div className="mb-4">
          <label className="mb-1.5 block text-[11px] uppercase tracking-wider text-muted-foreground">Estilo base</label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {STYLES.map(([k, l]) => (
              <button key={k} onClick={() => { t.style = k; commit() }}
                className={cn('rounded-lg border px-3 py-2.5 text-[13px] font-semibold', t.style === k ? 'border-primary bg-primary/15 text-primary' : 'border-border bg-card hover:border-primary/60')}>{l}</button>
            ))}
          </div>
        </div>
        <div className="mb-4">
          <label className="mb-1.5 block text-[11px] uppercase tracking-wider text-muted-foreground">Agressividade padrão: <b className="text-primary">{t.aggression}</b></label>
          <Slider value={[t.aggression]} min={0} max={100} step={1} onValueChange={v => { t.aggression = v[0]; commit() }} />
        </div>
        <div>
          <label className="mb-1.5 block text-[11px] uppercase tracking-wider text-muted-foreground">Veto de mapas</label>
          <div className="flex gap-2">
            <Button variant={t.vetoByIGL ? 'default' : 'secondary'} size="sm" onClick={() => { t.vetoByIGL = true; commit() }}>IGL decide</Button>
            <Button variant={!t.vetoByIGL ? 'default' : 'secondary'} size="sm" onClick={() => { t.vetoByIGL = false; commit() }}>Eu decido na hora</Button>
          </div>
        </div>
      </Panel>

      <Panel>
        <SectionTitle icon="🗺️">Pool de mapas do time</SectionTitle>
        <p className="mb-2 text-xs text-muted-foreground">Soma das preferências dos seus 5 titulares. Mapas fortes valem pontos no veto; treine os fracos (evolução gradual e incerta).</p>
        <div className="space-y-1.5">
          {teamMapPool(u).map((x: any) => {
            const c = x.v >= 3 ? 'text-grn' : x.v <= -3 ? 'text-red2' : 'text-muted-foreground'
            const trained = u.trainMap === x.m
            return (
              <div key={x.m} className="flex items-center justify-between border-b border-border py-1.5 text-[13px]">
                <span className="font-semibold">{trained && '🎯 '}{x.m}</span>
                <span className="flex items-center gap-3">
                  <b className={cn('font-mono-num', c)}>{x.v >= 0 ? '+' : ''}{x.v.toFixed(1)}</b>
                  <Button size="sm" variant={trained ? 'default' : 'secondary'} onClick={() => { u.trainMap = trained ? null : x.m; commit() }}>{trained ? 'Treinando' : 'Treinar'}</Button>
                </span>
              </div>
            )
          })}
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          {u.trainMap ? <>Foco atual: <b>{u.trainMap}</b>. Ganhos chegam aos poucos e nem todo jogador responde igual.</> : 'Selecione um mapa para focar o treino do time.'}
        </p>
      </Panel>

      <Panel>
        <SectionTitle icon="🎭">Funções no time</SectionTitle>
        <div className="space-y-1">
          {startingFive(u).map((p: any) => (
            <div key={p.id} className="flex items-center justify-between border-b border-border py-1.5 text-[13px]">
              <span>{flag(p.nat)} <b>{p.n}</b></span>
              <span className="text-muted-foreground">{p.roles[0]}</span>
            </div>
          ))}
        </div>
      </Panel>
    </>
  )
}

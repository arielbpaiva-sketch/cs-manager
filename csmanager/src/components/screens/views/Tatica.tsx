import { E } from '@/store'
import { flag, teamMapPool, startingFive, styleFamiliarity, scaleColor, mapSideOutlook } from '@/engine'
import { Panel } from '@/components/game/Panel'
import { PageHeader, SectionTitle, HelpTip } from '@/components/game/primitives'
import { Button } from '@/components/ui/button'
import { TacticalBoard } from '@/components/game/TacticalBoard'
import { Swords, Map, Handshake, Drama, Target } from 'lucide-react'
import { cn } from '@/lib/utils'

const STYLES: [string, string][] = [['default', 'Padrão'], ['aggressive', 'Agressivo'], ['contact', 'Contato'], ['tactical', 'Tático'], ['anti', 'Anti-strat'], ['eco-heavy', 'Econômico']]

export default function Tatica() {
  const u = E.userTeam()
  if (!u.tactics) u.tactics = { style: 'default', aggression: 50, vetoByIGL: true, mapPool: {} }
  const t = u.tactics
  const commit = () => E.persist()

  return (
    <>
      <PageHeader icon={<Swords className="h-5 w-5" />} title="Táticas & Mapas" subtitle="Posicionamento, filosofia padrão das partidas, treino de mapas e funções"
        help="Onde você define como o time joga: as funções de cada jogador, a filosofia padrão das partidas, o treino de mapas e o aproveitamento por lado. É o preparo geral — dentro de cada partida você ainda ajusta tudo. Passe o mouse no ? de cada card para entender o pedaço." />

      <Panel>
        <SectionTitle icon={<Map className="h-[18px] w-[18px]" />} right={<HelpTip text="Define a função de cada titular (AWP, Entry, IGL, Support, Lurker…). Jogador na função que combina com ele rende mais. Você pode reorganizar aqui e também reajustar antes de cada partida." />}>Quadro tático · funções</SectionTitle>
        <p className="mb-3 text-xs text-muted-foreground">Defina a função de cada titular. O encaixe <b>afeta a força em partida</b> em duas camadas: encaixe do jogador na função (−3 a 0) e o <b>matchup contra o perfil do adversário</b> (±4, visto na preparação de cada jogo) — não existe escalação perfeita para todos os rivais.</p>
        <TacticalBoard />
      </Panel>

      <Panel>
        <SectionTitle icon={<Swords className="h-[18px] w-[18px]" />} right={<HelpTip text="A postura padrão que o time assume nas partidas (o estilo e o nível de agressividade). É o ponto de partida de cada mapa — dentro da partida você ainda muda tudo em timeouts. Combinar o estilo com o elenco rende melhor." />}>Filosofia tática (padrão das partidas)</SectionTitle>
        <p className="mb-3 text-xs text-muted-foreground">Define como coach + IGL conduzem por padrão — agora pré-configura cada partida (ainda editável antes e durante o jogo).</p>
        <div className="mb-4">
          <label className="mb-1.5 block text-[11px] uppercase tracking-wider text-muted-foreground">Estilo base</label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {STYLES.map(([k, l]) => (
              <button key={k} onClick={() => { t.style = k; commit() }}
                className={cn('rounded-lg border px-3 py-2.5 text-[13px] font-semibold', t.style === k ? 'border-primary bg-primary/15 text-primary' : 'border-border bg-card hover:border-primary/60')}>{l}</button>
            ))}
          </div>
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
        <SectionTitle icon={<Handshake className="h-[18px] w-[18px]" />} right={<HelpTip text="O quanto o time já está acostumado a cada estilo de jogo. Estilos mais rodados rendem melhor nas partidas; trocar de filosofia com frequência custa entrosamento até engrenar de novo." />}>Entrosamento por estilo</SectionTitle>
        <p className="mb-3 text-xs text-muted-foreground">Quão bem o elenco titular se encaixa em cada filosofia (fit de atributos). O estilo base atual fica destacado.</p>
        <div className="space-y-1.5">
          {styleFamiliarity(u).map((s: any) => {
            const active = s.style === t.style
            return (
              <div key={s.style} className={cn('flex items-center gap-3 rounded px-2 py-1.5', active && 'bg-primary/10')}>
                <span className={cn('w-24 shrink-0 text-[13px]', active ? 'font-bold text-primary' : '')}>{s.label}{active && ' ◂'}</span>
                <div className="h-[7px] flex-1 overflow-hidden rounded-full bg-foreground/10">
                  <div className="h-full rounded-full" style={{ width: `${s.value}%`, background: scaleColor(s.value) }} />
                </div>
                <b className="w-8 text-right font-mono-num text-[13px]" style={{ color: scaleColor(s.value) }}>{s.value}</b>
              </div>
            )
          })}
        </div>
      </Panel>

      <Panel>
        <SectionTitle icon={<Map className="h-[18px] w-[18px]" />} right={<HelpTip text="Soma das preferências dos seus 5 titulares + aproveitamento estimado por lado (composição do time + o mapa). Mapas fortes valem pontos no veto; treine os fracos." />}>Pool de mapas da org</SectionTitle>
        <div className="space-y-1.5">
          {teamMapPool(u).map((x: any) => {
            const c = x.v >= 3 ? 'text-grn' : x.v <= -3 ? 'text-red2' : 'text-muted-foreground'
            const trained = u.trainMap === x.m
            const so = mapSideOutlook(u, x.m)
            return (
              <div key={x.m} className="flex items-center justify-between border-b border-border py-1.5 text-[13px]">
                <span className="min-w-0">
                  <span className="flex items-center gap-1.5 font-semibold">{trained && <Target className="h-3.5 w-3.5 text-gold" />}{x.m}</span>
                  <span className="mt-0.5 block font-mono-num text-[11px] text-muted-foreground">
                    <b style={{ color: so.strong === 'T' ? 'hsl(var(--grn))' : undefined }}>TR {so.t}%</b>
                    {' · '}
                    <b style={{ color: so.strong === 'CT' ? 'hsl(var(--grn))' : undefined }}>CT {so.ct}%</b>
                  </span>
                </span>
                <span className="flex items-center gap-3">
                  <b className={cn('font-mono-num', c)}>{x.v >= 0 ? '+' : ''}{x.v.toFixed(1)}</b>
                  <Button size="sm" variant={trained ? 'default' : 'secondary'} onClick={() => { u.trainMap = trained ? null : x.m; commit() }}>{trained ? 'Treinando' : 'Treinar'}</Button>
                </span>
              </div>
            )
          })}
        </div>
        {u.trainMap ? (() => {
          const five = startingFive(u)
          const affs = five.map((p: any) => (p.mapAff && p.mapAff[u.trainMap]) || 0)
          const avg = affs.length ? affs.reduce((a: number, b: number) => a + b, 0) / affs.length : 0
          const maxed = affs.filter((a: number) => a >= 14).length
          const pct = Math.max(0, Math.min(100, (avg / 14) * 100))
          return (
            <div className="mt-2 space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-muted-foreground"><Target className="h-3.5 w-3.5 text-gold" /> Treinando <b className="text-foreground">{u.trainMap}</b></span>
                <span className="font-mono-num text-muted-foreground">afinidade média {avg.toFixed(1)} / 14{maxed > 0 ? ` · ${maxed}/5 no teto` : ''}</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full" style={{ background: 'hsl(var(--border))' }}>
                <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: 'hsl(var(--gold))' }} />
              </div>
              <p className="text-[11px] text-muted-foreground">Evolução gradual e incerta: a cada dia alguns titulares sobem um pouco (nem todos respondem igual). Sem prazo fixo — acompanhe pela média subir.</p>
            </div>
          )
        })() : <p className="mt-2 text-xs text-muted-foreground">Selecione um mapa para focar o treino da org.</p>}
      </Panel>

      <Panel>
        <SectionTitle icon={<Drama className="h-[18px] w-[18px]" />} right={<HelpTip text="Um resumo de quem ocupa cada função no elenco. Serve para ver de relance se falta um papel importante (um AWP, um IGL…) ou se há jogadores sobrando na mesma função." />}>Funções na org</SectionTitle>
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

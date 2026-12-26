import { E } from '@/store'
import { teamMapPool, startingFive, styleFamiliarity, mapSideOutlook } from '@/engine'
import { Panel } from '@/components/game/Panel'
import { PageHeader, HelpTip, StatBar, Seg } from '@/components/game/primitives'
import { PlayerAvatar } from '@/components/game/PlayerAvatar'
import { Button } from '@/components/ui/button'
import { TacticalBoard } from '@/components/game/TacticalBoard'
import { rateText } from '@/theme'
import { signed } from '@/lib/text'
import { cn } from '@/lib/utils'

const STYLES: [string, string][] = [['default', 'Padrão'], ['aggressive', 'Agressivo'], ['contact', 'Contato'], ['tactical', 'Tático'], ['anti', 'Anti-strat'], ['eco-heavy', 'Econômico']]

export default function Tatica() {
  const u = E.userTeam()
  if (!u.tactics) u.tactics = { style: 'default', aggression: 50, vetoByIGL: true, mapPool: {} }
  const t = u.tactics
  const commit = () => E.persist()
  const fam = Object.fromEntries(styleFamiliarity(u).map((s: any) => [s.style, s.value]))

  return (
    <>
      <PageHeader title="Táticas e Mapas" subtitle="Posicionamento, filosofia padrão das partidas, treino de mapas e funções"
        help="Onde você define como o time joga: as funções de cada jogador, a filosofia padrão das partidas, o treino de mapas e o aproveitamento por lado. É o preparo geral: dentro de cada partida você ainda ajusta tudo. Passe o mouse no ? de cada bloco para entender o pedaço." />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Panel title="Quadro tático e funções" right={<HelpTip text="Define a função de cada titular (AWP, Entry, IGL, Support, Lurker…). Jogador na função que combina com ele rende mais. Você pode reorganizar aqui e também reajustar antes de cada partida." />}>
          <TacticalBoard />
          <p className="mt-3 max-w-[75ch] text-sm text-muted-foreground">O encaixe <b className="text-foreground">afeta a força em partida</b> em duas camadas: encaixe do jogador na função (−3 a 0) e o <b className="text-foreground">matchup contra o perfil do adversário</b> (±4, visto na preparação de cada jogo). Nenhuma escalação é perfeita para todos os rivais.</p>
        </Panel>

        <div className="space-y-4">
          <Panel title="Filosofia tática" right={<HelpTip text="A postura padrão que o time assume nas partidas e o quanto o elenco titular se encaixa em cada uma (fit de atributos). É o ponto de partida de cada mapa: dentro da partida você ainda muda tudo em timeouts. Trocar de filosofia com frequência custa entrosamento até engrenar de novo." />}>
            <div role="group" aria-label="Estilo base" className="space-y-1">
              {STYLES.map(([k, l]) => {
                const on = t.style === k, v = fam[k]
                return (
                  <button key={k} type="button" aria-pressed={on} onClick={() => { t.style = k; commit() }}
                    className={cn('flex h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-base transition-colors', on ? 'on-team font-bold' : 'hover:bg-raised')}>
                    <span className="w-24 shrink-0">{l}</span>
                    {v != null && <><span className={cn('block h-1.5 flex-1 overflow-hidden rounded-sm', on ? 'bg-ink/20' : '')}>{on ? <span className="block h-full bg-ink" style={{ width: `${v}%` }} /> : <StatBar value={v} />}</span>
                    <b className={cn('num w-8 text-right text-lg', !on && rateText(v))}>{v}</b></>}
                  </button>
                )
              })}
            </div>
            <p className="mt-2 text-sm text-muted-foreground">O número é o encaixe dos titulares no estilo. O escolhido pré-configura cada partida e segue editável antes e durante o jogo.</p>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3">
              <span className="text-base font-semibold">Veto de mapas</span>
              <Seg label="Veto de mapas" value={t.vetoByIGL ? 'igl' : 'eu'} onChange={v => { t.vetoByIGL = v === 'igl'; commit() }} options={[{ id: 'igl', label: 'IGL decide' }, { id: 'eu', label: 'Eu decido na hora' }]} />
            </div>
          </Panel>
          <Panel title="Funções na org" right={<HelpTip text="Um resumo de quem ocupa cada função no elenco. Serve para ver de relance se falta um papel importante (um AWP, um IGL…) ou se há jogadores sobrando na mesma função." />}>
            {startingFive(u).map((p: any) => (
              <div key={p.id} className="flex items-center gap-3 border-t py-1 text-base first:border-t-0"><PlayerAvatar player={p} size={32} /><b className="flex-1 truncate">{p.n}</b><span className="text-sm text-muted-foreground">{p.roles[0]}</span></div>
            ))}
          </Panel>
        </div>
      </div>

      <Maps u={u} commit={commit} />
    </>
  )
}

function Maps({ u, commit }: { u: any; commit: () => void }) {
  const affs = u.trainMap ? startingFive(u).map((p: any) => (p.mapAff && p.mapAff[u.trainMap]) || 0) : []
  const avg = affs.length ? affs.reduce((a: number, b: number) => a + b, 0) / affs.length : 0
  const maxed = affs.filter((a: number) => a >= 14).length
  return (
    <Panel className="mt-4" title="Pool de mapas da org" right={<HelpTip text="Soma das preferências dos seus 5 titulares + aproveitamento estimado por lado (composição do time + o mapa). Mapas fortes valem pontos no veto; treine os fracos." />}>
      <div className="grid gap-x-8 lg:grid-cols-2">
        {teamMapPool(u).map((x: any) => {
          const trained = u.trainMap === x.m
          const so = mapSideOutlook(u, x.m)
          return (
            <div key={x.m} className="flex items-center gap-4 border-t py-2">
              <b className={cn('num wide w-[72px] shrink-0 text-2xl font-black', x.v >= 3 ? 'text-grn' : x.v <= -3 ? 'text-red2' : 'text-muted-foreground')}>{signed(x.v, 1)}</b>
              <div className="min-w-0 flex-1">
                <div className="text-base font-bold">{x.m}</div>
                {/* aproveitamento por lado: TR à esquerda, CT à direita */}
                <div className="num flex items-center gap-2 text-sm">
                  <span className={so.strong === 'T' ? 'font-bold' : 'text-muted-foreground'}>TR {so.t}%</span>
                  <span className="flex h-1.5 flex-1 gap-0.5 overflow-hidden rounded-sm" aria-hidden><span className="bg-tr" style={{ width: `${(so.t / (so.t + so.ct || 1)) * 100}%` }} /><span className="flex-1 bg-ct" /></span>
                  <span className={so.strong === 'CT' ? 'font-bold' : 'text-muted-foreground'}>CT {so.ct}%</span>
                </div>
              </div>
              <Button variant={trained ? 'default' : 'secondary'} aria-pressed={trained} className="w-[96px]" onClick={() => { u.trainMap = trained ? null : x.m; commit() }}>{trained ? 'Treinando' : 'Treinar'}</Button>
            </div>
          )
        })}
      </div>
      {u.trainMap ? (
        <div className="mt-4 border-t pt-3">
          <div className="flex items-baseline justify-between text-base"><span>Treinando <b>{u.trainMap}</b></span><span className="num text-sm text-muted-foreground">afinidade média {avg.toFixed(1)} de 14{maxed > 0 && `, ${maxed} de 5 no teto`}</span></div>
          <StatBar value={(avg / 14) * 100} tone="gold" className="mt-1.5" />
          <p className="mt-2 text-sm text-muted-foreground">Evolução gradual e incerta: a cada dia alguns titulares sobem um pouco (nem todos respondem igual). Sem prazo fixo, acompanhe pela média subir.</p>
        </div>
      ) : <p className="mt-3 text-sm text-muted-foreground">Selecione um mapa para focar o treino da org.</p>}
    </Panel>
  )
}

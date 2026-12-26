import { useState } from 'react'
import { E } from '@/store'
import {
  fmtMoney, flag, hash, ATTRS, ATTR_LABELS, ROLEW, TRAITS, fmVal, roleFit, personality,
  reputation, potentialLabel, projectedOvOf, ovDisplay, isOwned, band, moneyBand, clamp,
} from '@/engine'
import { Radar } from './Radar'
import { StarRating, StatBar, TeamPlate, Trend, Figure } from './primitives'
import { PlayerAvatar, PlayerPhoto } from './PlayerAvatar'
import { CloseButton } from './Modal'
import { fieldColor, rateText } from '@/theme'
import { teamPrimaryHSL } from '@/engine'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { FileSignature, ArrowUp, ArrowDown, UserMinus, Megaphone, Trophy } from 'lucide-react'

const ovStars = (ov: number) => clamp(((ov - 20) / 79) * 5, 0, 5)
/* Todo jogador pontua nas 5 funções — desempenha qualquer uma, melhor ou pior. */
const ALL_ROLES = ['IGL', 'AWP', 'Entry', 'Support', 'Lurker']

function attrTrend(p: any, k: string): 'up' | 'down' | null {
  if (!isOwned(p)) return null
  const developing = p.age < p.peakAge && p.ov < p.potential
  const declining = p.age >= p.declineAge
  const w = (ROLEW[p.roles[0]] || ROLEW.Rifler)[k]
  if (developing && w >= 1.2) return 'up'
  if (declining && (k === 'react' || k === 'stam')) return 'down'
  return null
}

const FORM_HELP = 'Forma: fase recente do jogador. Em alta soma ao OV efetivo nas partidas; em baixa reduz. Sobe com bons resultados e cai com maus. Some com o tempo.'

function Attr({ k, p }: { k: string; p: any }) {
  const owned = isOwned(p)
  const v = fmVal(p.attrs[k])
  const disp = owned ? '' + v : band(v, 12, 1, 99)
  const tr = attrTrend(p, k)
  // atributos-chave da função primária (peso alto no ROLEW), destacados à la FM
  const key = ((ROLEW[p.roles[0]] || ROLEW.Rifler)[k] || 0) >= 1.2
  return (
    <div className={cn('flex h-8 items-center justify-between rounded-sm px-2 text-sm', key && 'bg-raised')}>
      <span className={key ? 'font-semibold' : 'text-muted-foreground'}>{ATTR_LABELS[k]}</span>
      <span className="flex items-center gap-1">
        {tr && <Trend dir={tr} />}
        <b className={cn('num text-lg font-bold leading-none', rateText(v))}>{disp}</b>
      </span>
    </div>
  )
}

function Col({ title, children, className }: any) {
  return <div className={cn('min-w-0', className)}><h3 className="mb-1.5 text-base font-bold">{title}</h3>{children}</div>
}

function Attr2({ label, value, valueClass, title }: { label: string; value: any; valueClass?: string; title?: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-t py-1.5 text-sm" title={title}>
      <span className={cn('text-muted-foreground', title && 'cursor-help underline decoration-dotted underline-offset-2')}>{label}</span>
      <b className={cn('num text-right', valueClass)}>{value}</b>
    </div>
  )
}

function Status({ label, value, tone, title }: { label: string; value: React.ReactNode; tone?: string; title?: string }) {
  return <span className={cn(title && 'cursor-help')} title={title}>{label && <span className="text-muted-foreground">{label} </span>}<b className={cn('num', tone)}>{value}</b></span>
}

const TABS: [string, string][] = [['geral', 'Visão geral'], ['pessoais', 'Dados Pessoais'], ['desempenho', 'Desempenho'], ['carreira', 'Carreira'], ['historico', 'Histórico']]

export default function PlayerCard({ player, initialTab = 'geral' }: { player: any; initialTab?: string }) {
  const [tab, setTab] = useState(initialTab)
  const [swapping, setSwapping] = useState(false)
  const p = player
  const G = E.getState()
  const u = E.userTeam()
  const isUserP = u.roster.some((x: any) => x.id === p.id)
  const phase = p.age < p.peakAge && p.ov < p.potential ? 'Em evolução' : p.age >= p.declineAge ? 'Em declínio' : 'No auge'
  const projOv = projectedOvOf(p)

  // role suitability sorted, best first
  const rolesSorted = [...p.roles].sort((a: string, b: string) => roleFit(p, b) - roleFit(p, a))
  const mapAff = isUserP && p.mapAff ? Object.entries(p.mapAff).sort((a: any, b: any) => b[1] - a[1]) as [string, number][] : []

  function ownerName() { const t = E.ownerTeamOf(p.id); return t ? t.name : 'Agente livre' }

  const owner = isUserP ? u.name : ownerName()
  const free = owner === 'Agente livre'
  const cover = free ? undefined : ({ '--team': fieldColor(teamPrimaryHSL(owner)) } as React.CSSProperties)

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Capa: a cor é a do time do jogador */}
      <div className={cn('relative shrink-0', free ? 'bg-raised' : 'on-team')} style={cover}>
        <CloseButton onClick={() => E.closeModal()} className="absolute right-2 top-2 z-10" />
        <div className="flex items-stretch gap-5 pr-14">
          <PlayerPhoto player={p} ratio={1.12} face={0.52} className="hidden w-[212px] sm:block" />
          <div className="flex min-w-0 flex-1 flex-col justify-center py-4 pl-4 sm:pl-0">
            <div className="flex items-center gap-2 text-sm font-semibold">{!free && <TeamPlate name={owner} size={24} />}{owner}</div>
            <h2 className={cn('wide truncate font-black', p.n.length > 10 ? 'text-3xl' : 'text-4xl')}>{p.n}</h2>
            <p className="mt-1 text-base font-semibold">{p.roles.join(', ')} {p.roles[0] !== 'AWP' && <span className="num">#{Math.abs(hash(p.n)) % 30 + 1}</span>}</p>
            <p className="text-sm font-medium">{flag(p.nat)} {p.nat.toUpperCase()}, {p.age} anos, {phase.toLowerCase()}</p>
          </div>
          <div className="hidden flex-col justify-center text-right md:flex">
            <span className="text-sm font-medium">{isUserP ? 'Valor' : 'Cláusula (buyout)'}</span>
            <b className="num wide text-xl font-extrabold">{isUserP ? fmtMoney(p.value) : fmtMoney(p.buyout || p.value * 3)}</b>
            {isUserP && <span className="num text-sm font-medium">cláusula {fmtMoney(p.buyout || p.value * 3)}</span>}
            <span className="num mt-1 text-sm font-medium">{isUserP ? `${fmtMoney(p.salary)}/mês até ${G.year + (p.contract || 1)}` : `salário ~${moneyBand(p.salary, 0.5)}/mês`}</span>
          </div>
          <div className="flex flex-col items-center justify-center pl-2 text-center" title={`Habilidade ${ovStars(p.ov).toFixed(1)} de 5`}>
            <b className="num wide text-5xl font-black">{ovDisplay(p)}</b>
            <span className="text-sm font-semibold">Overall</span>
          </div>
        </div>
      </div>

      {/* Características e momento */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 border-b px-5 py-2.5 text-sm">
        <span className="flex items-center gap-2 text-muted-foreground">Habilidade <StarRating value={ovStars(p.ov)} /></span>
        <span className="flex items-center gap-2 text-muted-foreground">Potencial <StarRating value={ovStars(projOv)} /> <b className="num text-foreground">{potentialLabel(p)}</b></span>
        {p.tr.map((t: string) => (
          <span key={t} title={TRAITS[t]?.d} className={cn('cursor-help font-semibold', TRAITS[t]?.good === false ? 'text-red2' : 'text-gold')}>{TRAITS[t]?.n || t}</span>
        ))}
        {isUserP && (
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1 lg:ml-auto">
            <Status label="Forma" title={FORM_HELP} value={p.form > 5 ? 'Em alta' : p.form < -5 ? 'Em baixa' : 'Estável'} tone={p.form > 5 ? 'text-grn' : p.form < -5 ? 'text-red2' : ''} />
            <Status label="Moral" value={p.morale} />
            <Status label="" value={p.injuredDays > 0 ? `Lesão ${p.injuredDays}d` : 'Apto'} tone={p.injuredDays > 0 ? 'text-red2' : 'text-grn'} />
            <Status label="Contrato" value={`${p.contract}a`} tone={p.contract <= 1 ? 'text-red2' : ''} />
            {p.ego > 70 && <Status label="Ego" value={p.ego} tone="text-red2" />}
            {p.frustration > 50 && <Status label="Frustração" value={Math.round(p.frustration)} tone="text-red2" />}
          </span>
        )}
      </div>

      <div role="tablist" className="flex shrink-0 gap-1 overflow-x-auto px-4 pt-2">
        {TABS.map(([k, l]) => (
          <button key={k} role="tab" type="button" aria-selected={tab === k} onClick={() => setTab(k)} className={cn('whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-offset-[-2px]', tab === k ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground')}>{l}</button>
        ))}
      </div>

      {/* Body */}
      <div className="min-h-[300px] flex-1 overflow-y-auto p-5 pt-4" role="tabpanel">
        {tab === 'geral' && (
          <div className="grid gap-x-8 gap-y-5 md:grid-cols-2 lg:grid-cols-[1fr_1fr_1.15fr]">
            <div className="space-y-4">
              <Col title="Técnicos">{ATTRS.filter((a: any) => a[2] === 'tec').map(([k]: any) => <Attr key={k} k={k} p={p} />)}</Col>
              <Col title="Físicos">{ATTRS.filter((a: any) => a[2] === 'fis').map(([k]: any) => <Attr key={k} k={k} p={p} />)}</Col>
            </div>
            <div className="space-y-4">
              <Col title="Mentais">{ATTRS.filter((a: any) => a[2] === 'men').map(([k]: any) => <Attr key={k} k={k} p={p} />)}</Col>
              <Col title="Aptidão por função">
                {ALL_ROLES.slice().sort((a, b) => roleFit(p, b) - roleFit(p, a)).slice(0, 3).map((r: string, i: number) => (
                  <div key={r} className="flex h-8 items-center justify-between px-2 text-sm">
                    <span className={cn(i === 0 ? 'font-semibold' : 'text-muted-foreground')}>{r}{i === 0 ? ', a melhor' : p.roles.includes(r) ? ', natural' : ''}</span>
                    <StarRating value={clamp(roleFit(p, r) / 99 * 5, 0.5, 5)} />
                  </div>
                ))}
              </Col>
            </div>
            <Col title="Perfil" className="md:col-span-2 lg:col-span-1">
              <Radar player={p} size={250} />
              <Attr2 label="Personalidade" value={personality(p)} />
              <Attr2 label="Reputação" value={isUserP ? reputation(p) : `${reputation(p)} (scouting)`} />
            </Col>
            <p className="text-sm text-muted-foreground md:col-span-2 lg:col-span-3">Atributos em destaque são os que mais pesam na função {rolesSorted[0]}. Pontos completos das 5 funções no quadro tático (Táticas).</p>
          </div>
        )}

        {tab === 'pessoais' && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Col title="Dados pessoais">
              <Attr2 label="Nacionalidade" value={`${flag(p.nat)} ${p.nat.toUpperCase()}`} />
              <Attr2 label="Idade" value={`${p.age} anos`} />
              <Attr2 label="Nascimento (aprox.)" value={G.year - p.age} />
              <Attr2 label="Personalidade" value={isUserP ? personality(p) : '?'} />
              {isUserP ? <>
                <Attr2 label="Ego" value={p.ego} />
                <Attr2 label="Frustração" value={Math.round(p.frustration)} valueClass={p.frustration > 60 ? 'text-red2' : ''} />
              </> : <Attr2 label="Ego / frustração" value="só do seu elenco" />}
            </Col>
            <Col title="Contrato">
              <Attr2 label="Salário" value={isUserP ? `${fmtMoney(p.salary)}/mês` : `~${moneyBand(p.salary, 0.5)}/mês`} />
              <Attr2 label="Duração" value={isUserP ? `${p.contract} ano(s) · fim ${G.year + p.contract}` : '?'} />
              <Attr2 label="Multa rescisória" value={isUserP ? fmtMoney(E.releaseFee(p)) : `~${moneyBand(p.value * 2, 0.4)}`} />
              <Attr2 label="Cláusula (buyout)" value={fmtMoney(p.buyout || p.value * 3)} />
              <Attr2 label="% Premiação" value={isUserP ? `${p.prizeShare}%` : '?'} />
              <Attr2 label="% Lucro org" value={isUserP ? `${p.profitShare}%` : '?'} />
            </Col>
          </div>
        )}

        {tab === 'desempenho' && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Col title="Estado atual">
              <Attr2 label="Overall" value={ovDisplay(p)} />
              <Attr2 label="Forma" title={FORM_HELP} value={isUserP ? (p.form > 5 ? 'Em alta' : p.form < -5 ? 'Em baixa' : 'Estável') : '?'} />
              <Attr2 label="Moral" value={isUserP ? p.morale : '?'} />
              <Attr2 label="Consistência" value={isUserP ? fmVal(p.attrs.cons) : band(p.attrs.cons, 12, 1, 99)} />
              <Attr2 label="Condição física" value={isUserP ? (p.injuredDays > 0 ? `Lesionado (${p.injuredDays}d)` : 'Apto') : '?'} />
              <div className="mt-3 grid grid-cols-2 gap-4 text-sm text-muted-foreground"><div>Forma<StatBar value={50 + p.form * 2} className="mt-1" /></div><div>Moral<StatBar value={p.morale} className="mt-1" /></div></div>
            </Col>
            <Col title="Conforto por mapa">
              {mapAff.length > 0 ? mapAff.map(([m, v]) => {
                const tone = v >= 3 ? 'grn' : v <= -3 ? 'red' : 'muted'
                return (
                  <div key={m} className="flex items-center gap-3 border-t py-1.5 text-sm">
                    <span className="w-20 shrink-0 font-semibold">{m}</span>
                    <StatBar value={clamp(50 + v * 3.6, 5, 100)} tone={tone} />
                    <b className={cn('num w-9 text-right', v >= 3 ? 'text-grn' : v <= -3 ? 'text-red2' : 'text-muted-foreground')}>{v >= 0 ? '+' : ''}{Math.round(v)}</b>
                  </div>
                )
              }) : <p className="text-sm text-muted-foreground">Disponível só para jogadores do seu elenco.</p>}
            </Col>
          </div>
        )}

        {tab === 'carreira' && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Col title="Trajetória de carreira">
              <Attr2 label="Organização atual" value={isUserP ? u.name : ownerName()} />
              <Attr2 label="Overall atual" value={ovDisplay(p)} />
              <Attr2 label="Teto projetado" value={potentialLabel(p)}  />
              <Attr2 label="Idade de pico" value={isUserP ? `${p.peakAge} anos` : `${band(p.peakAge, 3, 17, 34)} anos`} />
              <Attr2 label="Início do declínio" value={isUserP ? `${p.declineAge} anos` : `${band(p.declineAge, 3, 25, 38)} anos`} />
              <Attr2 label="Fase" value={isUserP ? phase : 'estimada'} />
            </Col>
            <Col title="Leitura do olheiro">
              <p className="max-w-prose border-t pt-2 text-base text-muted-foreground">
                {p.age < p.peakAge && p.ov < p.potential
                  ? `Jovem com margem de evolução. Tende a melhorar até os ${p.peakAge} anos${u.infra.treino > 0 ? ', e o seu centro de treino acelera o processo.' : '.'}`
                  : p.age >= p.declineAge
                    ? 'Veterano em declínio físico. O rendimento tende a cair gradualmente. Planeje a sucessão.'
                    : 'No auge da carreira. Aproveite a janela de rendimento máximo.'}
              </p>
            </Col>
          </div>
        )}

        {tab === 'historico' && (() => {
          const career = (p.career || []).slice().reverse()   // mais recente primeiro
          if (!career.length) return <p className="text-sm text-muted-foreground">Sem histórico de eventos ainda. As estatísticas de KDA e rating aparecem aqui depois que o jogador disputa campeonatos.</p>
          const sum = (f: (c: any) => number) => career.reduce((s: number, c: any) => s + (f(c) || 0), 0)
          const maps = sum(c => c.maps), totK = sum(c => c.k), totD = sum(c => c.d)
          const wMaps = sum(c => c.maps || 1)
          const avgR = sum(c => (c.rating || 0) * (c.maps || 1)) / Math.max(1, wMaps)
          const titles = career.filter((c: any) => c.placement === 1).length
          const rColor = (r: number) => r >= 1.1 ? 'text-grn' : r < 0.95 ? 'text-red2' : ''
          return (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
                <Figure label="Eventos" value={career.length} />
                <Figure label="Títulos" value={titles} tone={titles > 0 ? 'text-gold' : ''} />
                <Figure label="Mapas" value={maps} />
                <Figure label="K/D" value={(totK / Math.max(1, totD)).toFixed(2)} />
                <Figure label="Rating médio" value={avgR.toFixed(2)} tone={rColor(avgR)} />
              </div>
              <div className="overflow-x-auto">
                <table className="num w-full text-sm">
                  <thead>
                    <tr className="text-xs text-muted-foreground">
                      <th className="px-2 py-1.5 text-left">Ano</th>
                      <th className="px-2 py-1.5 text-left">Evento</th>
                      <th className="px-2 py-1.5 text-center">Col.</th>
                      <th className="px-2 py-1.5 text-center">Mapas</th>
                      <th className="px-2 py-1.5 text-center">K-D-A</th>
                      <th className="px-2 py-1.5 text-center">Rating</th>
                    </tr>
                  </thead>
                  <tbody>
                    {career.map((c: any, i: number) => (
                      <tr key={i} className="border-t ">
                        <td className="px-2 py-1.5 text-muted-foreground">{c.year}</td>
                        <td className="px-2 py-1.5">{c.eventName}{c.tier ? <span className="ml-1 text-xs text-muted-foreground">T{c.tier}</span> : null}</td>
                        <td className="px-2 py-1.5 text-center">{c.placement === 1 ? <Trophy className="inline h-4 w-4 text-gold" /> : `${c.placement}º`}</td>
                        <td className="px-2 py-1.5 text-center text-muted-foreground">{c.maps}</td>
                        <td className="px-2 py-1.5 text-center">{c.k}-{c.d}-{c.a}</td>
                        <td className={cn('px-2 py-1.5 text-center font-bold', rColor(c.rating))}>{(c.rating || 0).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )
        })()}
      </div>

      {/* Swap chooser: ao promover com 5 titulares, escolha quem vai pro banco */}
      {swapping && (() => {
        const starters = u.roster.filter((x: any) => !x.benched).slice(0, 5)
        return (
          <div className="shrink-0 border-t bg-raised p-4">
            <div className="mb-2 text-base font-semibold">Promover {p.n}: quem vai pro banco?</div>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3 lg:grid-cols-5">
              {starters.map((s: any) => (
                <button
                  key={s.id}
                  onClick={() => { E.swapStarter(p.id, s.id); setSwapping(false) }}
                  className="flex items-center gap-2 rounded-lg bg-card p-1.5 pr-3 text-left text-sm transition-colors hover:bg-foreground hover:text-background"
                >
                  <PlayerAvatar player={s} size={36} />
                  <span className="font-semibold">{flag(s.nat)} {s.n}</span>
                  <span className="text-muted-foreground">{s.roles[0]}</span>
                  <ArrowDown className="ml-auto h-4 w-4 text-muted-foreground" />
                </button>
              ))}
            </div>
            <button className="mt-2 text-sm text-muted-foreground hover:text-foreground" onClick={() => setSwapping(false)}>Cancelar</button>
          </div>
        )
      })()}

      {/* Actions */}
      <div className="flex shrink-0 flex-wrap items-center gap-2 border-t px-5 py-3">
        {isUserP ? (
          <>
            {p.demandPending && (
              <>
                <span className="flex w-full items-center gap-2 text-base font-semibold sm:w-auto sm:flex-1"><Megaphone className="h-4 w-4 shrink-0 text-gold" /> {p.demandPending.txt}</span>
                <Button onClick={() => { E.resolveDemand(p.id, true); E.closeModal() }}>Atender</Button>
                <Button variant="destructive" onClick={() => { E.resolveDemand(p.id, false); E.closeModal() }}>Negar</Button>
              </>
            )}
            <Button disabled={!!E.renewLock(p)} title={E.renewLock(p) ? 'Um contrato por temporada' : undefined} onClick={() => E.openModal({ type: 'renew', playerId: p.id })}><FileSignature /> {E.renewLock(p) ? `Renova em ${E.fmtDate(E.renewLock(p))}` : 'Renovar contrato'}</Button>
            <Button
              variant="secondary"
              onClick={() => {
                if (!p.benched) { E.toggleBench(p.id); return }                       // titular → banco: direto
                const starters = u.roster.filter((x: any) => !x.benched).length
                if (starters >= 5) setSwapping(true)                                   // banco → titular com 5: escolher quem sai
                else E.toggleBench(p.id)
              }}
            >
              {p.benched ? <><ArrowUp /> Promover a titular</> : <><ArrowDown /> Mandar pro banco</>}
            </Button>
            <Button variant="destructive" onClick={() => E.openModal({ type: 'release', playerId: p.id })}><UserMinus /> Dispensar</Button>
            <Button variant="ghost" className="ml-auto" onClick={() => E.closeModal()}>Fechar</Button>
          </>
        ) : (
          <Button variant="ghost" className="ml-auto" onClick={() => E.closeModal()}>Fechar</Button>
        )}
      </div>
    </div>
  )
}

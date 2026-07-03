import { useState } from 'react'
import { E } from '@/store'
import {
  fmtMoney, flag, hash, ATTRS, ATTR_LABELS, ROLEW, TRAITS, scaleColor, fmVal, roleFit, personality,
  reputation, prosCons, potentialLabel, projectedOvOf, ovDisplay, isOwned, band, moneyBand, clamp,
} from '@/engine'
import { Radar } from './Radar'
import { StarRating } from './primitives'
import { PlayerAvatar } from './PlayerAvatar'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { X, FileSignature, ArrowUp, ArrowDown, UserMinus, Megaphone, ThumbsUp, ThumbsDown, TriangleAlert, Trophy } from 'lucide-react'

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

function Attr({ k, p }: { k: string; p: any }) {
  const owned = isOwned(p)
  const v = fmVal(p.attrs[k])
  const disp = owned ? '' + v : band(v, 12, 1, 99)
  const tr = attrTrend(p, k)
  // atributos-chave da função primária (peso alto no ROLEW) — destacados à la FM
  const key = ((ROLEW[p.roles[0]] || ROLEW.Rifler)[k] || 0) >= 1.2
  return (
    <div className={cn('flex items-center justify-between rounded py-[3px] pl-1.5 pr-0.5 text-[13px]', key && 'bg-primary/[0.07]')}>
      <span className="flex items-center gap-1.5">
        <span className={cn('h-1 w-1 shrink-0 rounded-full', key ? 'bg-primary' : 'bg-transparent')} />
        <span className={cn(key ? 'font-semibold text-foreground' : 'text-muted-foreground')}>{ATTR_LABELS[k]}</span>
      </span>
      <span className="flex items-center gap-1">
        {tr === 'up' && <span className="text-[10px] text-grn">▲</span>}
        {tr === 'down' && <span className="text-[10px] text-red2">▼</span>}
        <b className={cn('font-mono-num', key && 'text-[14px]')} style={{ color: scaleColor(v) }}>{disp}</b>
      </span>
    </div>
  )
}

function Col({ title, children, className }: any) {
  return (
    <div className={className}>
      <h4 className="mb-2 border-b border-border pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{title}</h4>
      {children}
    </div>
  )
}

function Attr2({ label, value, valueClass }: { label: string; value: any; valueClass?: string }) {
  return (
    <div className="flex items-center justify-between py-[3px] text-[13px]">
      <span className="text-muted-foreground">{label}</span>
      <b className={cn('font-mono-num', valueClass)}>{value}</b>
    </div>
  )
}

function Bar({ v }: { v: number }) {
  const pct = Math.max(0, Math.min(100, v))
  return <div className="mt-1 h-[7px] overflow-hidden rounded-full bg-foreground/10"><div className="h-full rounded-full" style={{ width: `${pct}%`, background: scaleColor(pct) }} /></div>
}

function StatusCard({ label, value, tone }: { label: string; value: React.ReactNode; tone?: string }) {
  return (
    <div className="rounded-lg border border-border bg-background/40 px-3 py-2">
      <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={cn('mt-0.5 text-sm font-bold', tone)}>{value}</div>
    </div>
  )
}

const TABS: [string, string][] = [['geral', 'Visão geral'], ['pessoais', 'Dados Pessoais'], ['desempenho', 'Desempenho'], ['carreira', 'Carreira'], ['historico', 'Histórico']]

export default function PlayerCard({ player, initialTab = 'geral' }: { player: any; initialTab?: string }) {
  const [tab, setTab] = useState(initialTab)
  const [swapping, setSwapping] = useState(false)
  const p = player
  const G = E.getState()
  const u = E.userTeam()
  const isUserP = u.roster.some((x: any) => x.id === p.id)
  const pc = prosCons(p)
  const phase = p.age < p.peakAge && p.ov < p.potential ? 'Em evolução' : p.age >= p.declineAge ? 'Em declínio' : 'No auge'
  const phaseTone = phase === 'Em evolução' ? 'text-grn' : phase === 'Em declínio' ? 'text-red2' : 'text-primary'
  const projOv = projectedOvOf(p)

  // role suitability sorted, best first
  const rolesSorted = [...p.roles].sort((a: string, b: string) => roleFit(p, b) - roleFit(p, a))
  const mapAff = isUserP && p.mapAff ? Object.entries(p.mapAff).sort((a: any, b: any) => b[1] - a[1]) as [string, number][] : []

  function ownerName() { const t = E.ownerTeamOf(p.id); return t ? t.name : 'Agente livre' }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-[#0c1a24]">
      {/* Header */}
      <div className="relative flex flex-wrap items-center gap-4 p-4"
        style={{ background: 'linear-gradient(105deg,#5a5f23 0%,#2c3a2a 38%,#13202b 70%)' }}>
        <button
          onClick={() => E.closeModal()}
          aria-label="Fechar"
          className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white/90 transition hover:bg-black/70 hover:text-white"
        ><X className="h-4 w-4" /></button>
        <PlayerAvatar player={p} size={80} rounded="lg" />
        <div>
          <h2 className="font-display flex items-center gap-2.5 text-2xl font-bold tracking-wide">
            {p.n}
            <span className="rounded bg-[#1d8f4e] px-2 text-[15px] font-extrabold text-white">{p.roles[0] === 'AWP' ? 'AWP' : '#' + (Math.abs(hash(p.n)) % 30 + 1)}</span>
          </h2>
          <div className="mt-1 text-xs text-[#d7e0c0]">{p.roles.join(' · ')}</div>
          <div className="text-xs text-[#d7e0c0]">{flag(p.nat)} {p.nat.toUpperCase()} · {p.age} anos · <span className={cn('font-semibold', phaseTone)}>{phase}</span></div>
        </div>
        <div className="flex flex-col gap-px text-xs text-[#cdd6c4]">
          <span>Clube</span><b className="text-white">{isUserP ? u.name : ownerName()}</b>
          <span className="mt-1">{isUserP ? reputation(p) : 'dados de scouting'}</span>
        </div>
        <div className="flex flex-col gap-px text-xs text-[#cdd6c4]">
          <span>{isUserP ? 'Valor · Cláusula' : 'Cláusula (buyout)'}</span>
          <b className="text-white">{isUserP ? `${fmtMoney(p.value)} · ${fmtMoney(p.buyout || p.value * 3)}` : fmtMoney(p.buyout || p.value * 3)}</b>
          <span className="mt-1">{isUserP ? `${fmtMoney(p.salary)}/m · fim ${G.year + (p.contract || 1)}` : `salário ~${moneyBand(p.salary, 0.5)}/m`}</span>
        </div>
        <div className="fm-spacer flex-1" />
        {/* CA / PA like FM */}
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-[10px] uppercase text-[#cdd6c4]">Habilidade</div>
            <StarRating value={ovStars(p.ov)} className="text-sm" />
            <div className="text-[10px] text-[#cdd6c4]">OV {ovDisplay(p)}</div>
          </div>
          <div className="text-right">
            <div className="text-[10px] uppercase text-[#cdd6c4]">Potencial</div>
            <StarRating value={ovStars(projOv)} className="text-sm" />
            <div className="text-[10px] text-[#cdd6c4]">{potentialLabel(p)}</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-5 border-b border-border bg-[#0c1a24] px-5 pt-2">
        {TABS.map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} className={cn('border-b-2 pb-2 text-[13px] font-semibold', tab === k ? 'border-primary text-primary' : 'border-transparent text-muted-foreground')}>{l}</button>
        ))}
      </div>

      {/* Body */}
      <div className="max-h-[72vh] overflow-auto p-5">
        {tab === 'geral' && (
          <>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
              {/* Roles + maps (the "pitch" equivalent) */}
              <Col title="Aptidão por função">
                {ALL_ROLES.slice().sort((a, b) => roleFit(p, b) - roleFit(p, a)).map((r: string, i: number) => {
                  const natural = p.roles.includes(r)
                  return (
                    <div key={r} className={cn('mb-1 flex items-center justify-between rounded-md px-2 py-1.5', i === 0 ? 'bg-primary/10' : '')}>
                      <span className={cn('text-[13px]', i === 0 && 'font-semibold', !natural && 'text-muted-foreground')}>
                        {r}
                        {i === 0 && <span className="ml-1 rounded bg-primary/20 px-1 text-[9px] font-bold uppercase text-primary">melhor</span>}
                        {natural && i !== 0 && <span className="ml-1 rounded bg-secondary px-1 text-[9px] font-bold uppercase text-muted-foreground">natural</span>}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <b className="font-mono-num text-[12px]" style={{ color: scaleColor(roleFit(p, r)) }}>{Math.round(roleFit(p, r))}</b>
                        <StarRating value={clamp(roleFit(p, r) / 99 * 5, 0.5, 5)} />
                      </span>
                    </div>
                  )
                })}
                {mapAff.length > 0 && (
                  <>
                    <h4 className="mb-2 mt-4 border-b border-border pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Conforto por mapa</h4>
                    {mapAff.map(([m, v]) => {
                      const norm = clamp(50 + v * 3.6, 5, 100)
                      const col = v >= 3 ? 'hsl(var(--grn))' : v <= -3 ? 'hsl(var(--red))' : 'hsl(var(--muted-foreground))'
                      return (
                        <div key={m} className="mb-1.5 flex items-center gap-2 text-[12px]">
                          <span className="w-16 shrink-0 text-muted-foreground">{m}</span>
                          <div className="h-[6px] flex-1 overflow-hidden rounded-full bg-foreground/10"><div className="h-full rounded-full" style={{ width: `${norm}%`, background: col }} /></div>
                          <span className="w-9 text-right font-mono-num" style={{ color: col }}>{v >= 0 ? '+' : ''}{Math.round(v)}</span>
                        </div>
                      )
                    })}
                  </>
                )}
                <h4 className="mb-2 mt-4 border-b border-border pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Características</h4>
                <ul className="space-y-1 text-[13px]">
                  {p.tr.length ? p.tr.map((t: string) => (
                    <li key={t} title={TRAITS[t]?.d} className="flex items-center gap-1.5">{TRAITS[t]?.good === false ? <TriangleAlert className="h-3.5 w-3.5 shrink-0 text-red2" /> : <span className="text-gold">✦</span>} {TRAITS[t]?.n || t}</li>
                  )) : <li className="text-muted-foreground">Sem características marcantes.</li>}
                </ul>
              </Col>
              <Col title="Técnicos">{ATTRS.filter((a: any) => a[2] === 'tec').map(([k]: any) => <Attr key={k} k={k} p={p} />)}</Col>
              <Col title="Mentais">
                {ATTRS.filter((a: any) => a[2] === 'men').map(([k]: any) => <Attr key={k} k={k} p={p} />)}
                <h4 className="mb-2 mt-4 border-b border-border pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Físicos</h4>
                {ATTRS.filter((a: any) => a[2] === 'fis').map(([k]: any) => <Attr key={k} k={k} p={p} />)}
              </Col>
              <Col title="Info">
                <Attr2 label="Personalidade" value={personality(p)} />
                <Attr2 label="Reputação" value={reputation(p)} />
                <div className="my-2"><Radar player={p} size={200} /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <h4 className="mb-1 flex items-center gap-1 text-[11px] font-semibold uppercase text-muted-foreground"><ThumbsUp className="h-3.5 w-3.5 text-grn" /> Prós</h4>
                    <ul className="space-y-0.5 text-[12px]">{pc.pros.length ? pc.pros.map((x: string) => <li key={x} className="text-grn">▲ {x}</li>) : <li className="text-muted-foreground">—</li>}</ul>
                  </div>
                  <div>
                    <h4 className="mb-1 flex items-center gap-1 text-[11px] font-semibold uppercase text-muted-foreground"><ThumbsDown className="h-3.5 w-3.5 text-red2" /> Contras</h4>
                    <ul className="space-y-0.5 text-[12px]">{pc.cons.length ? pc.cons.map((x: string) => <li key={x} className="text-red2">▼ {x}</li>) : <li className="text-muted-foreground">—</li>}</ul>
                  </div>
                </div>
              </Col>
            </div>

            <p className="mt-2 flex items-center gap-1.5 px-1 text-[11px] text-muted-foreground">
              <span className="inline-block h-1 w-1 rounded-full bg-primary" />
              atributos-chave da função <b className="text-foreground">{rolesSorted[0]}</b>
            </p>

            {/* Status strip (owned) */}
            {isUserP && (
              <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                <StatusCard label="Forma" value={p.form > 5 ? 'Em alta' : p.form < -5 ? 'Em baixa' : 'Estável'} tone={p.form > 5 ? 'text-grn' : p.form < -5 ? 'text-red2' : ''} />
                <StatusCard label="Moral" value={p.morale} tone={scaleColor(p.morale) === '#46d178' ? 'text-grn' : ''} />
                <StatusCard label="Condição" value={p.injuredDays > 0 ? `Lesão ${p.injuredDays}d` : 'Apto'} tone={p.injuredDays > 0 ? 'text-red2' : 'text-grn'} />
                <StatusCard label="Ego" value={p.ego} tone={p.ego > 70 ? 'text-red2' : ''} />
                <StatusCard label="Frustração" value={Math.round(p.frustration)} tone={p.frustration > 60 ? 'text-red2' : ''} />
                <StatusCard label="Contrato" value={`${p.contract}a`} tone={p.contract <= 1 ? 'text-red2' : ''} />
              </div>
            )}
          </>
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
              </> : <Attr2 label="Ego / frustração" value="— (só seu elenco)" />}
            </Col>
            <Col title="Contrato">
              <Attr2 label="Salário" value={isUserP ? `${fmtMoney(p.salary)}/mês` : `~${moneyBand(p.salary, 0.5)}/mês`} />
              <Attr2 label="Duração" value={isUserP ? `${p.contract} ano(s) · fim ${G.year + p.contract}` : '?'} />
              <Attr2 label="Multa rescisória" value={isUserP ? fmtMoney(p.value * 2) : `~${moneyBand(p.value * 2, 0.4)}`} />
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
              <Attr2 label="Forma" value={isUserP ? (p.form > 5 ? 'Em alta' : p.form < -5 ? 'Em baixa' : 'Estável') : '?'} />
              <Attr2 label="Moral" value={isUserP ? p.morale : '?'} />
              <Attr2 label="Consistência" value={isUserP ? fmVal(p.attrs.cons) : band(p.attrs.cons, 12, 1, 99)} />
              <Attr2 label="Condição física" value={isUserP ? (p.injuredDays > 0 ? `Lesionado (${p.injuredDays}d)` : 'Apto') : '?'} />
              <div className="mt-3"><div className="text-[11px] text-muted-foreground">Forma</div><Bar v={50 + p.form * 2} /></div>
              <div className="mt-2"><div className="text-[11px] text-muted-foreground">Moral</div><Bar v={p.morale} /></div>
            </Col>
            <Col title="Perfil radar"><Radar player={p} size={240} /></Col>
          </div>
        )}

        {tab === 'carreira' && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Col title="Trajetória de carreira">
              <Attr2 label="Clube atual" value={isUserP ? u.name : ownerName()} />
              <Attr2 label="Overall atual" value={ovDisplay(p)} />
              <Attr2 label="Teto projetado" value={potentialLabel(p)} valueClass="text-primary" />
              <Attr2 label="Idade de pico" value={isUserP ? `${p.peakAge} anos` : `${band(p.peakAge, 3, 17, 34)} anos`} />
              <Attr2 label="Início do declínio" value={isUserP ? `${p.declineAge} anos` : `${band(p.declineAge, 3, 25, 38)} anos`} />
              <Attr2 label="Fase" value={isUserP ? phase : 'estimada'} />
            </Col>
            <Col title="Leitura do olheiro">
              <p className="text-[13px] leading-relaxed text-muted-foreground">
                {p.age < p.peakAge && p.ov < p.potential
                  ? `Jovem com margem de evolução. Tende a melhorar até os ${p.peakAge} anos${u.infra.treino > 0 ? ' — e o seu centro de treino acelera o processo.' : '.'}`
                  : p.age >= p.declineAge
                    ? 'Veterano em declínio físico. O rendimento tende a cair gradualmente. Planeje a sucessão.'
                    : 'No auge da carreira. Aproveite a janela de rendimento máximo.'}
              </p>
            </Col>
          </div>
        )}

        {tab === 'historico' && (() => {
          const career = (p.career || []).slice().reverse()   // mais recente primeiro
          if (!career.length) return <p className="text-[13px] text-muted-foreground">Sem histórico de eventos ainda. As estatísticas de KDA e rating aparecem aqui depois que o jogador disputa campeonatos.</p>
          const sum = (f: (c: any) => number) => career.reduce((s: number, c: any) => s + (f(c) || 0), 0)
          const maps = sum(c => c.maps), totK = sum(c => c.k), totD = sum(c => c.d)
          const wMaps = sum(c => c.maps || 1)
          const avgR = sum(c => (c.rating || 0) * (c.maps || 1)) / Math.max(1, wMaps)
          const titles = career.filter((c: any) => c.placement === 1).length
          const rColor = (r: number) => r >= 1.1 ? 'text-grn' : r < 0.95 ? 'text-red2' : ''
          return (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                <StatusCard label="Eventos" value={career.length} />
                <StatusCard label="Títulos" value={titles} tone={titles > 0 ? 'text-primary' : ''} />
                <StatusCard label="Mapas" value={maps} />
                <StatusCard label="K/D" value={(totK / Math.max(1, totD)).toFixed(2)} />
                <StatusCard label="Rating médio" value={avgR.toFixed(2)} tone={rColor(avgR)} />
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-[12px]">
                  <thead>
                    <tr className="text-[10px] uppercase tracking-wider text-muted-foreground">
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
                      <tr key={i} className="border-t border-border/60">
                        <td className="px-2 py-1.5 font-mono-num text-muted-foreground">{c.year}</td>
                        <td className="px-2 py-1.5">{c.eventName}{c.tier ? <span className="ml-1 text-[10px] text-muted-foreground">T{c.tier}</span> : null}</td>
                        <td className="px-2 py-1.5 text-center font-mono-num">{c.placement === 1 ? <Trophy className="inline h-4 w-4 text-gold" /> : `${c.placement}º`}</td>
                        <td className="px-2 py-1.5 text-center font-mono-num text-muted-foreground">{c.maps}</td>
                        <td className="px-2 py-1.5 text-center font-mono-num">{c.k}-{c.d}-{c.a}</td>
                        <td className={cn('px-2 py-1.5 text-center font-mono-num font-bold', rColor(c.rating))}>{(c.rating || 0).toFixed(2)}</td>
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
          <div className="border-t border-border bg-background/40 p-3">
            <div className="mb-2 text-[12px] font-semibold">Promover <b className="text-primary">{p.n}</b> — quem vai pro banco?</div>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {starters.map((s: any) => (
                <button
                  key={s.id}
                  onClick={() => { E.swapStarter(p.id, s.id); setSwapping(false) }}
                  className="flex items-center gap-2 rounded-lg border border-border px-2 py-1.5 text-left text-[13px] transition hover:border-primary/60 hover:bg-primary/10"
                >
                  <PlayerAvatar player={s} size={26} rounded="full" />
                  <span className="font-semibold">{flag(s.nat)} {s.n}</span>
                  <span className="text-muted-foreground">{s.roles[0]}</span>
                  <ArrowDown className="ml-auto h-4 w-4 text-muted-foreground" />
                </button>
              ))}
            </div>
            <button className="mt-2 text-[12px] text-muted-foreground hover:text-foreground" onClick={() => setSwapping(false)}>Cancelar</button>
          </div>
        )
      })()}

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-2 border-t border-border p-3">
        {isUserP ? (
          <>
            {p.demandPending && (
              <>
                <span className="flex flex-1 items-center gap-1.5 rounded-lg border border-primary/40 bg-primary/10 px-3 py-1.5 text-[13px]"><Megaphone className="h-4 w-4 shrink-0 text-primary" /> {p.demandPending.txt}</span>
                <Button size="sm" onClick={() => { E.resolveDemand(p.id, true); E.closeModal() }}>Atender</Button>
                <Button size="sm" variant="destructive" onClick={() => { E.resolveDemand(p.id, false); E.closeModal() }}>Negar</Button>
              </>
            )}
            <Button onClick={() => E.openModal({ type: 'renew', playerId: p.id })}><FileSignature className="mr-1.5 h-4 w-4" /> Renovar contrato</Button>
            <Button
              variant="secondary"
              onClick={() => {
                if (!p.benched) { E.toggleBench(p.id); return }                       // titular → banco: direto
                const starters = u.roster.filter((x: any) => !x.benched).length
                if (starters >= 5) setSwapping(true)                                   // banco → titular com 5: escolher quem sai
                else E.toggleBench(p.id)
              }}
            >
              {p.benched ? <><ArrowUp className="mr-1.5 h-4 w-4" /> Promover a titular</> : <><ArrowDown className="mr-1.5 h-4 w-4" /> Mandar pro banco</>}
            </Button>
            <Button variant="destructive" onClick={() => E.openModal({ type: 'release', playerId: p.id })}><UserMinus className="mr-1.5 h-4 w-4" /> Dispensar</Button>
            <Button variant="ghost" className="ml-auto" onClick={() => E.closeModal()}>Fechar</Button>
          </>
        ) : (
          <Button variant="ghost" className="ml-auto" onClick={() => E.closeModal()}>Fechar</Button>
        )}
      </div>
    </div>
  )
}

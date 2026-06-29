import { useState } from 'react'
import { E } from '@/store'
import {
  fmtMoney, flag, hash, ATTRS, ATTR_LABELS, TRAITS, scaleColor, fmVal, roleFit, personality,
  reputation, prosCons, potentialLabel, ovDisplay, isOwned, band, moneyBand,
} from '@/engine'
import { Radar } from './Radar'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

function Stars({ fit }: { fit: number }) {
  const v05 = Math.max(0.5, Math.min(5, Math.round((fit / 100) * 10) / 2))
  return (
    <span className="relative inline-block leading-none">
      <span className="text-border">★★★★★</span>
      <span className="absolute left-0 top-0 overflow-hidden text-primary" style={{ width: `${(v05 / 5) * 100}%` }}>★★★★★</span>
    </span>
  )
}

function Attr({ k, p }: { k: string; p: any }) {
  const owned = isOwned(p)
  const v = fmVal(p.attrs[k])
  const disp = owned ? '' + v : band(v, 12, 1, 99)
  return (
    <div className="flex items-center justify-between py-[3px] text-[13px]">
      <span className="text-muted-foreground">{ATTR_LABELS[k]}</span>
      <b className="font-mono-num" style={{ color: scaleColor(v) }}>{disp}</b>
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

const TABS: [string, string][] = [['geral', 'Visão geral'], ['pessoais', 'Dados Pessoais'], ['desempenho', 'Desempenho'], ['carreira', 'Carreira']]

export default function PlayerCard({ player, initialTab = 'geral' }: { player: any; initialTab?: string }) {
  const [tab, setTab] = useState(initialTab)
  const p = player
  const G = E.getState()
  const u = E.userTeam()
  const isUserP = u.roster.some((x: any) => x.id === p.id)
  const pc = prosCons(p)
  const phase = p.age < p.peakAge && p.ov < p.potential ? 'ainda em evolução' : p.age >= p.declineAge ? 'em declínio' : 'no auge da carreira'

  function ownerName() { const t = E.ownerTeamOf(p.id); return t ? t.name : 'Agente livre' }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-[#0c1a24]">
      {/* Header */}
      <div className="relative flex flex-wrap items-center gap-4 p-4"
        style={{ background: 'linear-gradient(105deg,#5a5f23 0%,#2c3a2a 38%,#13202b 70%)' }}>
        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/15 bg-[#0c1a24] text-3xl font-extrabold text-primary">
          {p.n.slice(0, 2).toUpperCase()}
        </div>
        <div>
          <h2 className="flex items-center gap-2.5 text-2xl font-extrabold">
            {p.n}
            <span className="rounded bg-[#1d8f4e] px-2 text-[15px] font-extrabold text-white">{p.roles[0] === 'AWP' ? 'AWP' : '#' + (Math.abs(hash(p.n)) % 30 + 1)}</span>
          </h2>
          <div className="mt-1 text-xs text-[#d7e0c0]">{p.roles.join(' · ')}</div>
          <div className="text-xs text-[#d7e0c0]">{flag(p.nat)} {p.nat.toUpperCase()} · {p.age} anos{isUserP && ` · ${reputation(p) === 'Mundial' ? 'Estrela mundial' : p.tr.includes('estrela') ? 'Estrela' : 'Atleta'}`}</div>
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
        <div className="ml-auto flex flex-col items-end gap-1 text-xs text-[#cdd6c4]">
          <span>Relatório</span>
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1d8f4e] font-extrabold text-white">{isUserP ? fmVal(p.ov) : '?'}</div>
          <span>OV {ovDisplay(p)}</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-5 border-b border-border bg-[#0c1a24] px-5 pt-2">
        {TABS.map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} className={cn('border-b-2 pb-2 text-[13px] font-semibold', tab === k ? 'border-primary text-primary' : 'border-transparent text-muted-foreground')}>{l}</button>
        ))}
      </div>

      {/* Body */}
      <div className="max-h-[70vh] overflow-auto p-5">
        {tab === 'geral' && (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
            <Col title="Funções">
              {p.roles.map((r: string, i: number) => (
                <div key={r} className={cn('flex items-center justify-between py-1 text-[13px]', i === 0 && 'font-semibold')}>
                  <span>{r}{i === 0 && <span className="text-muted-foreground"> (principal)</span>}</span>
                  <Stars fit={roleFit(p, r)} />
                </div>
              ))}
              <h4 className="mb-2 mt-4 border-b border-border pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Características</h4>
              <ul className="space-y-1 text-[13px]">
                {p.tr.length ? p.tr.map((t: string) => (
                  <li key={t} title={TRAITS[t]?.d}>{TRAITS[t]?.good === false ? '⚠️' : '✦'} {TRAITS[t]?.n || t}</li>
                )) : <li className="text-muted-foreground">Sem características marcantes.</li>}
              </ul>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div><div className="text-[11px] text-muted-foreground">Forma</div><Bar v={50 + p.form * 2} /></div>
                <div><div className="text-[11px] text-muted-foreground">Moral</div><Bar v={p.morale} /></div>
              </div>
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
              <Attr2 label="Potencial" value={potentialLabel(p)} valueClass="text-primary" />
              <div className="my-2"><Radar player={p} size={210} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <h4 className="mb-1 text-[11px] font-semibold uppercase text-muted-foreground">👍 Prós</h4>
                  <ul className="space-y-0.5 text-[12px]">{pc.pros.length ? pc.pros.map((x: string) => <li key={x} className="text-grn">▲ {x}</li>) : <li className="text-muted-foreground">—</li>}</ul>
                </div>
                <div>
                  <h4 className="mb-1 text-[11px] font-semibold uppercase text-muted-foreground">👎 Contras</h4>
                  <ul className="space-y-0.5 text-[12px]">{pc.cons.length ? pc.cons.map((x: string) => <li key={x} className="text-red2">▼ {x}</li>) : <li className="text-muted-foreground">—</li>}</ul>
                </div>
              </div>
            </Col>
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
              <Attr2 label="Overall" value={ovDisplay(p)} valueClass="" />
              <Attr2 label="Forma" value={isUserP ? (p.form > 5 ? 'Em alta' : p.form < -5 ? 'Em baixa' : 'Estável') : '?'} />
              <Attr2 label="Moral" value={isUserP ? p.morale : '?'} />
              <Attr2 label="Consistência" value={isUserP ? fmVal(p.attrs.cons) : band(p.attrs.cons, 12, 1, 99)} />
              <Attr2 label="Condição física" value={isUserP ? (p.injuredDays > 0 ? `Lesionado (${p.injuredDays}d)` : 'Apto') : '?'} />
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
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-2 border-t border-border p-3">
        {isUserP ? (
          <>
            {p.demandPending && (
              <>
                <span className="flex-1 rounded-lg border border-primary/40 bg-primary/10 px-3 py-1.5 text-[13px]">📣 {p.demandPending.txt}</span>
                <Button size="sm" onClick={() => { E.resolveDemand(p.id, true); E.closeModal() }}>Atender</Button>
                <Button size="sm" variant="destructive" onClick={() => { E.resolveDemand(p.id, false); E.closeModal() }}>Negar</Button>
              </>
            )}
            <Button onClick={() => E.openModal({ type: 'renew', playerId: p.id })}>📝 Renovar contrato</Button>
            <Button variant="secondary" onClick={() => E.toggleBench(p.id)}>{p.benched ? '⬆️ Promover a titular' : '⬇️ Mandar pro banco'}</Button>
            <Button variant="destructive" onClick={() => E.openModal({ type: 'release', playerId: p.id })}>Dispensar</Button>
            <Button variant="ghost" className="ml-auto" onClick={() => E.closeModal()}>Fechar</Button>
          </>
        ) : (
          <Button variant="ghost" className="ml-auto" onClick={() => E.closeModal()}>Fechar</Button>
        )}
      </div>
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
  return <div className="mt-1 h-[7px] overflow-hidden rounded-full bg-black/40"><div className="h-full rounded-full" style={{ width: `${pct}%`, background: scaleColor(pct) }} /></div>
}

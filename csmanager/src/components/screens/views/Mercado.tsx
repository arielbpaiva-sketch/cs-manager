import { useState } from 'react'
import { E } from '@/store'
import { fmtMoney, flag, ROLES, isWindowOpen, ownerTeamOf, ovDisplay, potentialLabel, scaleColor } from '@/engine'
import { Panel, Notice } from '@/components/game/Panel'
import { PageHeader, OvBadge, RoleTag } from '@/components/game/primitives'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from "@/lib/utils"
import { ArrowLeftRight, Handshake } from "lucide-react"

const NEG_LABELS: Record<string, string> = {
  clubPending: 'Aguardando a org', playerPending: 'Aguardando o jogador', clubCountered: 'Contraproposta da org',
  clubAccepted: 'Org liberou — proponha contrato', playerCountered: 'Jogador pede mais',
}

/** Resumo do que VOCÊ propôs (e o que estão pedindo) — pra não esquecer a proposta. */
function negSummary(n: any): string {
  if (n.stage === 'clubCountered') return `Sua oferta ${fmtMoney(n.fee)} · pedem ${fmtMoney(n.counterFee)}`
  if (n.stage === 'clubAccepted') return `Liberado por ${fmtMoney(n.acceptedFee || n.fee)} — falta o contrato`
  if (n.stage === 'clubPending') return `Sua oferta: ${fmtMoney(n.fee)}`
  if (n.terms) {
    const want = n.stage === 'playerCountered'
      ? ` · quer ${n.counterField === 'prize' ? `${n.counterValue}% premiação` : n.counterField === 'years' ? `${n.counterValue} anos` : `${fmtMoney(n.wantSalary)}/mês`}`
      : ''
    return `Sua proposta: ${fmtMoney(n.terms.salary)}/mês · ${n.terms.years}a${want}`
  }
  return ''
}

function Negotiations() {
  const G = E.getState()
  const negs = (G.negotiations || []).filter((n: any) => !['failed', 'done'].includes(n.stage))
  if (!negs.length) return null
  return (
    <Panel className="!p-0 overflow-hidden">
      <div className="border-b border-border bg-background/40 px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground"><Handshake className="mr-1.5 inline h-3.5 w-3.5" /> Negociações em andamento</div>
      <div>
        {negs.map((n: any) => {
          const due = Math.max(0, Math.ceil((n.replyDate - G.date.getTime()) / 86400000))
          const accent = n.stage === 'clubAccepted' ? 'border-l-[hsl(var(--grn))]' : n.stage.includes('Countered') ? 'border-l-[hsl(var(--primary))]' : 'border-l-pur'
          return (
            <div key={n.id} className={cn('flex flex-wrap items-center gap-3 border-b border-border border-l-[3px] px-4 py-2.5', accent)}>
              <div className="min-w-0 flex-1">
                <button className="font-semibold text-blu hover:underline" onClick={() => E.openModal({ type: 'player', id: n.playerId, tab: 'geral' })}>{flag(n.playerNat)} {n.playerName}</button>
                <div className="text-[11px] text-muted-foreground">{n.fromTeamName} · {NEG_LABELS[n.stage] || n.stage}</div>
                <div className="text-[11px] text-muted-foreground">{negSummary(n)}</div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {(n.stage === 'clubPending' || n.stage === 'playerPending') && <span className="text-xs text-muted-foreground">~{due}d</span>}
                {n.stage === 'clubAccepted' && <Button size="sm" onClick={() => E.openModal({ type: 'contract', playerId: n.playerId, fromTeamId: n.fromTeamId, negId: n.id })}>Propor contrato</Button>}
                {n.stage === 'clubCountered' && <>
                  <Button size="sm" onClick={() => E.acceptClubCounter(n.id)}>Aceitar {fmtMoney(n.counterFee)}</Button>
                  <Button size="sm" variant="secondary" onClick={() => E.openModal({ type: 'clubOffer', playerId: n.playerId, teamId: n.fromTeamId, negId: n.id })}>Renegociar</Button>
                </>}
                {n.stage === 'playerCountered' && <>
                  <Button size="sm" onClick={() => E.acceptPlayerCounter(n.id)}>Aceitar {n.counterField === 'prize' ? `${n.counterValue}% premiação` : n.counterField === 'years' ? `${n.counterValue} anos` : `${fmtMoney(n.wantSalary)}/mês`}</Button>
                  <Button size="sm" variant="secondary" onClick={() => E.openModal({ type: 'contract', playerId: n.playerId, fromTeamId: n.fromTeamId, negId: n.id })}>Renegociar</Button>
                </>}
                <Button size="sm" variant="ghost" className="text-red2 hover:text-red2" onClick={() => E.withdrawNegotiation(n.id)}>Desistir</Button>
              </div>
            </div>
          )
        })}
      </div>
    </Panel>
  )
}

const DEFAULTS = { role: 'all', ageMin: '', ageMax: '', ovMin: '', ovMax: '' }

export default function Mercado() {
  const G = E.getState()
  const [tab, setTab] = useState<'fa' | 'clubs' | 'sell'>('fa')
  const [f, setF] = useState({ ...DEFAULTS })
  const [sort, setSort] = useState<{ key: string; dir: 'asc' | 'desc' }[]>([])
  const open = isWindowOpen()

  const isFA = tab === 'fa'
  const rowPrice = (p: any) => isFA ? Math.round(p.value * 0.25) : p.value

  function list() {
    let base: any[] = isFA ? G.freeAgents.slice() : []
    if (!isFA) G.world.forEach((t: any) => { if (!t.isUser) t.roster.forEach((p: any) => base.push(p)) })
    base = base.filter((p: any) => {
      if (f.role !== 'all' && !p.roles.includes(f.role)) return false
      if (f.ageMin && p.age < +f.ageMin) return false
      if (f.ageMax && p.age > +f.ageMax) return false
      if (f.ovMin && p.ov < +f.ovMin) return false
      if (f.ovMax && p.ov > +f.ovMax) return false
      return true
    })
    const val = (p: any, key: string) => key === 'age' ? p.age : key === 'ov' ? p.ov : rowPrice(p)
    base.sort((a, b) => {
      for (const s of sort) { const av = val(a, s.key), bv = val(b, s.key); if (av !== bv) return s.dir === 'asc' ? av - bv : bv - av }
      return b.ov - a.ov
    })
    return base
  }

  function toggleSort(key: string) {
    setSort(prev => {
      const i = prev.findIndex(s => s.key === key)
      const next = [...prev]
      if (i < 0) next.push({ key, dir: 'asc' })
      else if (next[i].dir === 'asc') next[i] = { key, dir: 'desc' }
      else next.splice(i, 1)
      return next
    })
  }
  const sArrow = (key: string) => { const s = sort.find(s => s.key === key); return s ? (s.dir === 'asc' ? ' ▲' : ' ▼') : '' }
  const sortBtn = (key: string, lbl: string) => {
    const idx = sort.findIndex(s => s.key === key); const s = idx >= 0 ? sort[idx] : null
    return <Button size="sm" variant={s ? 'default' : 'secondary'} onClick={() => toggleSort(key)}>{lbl}{s && ` ${s.dir === 'asc' ? '▲' : '▼'}${sort.length > 1 ? ` (${idx + 1}º)` : ''}`}</Button>
  }

  const rows = tab === 'sell' ? [] : list()

  return (
    <>
      <PageHeader icon={<ArrowLeftRight className="h-5 w-5" />} title="Mercado de transferências"
        subtitle={open ? 'Janela ABERTA · agentes livres e compras entre clubes' : 'Janela fechada · só agentes livres entram fora de jan/jun/jul'}
        help="Onde você reforça e enxuga o elenco: contrata agentes livres (entram a qualquer momento), compra jogadores de outros clubes (só na janela jan/jun/jul) e vende/dispensa os seus. Filtre por função/idade/OV e negocie o contrato aqui. Acompanhe suas negociações em andamento no topo." />

      <Negotiations />

      {/* tabs */}
      <div className="mb-3 flex gap-2">
        {([['fa', 'Agentes livres'], ['clubs', 'Comprar de clubes'], ['sell', 'Vender / dispensar']] as const).map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} className={cn('rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors', tab === k ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/50')}>{l}</button>
        ))}
      </div>

      {!open && tab !== 'sell' && <Notice tone="bad">Janela fechada — compras entre clubes só em <b>jan/jun/jul</b>. Agentes livres podem entrar a qualquer momento.</Notice>}

      {tab === 'sell' ? (
        <SellPanel />
      ) : (
        <>
          {/* filters */}
          <div className="my-3 flex flex-wrap items-end gap-3 rounded-xl border border-border bg-card/50 p-3">
            <div>
              <label className="mb-1 block text-[10px] uppercase text-muted-foreground">Função</label>
              <select value={f.role} onChange={e => setF({ ...f, role: e.target.value })} className="h-8 rounded-md border border-input bg-background px-2 text-sm">
                <option value="all">Todas</option>
                {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <FilterRange label="Idade" a={f.ageMin} b={f.ageMax} onA={(v: string) => setF({ ...f, ageMin: v })} onB={(v: string) => setF({ ...f, ageMax: v })} />
            <FilterRange label="Overall" a={f.ovMin} b={f.ovMax} onA={(v: string) => setF({ ...f, ovMin: v })} onB={(v: string) => setF({ ...f, ovMax: v })} />
            <div>
              <label className="mb-1 block text-[10px] uppercase text-muted-foreground">Ordenar</label>
              <div className="flex gap-1">{sortBtn('age', 'Idade')}{sortBtn('ov', 'OV')}{sortBtn('price', 'Preço')}</div>
            </div>
          </div>

          {/* list — Ranking-style rows */}
          <Panel className="!p-0 overflow-hidden">
            <div className={cn('grid items-center gap-2 border-b border-border bg-background/40 px-3 py-2 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground',
              isFA ? 'grid-cols-[1fr_44px_64px_88px] sm:grid-cols-[1.6fr_48px_minmax(0,1.3fr)_56px_72px_90px_96px]'
                   : 'grid-cols-[1fr_44px_64px_88px] sm:grid-cols-[1.6fr_minmax(0,1fr)_48px_minmax(0,1.3fr)_56px_72px_90px_96px]')}>
              <div>Jogador</div>
              {!isFA && <div className="hidden sm:block">Org</div>}
              <div onClick={() => toggleSort('age')} className="cursor-pointer select-none hover:text-foreground">Id{sArrow('age')}</div>
              <div className="hidden sm:block">Funções</div>
              <div onClick={() => toggleSort('ov')} className="hidden cursor-pointer select-none hover:text-foreground sm:block">OV{sArrow('ov')}</div>
              <div className="hidden sm:block">Pot.</div>
              <div onClick={() => toggleSort('price')} className="cursor-pointer select-none text-right hover:text-foreground sm:text-left">{isFA ? 'Signing' : 'Preço'}{sArrow('price')}</div>
              <div></div>
            </div>
            {rows.map((p: any) => {
              const team = isFA ? null : ownerTeamOf(p.id)
              return (
                <div key={p.id} className={cn('grid items-center gap-2 border-b border-border px-3 py-2 text-[13px] transition-colors hover:bg-secondary/40',
                  isFA ? 'grid-cols-[1fr_44px_64px_88px] sm:grid-cols-[1.6fr_48px_minmax(0,1.3fr)_56px_72px_90px_96px]'
                       : 'grid-cols-[1fr_44px_64px_88px] sm:grid-cols-[1.6fr_minmax(0,1fr)_48px_minmax(0,1.3fr)_56px_72px_90px_96px]')}>
                  <button className="truncate text-left font-semibold text-blu hover:underline" onClick={() => E.openModal({ type: 'player', id: p.id, tab: 'geral' })}>{flag(p.nat)} {p.n}</button>
                  {!isFA && <div className="hidden truncate text-muted-foreground sm:block">{team?.name || '—'}</div>}
                  <div className="text-muted-foreground">{p.age}</div>
                  <div className="hidden sm:block"><div className="flex flex-wrap gap-1">{p.roles.map((r: string) => <RoleTag key={r} role={r} />)}</div></div>
                  <div className="hidden sm:block"><OvBadge value={ovDisplay(p)} size="sm" /></div>
                  <div className="hidden font-mono-num sm:block" style={{ color: scaleColor(p.potential) }}>{potentialLabel(p)}</div>
                  <div className="text-right font-mono-num sm:text-left">{fmtMoney(rowPrice(p))}</div>
                  <div className="text-right">
                    <Button size="sm" variant={isFA ? 'default' : 'secondary'} disabled={!isFA && !open} onClick={() => E.startTransfer(p, isFA ? null : team)}>Negociar</Button>
                  </div>
                </div>
              )
            })}
            {rows.length === 0 && <div className="px-3 py-6 text-center text-sm text-muted-foreground">Nenhum jogador com esses filtros.</div>}
          </Panel>
          <p className="px-1 text-xs text-muted-foreground">{rows.length} jogador(es) · clique no nome para a ficha completa.</p>
        </>
      )}
    </>
  )
}

function FilterRange({ label, a, b, onA, onB }: any) {
  return (
    <div>
      <label className="mb-1 block text-[10px] uppercase text-muted-foreground">{label}</label>
      <div className="flex items-center gap-1">
        <Input className="h-8 w-16" type="number" placeholder="min" value={a} onChange={e => onA(e.target.value)} />
        <span className="text-muted-foreground">–</span>
        <Input className="h-8 w-16" type="number" placeholder="máx" value={b} onChange={e => onB(e.target.value)} />
      </div>
    </div>
  )
}

function SellPanel() {
  const u = E.userTeam()
  const open = isWindowOpen()
  return (
    <Panel className="!p-0 overflow-hidden">
      <div className="border-b border-border bg-background/40 px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Seu elenco</div>
      {u.roster.map((p: any) => (
        <div key={p.id} className="flex flex-wrap items-center gap-3 border-b border-border px-3 py-2.5 text-[13px]">
          <span className="font-semibold">{flag(p.nat)} {p.n}</span>
          <span className="text-muted-foreground">{p.age}a</span>
          <OvBadge value={p.ov} size="sm" />
          <span className="font-mono-num text-muted-foreground">Valor {fmtMoney(p.value)}</span>
          <div className="ml-auto flex gap-2">
            <Button size="sm" variant="secondary" disabled={!open} onClick={() => E.openModal({ type: 'sell', playerId: p.id })}>Vender</Button>
            <Button size="sm" variant="ghost" className="text-red2 hover:text-red2" onClick={() => E.openModal({ type: 'release', playerId: p.id })}>Dispensar</Button>
          </div>
        </div>
      ))}
      <p className="px-3 py-2 text-xs text-muted-foreground">Vender exige janela aberta. Dispensar pode a qualquer momento (paga rescisão).</p>
    </Panel>
  )
}

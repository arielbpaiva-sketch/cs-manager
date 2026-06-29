import { useState } from 'react'
import { E } from '@/store'
import { fmtMoney, flag, ROLES, isWindowOpen, ownerTeamOf, ovDisplay, potentialLabel } from '@/engine'
import { Panel, Notice } from '@/components/game/Panel'
import { SectionTitle, OvBadge, RoleTag } from '@/components/game/primitives'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

const NEG_LABELS: Record<string, string> = {
  clubPending: '⏳ Aguardando o clube', playerPending: '⏳ Aguardando o jogador', clubCountered: '↩️ Contraproposta do clube',
  clubAccepted: '✅ Clube liberou — proponha contrato', playerCountered: '↩️ Jogador pede mais',
}

function Negotiations() {
  const G = E.getState()
  const negs = (G.negotiations || []).filter((n: any) => !['failed', 'done'].includes(n.stage))
  if (!negs.length) return null
  return (
    <Panel>
      <SectionTitle icon="🤝">Negociações em andamento</SectionTitle>
      <div className="space-y-2">
        {negs.map((n: any) => {
          const due = Math.max(0, Math.ceil((n.replyDate - G.date.getTime()) / 86400000))
          return (
            <div key={n.id} className={cn('rounded-r-lg border-l-[3px] bg-background/40 p-2.5', n.stage === 'clubAccepted' ? 'border-l-[hsl(var(--grn))]' : 'border-l-pur')}>
              <div className="mb-1 text-[11px] text-muted-foreground">{flag(n.playerNat)} {n.playerName} · {n.fromTeamName} · {NEG_LABELS[n.stage] || n.stage}</div>
              <div className="flex flex-wrap items-center gap-2">
                {(n.stage === 'clubPending' || n.stage === 'playerPending') && <span className="text-xs text-muted-foreground">resposta em ~{due}d</span>}
                {n.stage === 'clubAccepted' && <Button size="sm" onClick={() => E.openModal({ type: 'contract', playerId: n.playerId, fromTeamId: n.fromTeamId, negId: n.id })}>Propor contrato</Button>}
                {n.stage === 'clubCountered' && <Button size="sm" onClick={() => E.acceptClubCounter(n.id)}>Aceitar {fmtMoney(n.counterFee)}</Button>}
                {n.stage === 'playerCountered' && <Button size="sm" onClick={() => E.acceptPlayerCounter(n.id)}>Aceitar {fmtMoney(n.wantSalary)}/mês</Button>}
                <Button size="sm" variant="destructive" onClick={() => E.withdrawNegotiation(n.id)}>Desistir</Button>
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
  const u = E.userTeam()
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
  const sortBtn = (key: string, lbl: string) => {
    const idx = sort.findIndex(s => s.key === key); const s = idx >= 0 ? sort[idx] : null
    return <Button size="sm" variant={s ? 'default' : 'secondary'} onClick={() => toggleSort(key)}>{lbl}{s && ` ${s.dir === 'asc' ? '▲' : '▼'}${sort.length > 1 ? ` (${idx + 1}º)` : ''}`}</Button>
  }

  const rows = tab === 'sell' ? [] : list()

  return (
    <>
      <Negotiations />
      <Panel>
        <SectionTitle icon="💱">Mercado de transferências</SectionTitle>
        <Notice tone={open ? 'ok' : 'bad'}>
          {open ? <span className="text-grn font-semibold">🟢 Janela ABERTA</span> : <span className="text-red2 font-semibold">🔴 Janela fechada</span>}
          {' '}— Janelas: <b>Janeiro</b> e <b>Junho–Julho</b>. Caixa: <b>{fmtMoney(u.budget)}</b>.
        </Notice>

        <div className="my-3 flex gap-2">
          {([['fa', 'Agentes livres'], ['clubs', 'Comprar de clubes'], ['sell', 'Vender / dispensar']] as const).map(([k, l]) => (
            <button key={k} onClick={() => setTab(k)} className={cn('rounded-lg border px-3 py-1.5 text-xs font-semibold', tab === k ? 'border-primary text-primary' : 'border-border text-muted-foreground hover:border-primary/50')}>{l}</button>
          ))}
        </div>

        {tab === 'sell' ? (
          <SellPanel />
        ) : (
          <>
            <div className="mb-3 flex flex-wrap items-end gap-3 rounded-lg border border-border bg-background/40 p-3">
              <div>
                <label className="mb-1 block text-[10px] uppercase text-muted-foreground">Função</label>
                <select value={f.role} onChange={e => setF({ ...f, role: e.target.value })} className="rounded-md border border-input bg-background px-2 py-1.5 text-sm">
                  <option value="all">Todas</option>
                  {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <FilterRange label="Idade" a={f.ageMin} b={f.ageMax} onA={v => setF({ ...f, ageMin: v })} onB={v => setF({ ...f, ageMax: v })} />
              <FilterRange label="Overall" a={f.ovMin} b={f.ovMax} onA={v => setF({ ...f, ovMin: v })} onB={v => setF({ ...f, ovMax: v })} />
              <div>
                <label className="mb-1 block text-[10px] uppercase text-muted-foreground">Ordenar</label>
                <div className="flex gap-1">{sortBtn('age', 'Idade')}{sortBtn('ov', 'OV')}{sortBtn('price', 'Preço')}</div>
              </div>
            </div>
            <p className="mb-2 text-xs text-muted-foreground">{rows.length} jogador(es) · clique no nome para a ficha completa.</p>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-[13px]">
                <thead>
                  <tr className="text-[11px] uppercase tracking-wide text-muted-foreground">
                    <th className="px-2 py-2 text-left">Jogador</th>
                    {!isFA && <th className="hidden px-2 py-2 text-left sm:table-cell">Time</th>}
                    <th className="px-2 py-2 text-left">Idade</th><th className="px-2 py-2 text-left">Func</th>
                    <th className="px-2 py-2 text-left">OV</th><th className="hidden px-2 py-2 text-left sm:table-cell">Pot.</th>
                    <th className="px-2 py-2 text-left">{isFA ? 'Signing' : 'Preço'}</th><th></th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((p: any) => {
                    const team = isFA ? null : ownerTeamOf(p.id)
                    return (
                      <tr key={p.id} className="border-b border-border hover:bg-secondary/40">
                        <td className="px-2 py-2"><button className="font-semibold text-blu hover:underline" onClick={() => E.openModal({ type: 'player', id: p.id, tab: 'geral' })}>{flag(p.nat)} {p.n}</button></td>
                        {!isFA && <td className="hidden px-2 py-2 text-muted-foreground sm:table-cell">{team?.name || '—'}</td>}
                        <td className="px-2 py-2">{p.age}</td>
                        <td className="px-2 py-2"><div className="flex flex-wrap gap-1">{p.roles.map((r: string) => <RoleTag key={r} role={r} />)}</div></td>
                        <td className="px-2 py-2"><OvBadge value={ovDisplay(p)} size="sm" /></td>
                        <td className="hidden px-2 py-2 text-muted-foreground sm:table-cell">{potentialLabel(p)}</td>
                        <td className="px-2 py-2 font-mono-num">{fmtMoney(rowPrice(p))}</td>
                        <td className="px-2 py-2">
                          <Button size="sm" variant={isFA ? 'default' : 'secondary'} disabled={!isFA && !open} onClick={() => E.startTransfer(p, isFA ? null : team)}>Negociar</Button>
                        </td>
                      </tr>
                    )
                  })}
                  {rows.length === 0 && <tr><td colSpan={8} className="px-2 py-4 text-center text-muted-foreground">Nenhum jogador com esses filtros.</td></tr>}
                </tbody>
              </table>
            </div>
          </>
        )}
      </Panel>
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
    <>
      <table className="w-full border-collapse text-[13px]">
        <tbody>
          {u.roster.map((p: any) => (
            <tr key={p.id} className="border-b border-border">
              <td className="px-2 py-2 font-semibold">{flag(p.nat)} {p.n}</td>
              <td className="px-2 py-2">{p.age}</td>
              <td className="px-2 py-2"><OvBadge value={p.ov} size="sm" /></td>
              <td className="px-2 py-2 font-mono-num text-muted-foreground">Valor {fmtMoney(p.value)}</td>
              <td className="px-2 py-2">
                <div className="flex gap-2">
                  <Button size="sm" variant="secondary" disabled={!open} onClick={() => E.openModal({ type: 'sell', playerId: p.id })}>Vender</Button>
                  <Button size="sm" variant="destructive" onClick={() => E.openModal({ type: 'release', playerId: p.id })}>Dispensar</Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-xs text-muted-foreground">Vender exige janela aberta. Dispensar pode a qualquer momento, mas paga rescisão.</p>
    </>
  )
}

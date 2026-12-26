import { useState } from 'react'
import { E } from '@/store'
import { fmtMoney, flag, ROLES, isWindowOpen, ownerTeamOf, ovDisplay, potentialLabel } from '@/engine'
import { Panel, Notice } from '@/components/game/Panel'
import { NegotiationRow, openNegotiations } from '@/components/game/Negotiation'
import { PlayerAvatar } from '@/components/game/PlayerAvatar'
import { PageHeader, OvBadge, RoleTag, Seg, SortHead, TeamPlate, Tag, Empty, Figure } from '@/components/game/primitives'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { rateText } from '@/theme'
import { cn } from '@/lib/utils'

const DEFAULTS = { role: 'all', ageMin: '', ageMax: '', ovMin: '', ovMax: '' }
const openPlayer = (p: any) => E.openModal({ type: 'player', id: p.id, tab: 'geral' })

export default function Mercado() {
  const G = E.getState()
  const [tab, setTab] = useState<'fa' | 'clubs' | 'sell'>('fa')
  const [f, setF] = useState({ ...DEFAULTS })
  const [sort, setSort] = useState<{ key: string; dir: 'asc' | 'desc' }[]>([])
  const open = isWindowOpen()
  const negs = openNegotiations()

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
  const Head = (key: string, label: string) => {
    const i = sort.findIndex(s => s.key === key)
    return <SortHead active={i >= 0} dir={sort[i]?.dir || 'asc'} onClick={() => toggleSort(key)} title="Clique para ordenar. Dá pra combinar colunas.">{label}{sort.length > 1 && i >= 0 && ` (${i + 1}º)`}</SortHead>
  }

  const rows = tab === 'sell' ? [] : list()
  const filtered = JSON.stringify(f) !== JSON.stringify(DEFAULTS)

  return (
    <>
      <PageHeader title="Mercado de transferências"
        subtitle={<><b className={open ? 'text-grn' : 'text-red2'}>{open ? 'Janela aberta' : 'Janela fechada'}</b>{open ? ', agentes livres e compras entre clubes' : ', só agentes livres entram fora de jan/jun/jul'}</>}
        right={<Figure className="text-right" value={fmtMoney(E.userTeam().budget)} label="Seu caixa" size="sm" tone={E.userTeam().budget < 0 ? 'text-red2' : undefined} />}
        help="Onde você reforça e enxuga o elenco: contrata agentes livres (entram a qualquer momento), compra jogadores de outros clubes (só na janela jan/jun/jul) e vende/dispensa os seus. Filtre por função/idade/OV e negocie o contrato aqui. Acompanhe suas negociações em andamento no topo." />

      {negs.length > 0 && <Panel title="Negociações em andamento" flush className="mb-4">{negs.map((n: any) => <NegotiationRow key={n.id} n={n} />)}</Panel>}

      <div className="mb-3 flex flex-wrap items-end gap-x-5 gap-y-3">
        <Seg label="Lista" value={tab} onChange={setTab} options={[{ id: 'fa', label: 'Agentes livres' }, { id: 'clubs', label: 'Comprar de clubes' }, { id: 'sell', label: 'Vender / dispensar' }]} />
        {tab !== 'sell' && <>
          <label className="text-sm text-muted-foreground"><span className="mb-1 block">Função</span>
            <select value={f.role} onChange={e => setF({ ...f, role: e.target.value })} className="h-10 rounded-lg border bg-background px-2 text-base text-foreground">
              <option value="all">Todas</option>
              {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </label>
          <FilterRange label="Idade" a={f.ageMin} b={f.ageMax} onA={(v: string) => setF({ ...f, ageMin: v })} onB={(v: string) => setF({ ...f, ageMax: v })} />
          <FilterRange label="Overall" a={f.ovMin} b={f.ovMax} onA={(v: string) => setF({ ...f, ovMin: v })} onB={(v: string) => setF({ ...f, ovMax: v })} />
          <span className="num pb-2 text-sm text-muted-foreground">{rows.length} jogador{rows.length !== 1 && 'es'} {filtered && <button type="button" className="font-semibold text-foreground underline" onClick={() => setF({ ...DEFAULTS })}>limpar filtros</button>}</span>
        </>}
      </div>

      {!open && tab === 'clubs' && <Notice tone="bad" className="mb-3">Compras entre clubes só em <b>jan/jun/jul</b>. Agentes livres podem entrar a qualquer momento.</Notice>}

      {tab === 'sell' ? <SellPanel /> : (
        <Panel flush className="overflow-x-auto pb-1">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="h-10 text-left text-xs text-muted-foreground [&>th]:px-2 [&>th]:font-semibold">
                <th className="!pl-4">Jogador</th>
                {!isFA && <th className="hidden sm:table-cell">Organização</th>}
                <th>{Head('ov', 'OV')}</th><th className="hidden sm:table-cell">Potencial</th><th className="hidden sm:table-cell">Funções</th><th className="text-right">{Head('age', 'Idade')}</th>
                <th className="text-right">{Head('price', isFA ? 'Luvas' : 'Preço')}</th><th><span className="sr-only">Ação</span></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p: any) => {
                const team = isFA ? null : ownerTeamOf(p.id)
                return (
                  <tr key={p.id} className="border-t transition-colors hover:bg-raised [&>td]:px-2 [&>td]:py-1.5">
                    <td className="!pl-4"><button type="button" className="flex items-center gap-3 text-left text-base font-bold hover:underline" onClick={() => openPlayer(p)}><PlayerAvatar player={p} size={44} />{p.n} {flag(p.nat)}</button></td>
                    {!isFA && <td className="hidden sm:table-cell"><span className="flex items-center gap-2">{team && <TeamPlate name={team.name} size={24} />}{team?.name || 'Sem clube'}</span></td>}
                    <td><OvBadge value={ovDisplay(p)} /></td>
                    <td className={cn('num hidden font-semibold sm:table-cell', rateText(p.potential))}>{potentialLabel(p)}</td>
                    <td className="hidden sm:table-cell"><span className="flex gap-2">{p.roles.map((r: string) => <RoleTag key={r} role={r} />)}</span></td>
                    <td className="num text-right">{p.age}</td>
                    <td className="num text-right text-base font-bold">{fmtMoney(rowPrice(p))}</td>
                    <td className="!pr-4 text-right"><Button size="sm" variant="secondary" disabled={!isFA && !open} title={!isFA && !open ? 'A janela entre clubes está fechada' : undefined} onClick={() => E.startTransfer(p, isFA ? null : team)}>Negociar</Button></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {rows.length === 0 && <Empty>Nenhum jogador com esses filtros.</Empty>}
        </Panel>
      )}
    </>
  )
}

function FilterRange({ label, a, b, onA, onB }: any) {
  return (
    <div role="group" aria-label={label} className="text-sm text-muted-foreground"><span className="mb-1 block">{label}</span>
      <div className="flex items-center gap-1.5">
        <Input className="num w-[76px] px-2.5" type="number" placeholder="mín" aria-label={`${label} mínima`} value={a} onChange={e => onA(e.target.value)} />
        a
        <Input className="num w-[76px] px-2.5" type="number" placeholder="máx" aria-label={`${label} máxima`} value={b} onChange={e => onB(e.target.value)} />
      </div>
    </div>
  )
}

function SellPanel() {
  const u = E.userTeam()
  const open = isWindowOpen()
  return (
    <Panel flush title="Seu elenco" right="Vender exige janela aberta e 90 dias de casa. Dispensar pode a qualquer momento (paga rescisão).">
      {u.roster.map((p: any) => { const lock = E.saleLock(p); return (
        <div key={p.id} className="flex flex-wrap items-center gap-4 border-t px-4 py-2">
          <button type="button" className="flex min-w-[200px] items-center gap-3 text-left text-lg font-bold hover:underline" onClick={() => openPlayer(p)}><PlayerAvatar player={p} size={52} />{p.n} {flag(p.nat)}</button>
          <OvBadge value={p.ov} />
          <span className="text-sm text-muted-foreground">{p.age} anos</span>
          {p.benched && <Tag>Reserva</Tag>}
          <span className="num ml-auto text-right"><b className="text-lg">{fmtMoney(p.value)}</b><span className="block text-xs text-muted-foreground">{lock ? `venda a partir de ${E.fmtDate(lock)}` : 'valor de mercado'}</span></span>
          <div className="flex gap-2">
            <Button variant="secondary" disabled={!open || !!lock} title={!open ? 'A janela está fechada' : lock ? 'Chegou há menos de 90 dias' : undefined} onClick={() => E.openModal({ type: 'sell', playerId: p.id })}>Vender</Button>
            <Button variant="ghost" className="text-red2 hover:text-red2" onClick={() => E.openModal({ type: 'release', playerId: p.id })}>Dispensar</Button>
          </div>
        </div>
      ) })}
      {!u.roster.length && <Empty>Você não tem jogadores para vender.</Empty>}
    </Panel>
  )
}

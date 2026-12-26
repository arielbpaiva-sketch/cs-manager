import { cn } from '@/lib/utils'
import { E } from '@/store'
import { plain } from '@/lib/text'
import { fieldColor } from '@/theme'
import { teamPrimaryHSL } from '@/engine'
import { NEWS_KIND, newsKind, newsAccent, parseDetail, newsByline } from './news-kind'
import type { NewsBlock } from './news-kind'
import { PlayerPhoto } from './PlayerAvatar'
import { playerPhoto } from './photo-focus'
import { TeamPlate, teamLogo } from './primitives'

/** De quem a notícia fala: jogador com foto primeiro, depois a organização citada. */
export function newsSubject(n: any): { player: any | null; team: string | null } {
  const g = E.getState(); if (!g) return { player: null, team: null }
  const txt = ` ${n.txt || ''} `
  const has = (name: string) => { const i = txt.indexOf(name); return i > 0 && !/[\wÀ-ú]/.test(txt[i - 1]) && !/[\wÀ-ú]/.test(txt[i + name.length]) }
  const user = E.userTeam()
  let player: any = null
  for (const t of [user, ...g.world.filter((t: any) => t !== user)]) { player = t?.roster.find((p: any) => playerPhoto(p) && has(p.n)); if (player) break }
  if (!player) player = (g.freeAgents || []).find((p: any) => playerPhoto(p) && has(p.n)) || null
  let at = 1e9, team: string | null = null
  for (const t of g.world) if (teamLogo(t.name) && has(t.name) && txt.indexOf(t.name) < at) { at = txt.indexOf(t.name); team = t.name }
  if (!team && user && has(user.name)) team = user.name
  return { player, team }
}
export const isTitle = (n: any) => /CAMPEÃO/.test(n.txt || '') && has(n.txt, E.userTeam()?.name)
const has = (s: string, name?: string) => !!name && s.includes(name)

/** Miniatura da caixa de entrada: foto, logo ou ícone do assunto. */
export function NewsThumb({ n, size = 44, subject }: { n: any; size?: number; subject?: ReturnType<typeof newsSubject> }) {
  const s = subject || newsSubject(n)
  if (s.player) return <PlayerPhoto player={s.player} size={size} face={0.62} className="rounded" />
  if (s.team) return <TeamPlate name={s.team} size={size} />
  return <NewsBadge n={n} size={size} />
}

export function NewsBadge({ n, size = 44, className }: { n: any; size?: number; className?: string }) {
  const kind = newsKind(n.who, n.type); const ac = newsAccent(kind); const Icon = NEWS_KIND[kind].Icon
  return <span className={cn('flex shrink-0 items-center justify-center rounded', ac.bg, className)} style={{ width: size, height: size }}><Icon className={ac.text} style={{ width: size * 0.48, height: size * 0.48 }} /></span>
}

function Facts({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="grid grid-cols-2 gap-x-6 sm:grid-cols-3">
      {rows.map(([k, v], i) => (
        <div key={i} className="border-t py-2"><dd className="num text-lg font-bold leading-tight">{plain(v)}</dd><dt className="text-sm text-muted-foreground">{k}</dt></div>
      ))}
    </dl>
  )
}

function Body({ blocks }: { blocks: NewsBlock[] }) {
  return (
    <div className="flex max-w-[68ch] flex-col gap-3">
      {blocks.map((b, i) => b.kind === 'kv' ? <Facts key={i} rows={b.rows} />
        : <p key={i} className={i === 0 ? 'text-lg font-medium' : 'text-base text-muted-foreground'}>{plain(b.text)}</p>)}
    </div>
  )
}

/** Capa: foto do assunto sobre a cor do time. Sem assunto, faixa neutra com o ícone da editoria. */
function Cover({ n, big }: { n: any; big: boolean }) {
  const { player, team } = newsSubject(n)
  const owner = team || (player && E.ownerTeamOf(player.id)?.name) || null
  const five = big ? E.userTeam().roster.filter((p: any) => !p.benched).slice(0, 5) : []
  if (!player && !team) return null
  return (
    <div className={cn('relative flex shrink-0 items-end justify-between overflow-hidden', big && 'wipe', owner ? 'on-team' : 'bg-raised', big ? 'h-[196px]' : 'h-[152px]')} style={owner ? { '--team': fieldColor(teamPrimaryHSL(owner)) } as React.CSSProperties : undefined}>
      {owner ? <TeamPlate name={owner} size={big ? 104 : 88} className="mb-5 ml-5" /> : <span />}
      {big ? <span className="flex h-full">{five.map((p: any) => <PlayerPhoto key={p.id} player={p} ratio={0.62} face={0.38} className="h-full" />)}</span>
        : player && <PlayerPhoto player={player} ratio={1.45} face={0.58} className="h-full" />}
    </div>
  )
}

export function NewsArticle({ n }: { n: any }) {
  const kind = newsKind(n.who, n.type)
  const meta = NEWS_KIND[kind], ac = newsAccent(kind), Icon = meta.Icon
  const blocks = parseDetail(n.detail || '')
  const by = newsByline(n.id, kind)
  const title = isTitle(n)

  /* Torcida: post de rede social */
  if (kind === 'torcida') {
    return (
      <div className="p-6 pr-14">
        <div className="flex items-center gap-3">
          <NewsBadge n={n} size={44} className="rounded-full" />
          <div><div className="text-base font-bold leading-tight">Torcedor Fiel</div><div className="text-sm text-muted-foreground">@fielzao, {n.date}</div></div>
        </div>
        <p className="mt-4 text-xl font-semibold">{plain(n.txt)}</p>
        {blocks.length > 0 && <div className="mt-3"><Body blocks={blocks} /></div>}
        <p className="num mt-5 border-t pt-3 text-sm text-muted-foreground"><b className="text-foreground">{12 + (n.id % 80)}</b> respostas, <b className="text-foreground">{4 + (n.id % 40)}</b> reposts, <b className="text-foreground">{80 + (n.id % 900)}</b> curtidas</p>
      </div>
    )
  }

  /* Vestiário: conversa */
  if (kind === 'vestiario') {
    return (
      <>
        <Cover n={n} big={false} />
        <div className="p-6 pr-14">
          <h1 className="text-xl font-extrabold">{plain(n.txt)}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{meta.label}, {n.date}</p>
          <div className="mt-4 flex flex-col items-start gap-2">
            {(blocks.length ? blocks : [{ kind: 'p', text: n.txt } as NewsBlock]).map((b: any, i: number) => (
              b.kind === 'kv' ? <Facts key={i} rows={b.rows} /> : <p key={i} className="max-w-[88%] rounded-xl rounded-tl-none bg-raised px-3.5 py-2 text-base">{plain(b.text)}</p>
            ))}
          </div>
        </div>
      </>
    )
  }

  /* Matéria */
  return (
    <article>
      <Cover n={n} big={title} />
      <div className="p-6">
        <h1 className={cn('narrow pr-8 font-extrabold', title ? 'text-3xl' : 'text-2xl')}>{plain(n.txt)}</h1>
        <p className="mt-2 flex flex-wrap items-center gap-x-1.5 text-sm text-muted-foreground"><Icon className={cn('h-4 w-4', ac.text)} /><b className={ac.text}>{meta.label}</b> por {by.reporter}, {by.outlet.replace(' · ', ', ')}. {n.date}</p>
        <div className="mt-4">
          {blocks.length ? <Body blocks={blocks} /> : <p className="text-base text-muted-foreground">Cobertura em atualização, sem mais detalhes por enquanto.</p>}
        </div>
      </div>
    </article>
  )
}

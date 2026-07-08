import { cn } from '@/lib/utils'
import { NEWS_KIND, newsKind, newsAccent, parseDetail } from './news-kind'
import type { NewsKind, NewsBlock } from './news-kind'

function KV({ rows, ac }: { rows: [string, string][]; ac: any }) {
  return (
    <div className={cn('rounded-lg border', ac.border, ac.soft)}>
      {rows.map(([k, v], i) => (
        <div key={i} className={cn('flex items-baseline justify-between gap-3 px-3 py-1.5 text-[13px]', i > 0 && 'border-t border-border/60')}>
          <span className="text-muted-foreground">{k}</span>
          <b className="font-mono-num text-right">{v}</b>
        </div>
      ))}
    </div>
  )
}
function Prose({ blocks, ac, chat }: { blocks: NewsBlock[]; ac: any; chat?: boolean }) {
  return (
    <div className="flex flex-col gap-2.5">
      {blocks.map((b, i) => b.kind === 'kv'
        ? <KV key={i} rows={b.rows} ac={ac} />
        : chat
          ? <div key={i} className={cn('max-w-[88%] self-start rounded-2xl rounded-tl-sm border px-3 py-1.5 text-[13px] leading-relaxed', ac.border, ac.soft)}>{b.text}</div>
          : <p key={i} className="text-[13px] leading-relaxed text-foreground/90">{b.text}</p>)}
    </div>
  )
}

/* ===== Cabeçalho por skin ===== */
function Header({ n, kind }: { n: any; kind: NewsKind }) {
  const meta = NEWS_KIND[kind]; const ac = newsAccent(kind); const Icon = meta.Icon
  if (kind === 'jornal' || kind === 'oficial') {
    return (
      <div className="mb-3 text-center">
        <div className={cn('flex items-center justify-center gap-2 border-y-2 py-1 text-[11px] font-black uppercase tracking-[0.2em]', ac.border, ac.text)}>
          <Icon className="h-3.5 w-3.5" />{meta.masthead}
        </div>
        <h2 className="mt-3 text-[22px] font-extrabold leading-tight">{n.txt}</h2>
        <div className="mt-1 text-[11px] uppercase tracking-wider text-muted-foreground">{n.who} · {n.date}</div>
      </div>
    )
  }
  if (kind === 'torcida') {
    return (
      <div className="mb-3">
        <div className="flex items-center gap-2">
          <div className={cn('flex h-9 w-9 items-center justify-center rounded-full', ac.bg, ac.text)}><Icon className="h-[18px] w-[18px]" /></div>
          <div className="leading-tight"><div className="text-[13px] font-bold">Torcida <span className={ac.text}>@fielzao</span></div><div className="text-[11px] text-muted-foreground">{n.date}</div></div>
        </div>
        <h2 className="mt-2.5 text-[17px] font-bold leading-snug">{n.txt}</h2>
      </div>
    )
  }
  if (kind === 'patrocinio' || kind === 'memo') {
    return (
      <div className="mb-3">
        <div className={cn('flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider', ac.text)}><Icon className="h-3.5 w-3.5" />{meta.masthead}</div>
        <div className="mt-1.5 rounded-lg border border-border bg-secondary/30 px-3 py-1.5 text-[11px] text-muted-foreground">
          <div><b className="text-foreground/70">De:</b> {n.who}</div>
          <div><b className="text-foreground/70">Assunto:</b> {n.txt}</div>
          <div><b className="text-foreground/70">Data:</b> {n.date}</div>
        </div>
      </div>
    )
  }
  // relatorio, financeiro, mercado, medico, vestiario, evento → eyebrow + headline
  return (
    <div className="mb-3">
      <div className={cn('flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider', ac.text)}><Icon className="h-3.5 w-3.5" />{meta.masthead}</div>
      <h2 className="mt-1.5 text-[19px] font-extrabold leading-tight">{n.txt}</h2>
      <div className="mt-0.5 text-[11px] text-muted-foreground">{n.who} · {n.date}</div>
    </div>
  )
}

/* ===== Corpo completo (usado no modal) ===== */
export function NewsArticle({ n }: { n: any }) {
  const kind = newsKind(n.who, n.type); const ac = newsAccent(kind)
  const blocks = parseDetail(n.detail || '')
  return (
    <div>
      <Header n={n} kind={kind} />
      {blocks.length
        ? <Prose blocks={blocks} ac={ac} chat={kind === 'vestiario'} />
        : <p className="text-[13px] leading-relaxed text-muted-foreground">Sem mais detalhes por enquanto.</p>}
    </div>
  )
}

/* ícone/rótulo para a linha da caixa de entrada */
export function NewsBadge({ n, className }: { n: any; className?: string }) {
  const kind = newsKind(n.who, n.type); const meta = NEWS_KIND[kind]; const ac = newsAccent(kind); const Icon = meta.Icon
  return <div className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-lg', ac.bg, className)}><Icon className={cn('h-[18px] w-[18px]', ac.text)} /></div>
}

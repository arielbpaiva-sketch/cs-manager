import { cn } from '@/lib/utils'
import { NEWS_KIND, newsKind, newsAccent, parseDetail, newsByline } from './news-kind'
import type { NewsBlock } from './news-kind'

/* caixa de dados estilo "stat box" da HLTV (linhas Label: valor) */
function StatBox({ rows, ac, title }: { rows: [string, string][]; ac: any; title?: string }) {
  return (
    <div className={cn('overflow-hidden rounded-lg border', ac.border)}>
      {title && <div className={cn('px-3 py-1.5 text-[10px] font-black uppercase tracking-widest', ac.bg, ac.text)}>{title}</div>}
      <div className={ac.soft}>
        {rows.map(([k, v], i) => (
          <div key={i} className={cn('flex items-baseline justify-between gap-3 px-3 py-2 text-[13px]', i > 0 && 'border-t border-border/50')}>
            <span className="text-muted-foreground">{k}</span>
            <b className="font-mono-num text-right">{v}</b>
          </div>
        ))}
      </div>
    </div>
  )
}

/* corpo: parágrafos + stat boxes, com o 1º parágrafo como "linha-fina" (standfirst) */
function Body({ blocks, ac, lead }: { blocks: NewsBlock[]; ac: any; lead?: boolean }) {
  return (
    <div className="flex flex-col gap-3">
      {blocks.map((b, i) => {
        if (b.kind === 'kv') return <StatBox key={i} rows={b.rows} ac={ac} title="Ficha" />
        if (lead && i === 0) return <p key={i} className="border-l-2 border-border pl-3 text-[15px] font-medium leading-relaxed text-foreground/90">{b.text}</p>
        return <p key={i} className="text-[13.5px] leading-relaxed text-foreground/80">{b.text}</p>
      })}
    </div>
  )
}

function Tags({ tags, ac }: { tags: string[]; ac: any }) {
  if (!tags.length) return null
  return (
    <div className="mt-4 flex flex-wrap gap-1.5 border-t border-border pt-3">
      {tags.map((t, i) => <span key={i} className={cn('rounded px-2 py-0.5 text-[10px] font-semibold', ac.soft, ac.text)}>#{t}</span>)}
    </div>
  )
}

/* deriva tags simples da notícia (categoria + palavras-chave capitalizadas do headline) */
function deriveTags(n: any, label: string): string[] {
  const caps = (n.txt.match(/\b[A-ZÀ-Ú][\wÀ-ú.]{2,}(?:\s[A-ZÀ-Ú][\wÀ-ú.]{2,})?/g) || []) as string[]
  const uniq = [...new Set([label, ...caps.map(s => s.replace(/\s+/g, '')).slice(0, 3)])]
  return uniq.filter(Boolean).slice(0, 4)
}

export function NewsArticle({ n }: { n: any }) {
  const kind = newsKind(n.who, n.type)
  const meta = NEWS_KIND[kind]; const ac = newsAccent(kind); const Icon = meta.Icon
  const blocks = parseDetail(n.detail || '')
  const by = newsByline(n.id, kind)

  /* ---- Torcida: post de rede social ---- */
  if (kind === 'torcida') {
    return (
      <div>
        <div className="flex items-center gap-2.5">
          <div className={cn('flex h-10 w-10 items-center justify-center rounded-full', ac.bg, ac.text)}><Icon className="h-5 w-5" /></div>
          <div className="leading-tight">
            <div className="text-[14px] font-bold">Torcedor Fiel <span className={ac.text}>@fielzao</span></div>
            <div className="text-[11px] text-muted-foreground">{n.date}</div>
          </div>
        </div>
        <p className="mt-3 text-[16px] font-semibold leading-snug">{n.txt}</p>
        {blocks.length > 0 && <div className="mt-3"><Body blocks={blocks} ac={ac} /></div>}
        <div className="mt-4 flex gap-4 border-t border-border pt-2 text-[11px] text-muted-foreground">
          <span>💬 {12 + (n.id % 80)}</span><span>🔁 {4 + (n.id % 40)}</span><span>❤️ {80 + (n.id % 900)}</span>
        </div>
      </div>
    )
  }

  /* ---- Vestiário: thread de mensagens ---- */
  if (kind === 'vestiario') {
    return (
      <div>
        <div className={cn('flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider', ac.text)}><Icon className="h-3.5 w-3.5" />{meta.masthead}</div>
        <h2 className="mt-1.5 text-[18px] font-extrabold leading-tight">{n.txt}</h2>
        <div className="mt-3 flex flex-col gap-2">
          {(blocks.length ? blocks : [{ kind: 'p', text: n.txt } as NewsBlock]).map((b: any, i: number) => (
            b.kind === 'kv' ? <StatBox key={i} rows={b.rows} ac={ac} />
              : <div key={i} className={cn('max-w-[88%] self-start rounded-2xl rounded-tl-sm border px-3 py-1.5 text-[13px] leading-relaxed', ac.border, ac.soft)}>{b.text}</div>
          ))}
        </div>
      </div>
    )
  }

  /* ---- Matéria editorial (notícia / resultado / transferência / financeiro / etc.) ---- */
  return (
    <article>
      {/* tarja de categoria */}
      <div className={cn('inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-[10px] font-black uppercase tracking-[0.18em]', ac.bg, ac.text)}>
        <Icon className="h-3 w-3" />{meta.label}
      </div>
      {/* manchete */}
      <h1 className="mt-2.5 text-[23px] font-extrabold leading-[1.14] tracking-tight">{n.txt}</h1>
      {/* assinatura */}
      <div className="mt-3 flex items-center gap-2 border-y border-border py-2 text-[11px]">
        <div className={cn('flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-black', ac.bg, ac.text)}>{by.reporter.split(' ').map(s => s[0]).join('')}</div>
        <span className="text-muted-foreground"><b className="text-foreground/80">{by.reporter}</b> · {by.outlet}</span>
        <span className="ml-auto text-muted-foreground">{n.date}</span>
      </div>
      {/* corpo */}
      <div className="mt-3.5">
        {blocks.length
          ? <Body blocks={blocks} ac={ac} lead />
          : <p className="text-[13.5px] leading-relaxed text-muted-foreground">Cobertura em atualização — sem mais detalhes por enquanto.</p>}
      </div>
      <Tags tags={deriveTags(n, meta.label)} ac={ac} />
    </article>
  )
}

/* ícone/rótulo para a linha da caixa de entrada */
export function NewsBadge({ n, className }: { n: any; className?: string }) {
  const kind = newsKind(n.who, n.type); const meta = NEWS_KIND[kind]; const ac = newsAccent(kind); const Icon = meta.Icon
  return <div className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-lg', ac.bg, className)}><Icon className={cn('h-[18px] w-[18px]', ac.text)} /></div>
}

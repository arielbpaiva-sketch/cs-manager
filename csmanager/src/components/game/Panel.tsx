import { cn } from '@/lib/utils'

/** Superfície padrão: cor de fundo, sem borda. `title` cria o cabeçalho; `flush` tira o respiro (tabelas e listas).
 *  Nunca coloque um Panel dentro de outro: dentro dele, separe com linha ou espaço. */
export function Panel({ children, className, title, right, flush, as: As = 'section' }: {
  children: React.ReactNode; className?: string; title?: React.ReactNode; right?: React.ReactNode; flush?: boolean; as?: 'section' | 'div' | 'aside'
}) {
  return (
    <As className={cn('min-w-0 rounded-lg bg-card', !flush && 'p-4', className)}>
      {title && (
        <div className={cn('flex min-h-[28px] flex-wrap items-center justify-between gap-x-3 gap-y-1', flush ? 'px-4 pb-2 pt-4' : 'mb-3')}>
          <h2 className="text-base font-bold">{title}</h2>
          {right && <div className="text-sm text-muted-foreground">{right}</div>}
        </div>
      )}
      {children}
    </As>
  )
}

export function Notice({ children, tone = 'default', className }: { children: React.ReactNode; tone?: 'default' | 'warn' | 'ok' | 'bad'; className?: string }) {
  const tones = { default: 'bg-raised', warn: 'bg-gold/15', ok: 'bg-grn/15', bad: 'bg-red2/15' }
  return <div className={cn('rounded-lg px-3 py-2.5 text-sm', tones[tone], className)}>{children}</div>
}

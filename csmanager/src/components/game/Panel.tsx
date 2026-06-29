import { cn } from '@/lib/utils'

export function Panel({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('mb-4 rounded-xl border border-border bg-card/70 p-4 shadow-sm backdrop-blur-sm animate-in-fade', className)}>
      {children}
    </div>
  )
}

export function Notice({ children, tone = 'default' }: { children: React.ReactNode; tone?: 'default' | 'warn' | 'ok' | 'bad' }) {
  const tones: Record<string, string> = {
    default: 'border-primary/30 bg-primary/10',
    warn: 'border-primary/40 bg-primary/10',
    ok: 'border-[hsl(var(--grn))]/30 bg-[hsl(var(--grn))]/10',
    bad: 'border-[hsl(var(--red))]/40 bg-[hsl(var(--red))]/10',
  }
  return <div className={cn('rounded-lg border px-3 py-2.5 text-[13px]', tones[tone])}>{children}</div>
}

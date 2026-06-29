import { useState } from 'react'
import { cn } from '@/lib/utils'
import { scaleColor } from '@/engine'
import { getTheme, toggleTheme } from '@/theme'

export function ThemeToggle({ className }: { className?: string }) {
  const [theme, setTheme] = useState(getTheme())
  return (
    <button
      onClick={() => setTheme(toggleTheme())}
      title={theme === 'dark' ? 'Mudar para modo claro' : 'Mudar para modo escuro'}
      aria-label="Alternar tema"
      className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card/60 text-base transition-colors hover:border-primary/50 hover:text-primary', className)}
    >
      {theme === 'dark' ? '☀️' : '🌙'}
    </button>
  )
}

export function OvBadge({ value, size = 'md' }: { value: number | string; size?: 'sm' | 'md' | 'lg' }) {
  const n = typeof value === 'number' ? value : parseInt(String(value)) || 0
  const c = scaleColor(n)
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded-md font-bold font-mono-num text-[#0c1116] leading-none',
        size === 'sm' && 'min-w-[26px] px-1.5 py-0.5 text-xs',
        size === 'md' && 'min-w-[34px] px-2 py-1 text-sm',
        size === 'lg' && 'min-w-[48px] px-2.5 py-1.5 text-lg',
      )}
      style={{ background: c }}
    >
      {value}
    </span>
  )
}

const ROLE_STYLE: Record<string, string> = {
  AWP: 'bg-[#2a1a3a] border-[#5a3a7a] text-pur',
  IGL: 'bg-[#3a2a10] border-[#7a5a1d] text-[hsl(var(--primary))]',
}
export function RoleTag({ role }: { role: string }) {
  const cls = ROLE_STYLE[role] ?? 'bg-[#10243a] border-[#1d4b7a] text-blu'
  return <span className={cn('inline-block rounded border px-1.5 py-px text-[11px] font-semibold', cls)}>{role}</span>
}

export function Tag({ children, title }: { children: React.ReactNode; title?: string }) {
  return (
    <span title={title} className="inline-block rounded border border-border bg-secondary/60 px-1.5 py-px text-[11px] font-semibold text-muted-foreground">
      {children}
    </span>
  )
}

export function StatBar({ value, max = 100 }: { value: number; max?: number }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100))
  return (
    <div className="h-[7px] w-full overflow-hidden rounded-full bg-foreground/10">
      <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: scaleColor(pct) }} />
    </div>
  )
}

export function Flag({ code }: { code: string }) {
  // re-export emoji flag from engine map via a tiny local fallback
  return <span className="text-[13px]">{flagEmoji(code)}</span>
}

const FLAGS: Record<string, string> = { fr: '🇫🇷', ru: '🇷🇺', ua: '🇺🇦', ba: '🇧🇦', il: '🇮🇱', lv: '🇱🇻', sk: '🇸🇰', dk: '🇩🇰', se: '🇸🇪', br: '🇧🇷', us: '🇺🇸', ca: '🇨🇦', mn: '🇲🇳', fi: '🇫🇮', ee: '🇪🇪', no: '🇳🇴', pl: '🇵🇱', de: '🇩🇪', cz: '🇨🇿', gt: '🇬🇹', ro: '🇷🇴', lt: '🇱🇹', tr: '🇹🇷', kz: '🇰🇿', au: '🇦🇺', uk: '🇬🇧', sr: '🇷🇸', es: '🇪🇸', pt: '🇵🇹', ar: '🇦🇷', za: '🇿🇦', bg: '🇧🇬', cn: '🇨🇳' }
export function flagEmoji(c: string) { return FLAGS[c] || '🏳️' }

export function SectionTitle({ icon, children, right }: { icon?: string; children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="mb-3 flex items-center gap-2">
      {icon && <span className="text-base">{icon}</span>}
      <h2 className="text-[15px] font-bold tracking-tight">{children}</h2>
      {right && <div className="ml-auto">{right}</div>}
    </div>
  )
}

export function Crest({ country, name, size = 40 }: { country: string; name: string; size?: number }) {
  const initials = name.replace(/[^a-zA-Z0-9 ]/g, '').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
  return (
    <div
      className="crest-ring relative flex shrink-0 items-center justify-center rounded-full"
      style={{ width: size, height: size, background: 'radial-gradient(circle at 30% 25%, hsl(214 22% 22%), hsl(214 30% 12%))' }}
    >
      <span className="font-extrabold tracking-tight text-foreground/90" style={{ fontSize: size * 0.34 }}>{initials}</span>
      <span className="absolute -bottom-0.5 -right-0.5 rounded-full bg-card px-0.5 text-[10px] leading-none">{flagEmoji(country)}</span>
    </div>
  )
}

export function StarRating({ value, className }: { value: number; className?: string }) {
  // value 0..5 (supports halves via width overlay)
  const pct = Math.max(0, Math.min(100, (value / 5) * 100))
  return (
    <span className={cn('relative inline-block whitespace-nowrap leading-none', className)}>
      <span className="text-border">★★★★★</span>
      <span className="absolute left-0 top-0 overflow-hidden text-primary" style={{ width: `${pct}%` }}>★★★★★</span>
    </span>
  )
}

export function RatingPill({ value }: { value: number }) {
  // 0-100 → green/yellow/red pill like FM avg rating
  const c = value >= 75 ? 'bg-[hsl(var(--grn))]/20 text-grn' : value >= 50 ? 'bg-primary/20 text-primary' : 'bg-[hsl(var(--red))]/20 text-red2'
  return <span className={cn('inline-flex min-w-[34px] items-center justify-center rounded px-1.5 py-0.5 font-mono-num text-xs font-bold', c)}>{value}</span>
}

export function Trend({ dir }: { dir: 'up' | 'down' | 'flat' }) {
  if (dir === 'up') return <span className="text-grn">▲</span>
  if (dir === 'down') return <span className="text-red2">▼</span>
  return <span className="text-muted-foreground">–</span>
}

export function PageHeader({ icon, title, subtitle, right }: { icon: string; title: string; subtitle?: string; right?: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-end gap-3 animate-in-fade">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-card/70 text-xl shadow-sm">{icon}</div>
      <div className="min-w-0 flex-1">
        <h1 className="text-xl font-extrabold tracking-tight">{title}</h1>
        {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
      </div>
      {right}
    </div>
  )
}

export function Ring({ value, label, size = 64 }: { value: number; label?: string; size?: number }) {
  const r = (size - 8) / 2
  const c = 2 * Math.PI * r
  const pct = Math.max(0, Math.min(100, value))
  const col = scaleColor(pct)
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="hsl(var(--border))" strokeWidth={5} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={col} strokeWidth={5} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c - (c * pct) / 100} />
      </svg>
      <div className="absolute flex flex-col items-center leading-none">
        <span className="font-mono-num text-base font-extrabold" style={{ color: col }}>{value}</span>
        {label && <span className="text-[9px] uppercase text-muted-foreground">{label}</span>}
      </div>
    </div>
  )
}

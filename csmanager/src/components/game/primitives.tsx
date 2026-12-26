import { useId, useState } from 'react'
import { ArrowDown, ArrowUp, Minus, Moon, Star, Sun } from 'lucide-react'
import { cn } from '@/lib/utils'
import { getTheme, toggleTheme, rateBg, rateText } from '@/theme'
import teamLogos from '@/team-logos.json'

const LOGOS = teamLogos as Record<string, string | null>
/** Caminho do logo da organização (Liquipedia, self-hosted) ou null. */
export function teamLogo(name: string): string | null { return LOGOS[name] || null }

/* Logos claros demais para a placa clara */
const ON_DARK = new Set(['Vitality'])

/** Logo da organização sobre uma placa, legível nos dois temas. Sem logo, entram as iniciais. */
export function TeamPlate({ name, size = 40, className }: { name: string; size?: number; className?: string }) {
  const logo = teamLogo(name)
  const [broken, setBroken] = useState(false)
  const initials = name.replace(/[^a-zA-Z0-9 ]/g, '').split(' ').filter(Boolean).map(w => w[0]).join('').slice(0, 3).toUpperCase()
  const dark = ON_DARK.has(name)
  return (
    <span
      className={cn('inline-flex shrink-0 items-center justify-center align-middle', size >= 32 ? 'rounded-lg' : 'rounded-sm', dark ? 'bg-plate-dark text-plate' : 'bg-plate text-ink', className)}
      style={{ width: size, height: size }}
    >
      {logo && !broken
        ? <img src={logo} alt={name} onError={() => setBroken(true)} className="object-contain" style={{ width: size * 0.84, height: size * 0.84 }} />
        : <span className="wide font-black leading-none" aria-label={name} style={{ fontSize: size * (initials.length > 2 ? 0.3 : 0.4) }}>{initials}</span>}
    </span>
  )
}

/** "?" que explica um conceito ao passar o mouse, focar ou tocar. */
export function HelpTip({ text, className, align = 'right' }: { text: React.ReactNode; className?: string; align?: 'left' | 'right' }) {
  const id = useId()
  return (
    <span className={cn('group relative inline-flex align-middle', className)}>
      <button type="button" aria-label="Ajuda" aria-describedby={id} className="flex h-6 w-6 cursor-help items-center justify-center rounded-full border text-xs font-bold text-muted-foreground transition-colors hover:border-foreground hover:text-foreground">?</button>
      <span id={id} role="tooltip" className={cn('pointer-events-none invisible absolute top-8 z-[400] w-72 rounded-lg border bg-card px-3 py-2 text-left text-sm font-normal text-foreground opacity-0 shadow-lift transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100', align === 'right' ? 'right-0' : 'left-0')}>
        {text}
      </span>
    </span>
  )
}

export function ThemeToggle({ className }: { className?: string }) {
  const [theme, setTheme] = useState(getTheme())
  const label = theme === 'dark' ? 'Mudar para modo claro' : 'Mudar para modo escuro'
  return (
    <button type="button" onClick={() => setTheme(toggleTheme())} title={label} aria-label={label}
      className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors hover:bg-foreground/10', className)}>
      {theme === 'dark' ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
    </button>
  )
}

/** Nota geral (OV) em bloco colorido pela escala de atributo. */
export function OvBadge({ value, size = 'md' }: { value: number | string; size?: 'sm' | 'md' | 'lg' }) {
  const n = typeof value === 'number' ? value : parseInt(String(value)) || 0
  return (
    <span className={cn('num wide inline-flex items-center justify-center rounded-sm font-extrabold leading-none text-status-ink', rateBg(n),
      size === 'sm' && 'h-5 min-w-[28px] px-1 text-xs', size === 'md' && 'h-7 min-w-[38px] px-1.5 text-base', size === 'lg' && 'h-12 min-w-[64px] px-2 text-2xl')}>
      {value}
    </span>
  )
}

export function RoleTag({ role }: { role: string }) {
  return <span className={cn('inline-block whitespace-nowrap text-sm font-semibold', role === 'AWP' ? 'text-pur' : role === 'IGL' ? 'text-gold' : 'text-muted-foreground')}>{role}</span>
}

export function Tag({ children, title, tone }: { children: React.ReactNode; title?: string; tone?: 'team' | 'grn' | 'red' | 'gold' }) {
  return (
    <span title={title} className={cn('inline-flex items-center gap-1 whitespace-nowrap rounded-sm px-1.5 py-0.5 text-xs font-semibold',
      !tone && 'bg-raised text-muted-foreground', tone === 'team' && 'on-team', tone === 'grn' && 'bg-grn/15 text-grn', tone === 'red' && 'bg-red2/15 text-red2', tone === 'gold' && 'bg-gold/15 text-gold')}>
      {children}
    </span>
  )
}

/** Barra única do jogo. Sem `tone`, a cor segue a escala de atributo. */
export function StatBar({ value, max = 100, tone, className }: { value: number; max?: number; tone?: 'team' | 'grn' | 'red' | 'gold' | 'muted'; className?: string }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100))
  const bg = { team: 'bg-team', grn: 'bg-grn', red: 'bg-red2', gold: 'bg-gold', muted: 'bg-muted-foreground' }
  return (
    <span className={cn('block h-1.5 w-full overflow-hidden rounded-sm bg-foreground/10', className)}>
      <span className={cn('block h-full transition-[width] duration-slow', tone ? bg[tone] : rateBg(pct))} style={{ width: `${pct}%` }} />
    </span>
  )
}

const FLAGS: Record<string, string> = { fr: '🇫🇷', ru: '🇷🇺', ua: '🇺🇦', ba: '🇧🇦', il: '🇮🇱', lv: '🇱🇻', sk: '🇸🇰', dk: '🇩🇰', se: '🇸🇪', br: '🇧🇷', us: '🇺🇸', ca: '🇨🇦', mn: '🇲🇳', fi: '🇫🇮', ee: '🇪🇪', no: '🇳🇴', pl: '🇵🇱', de: '🇩🇪', cz: '🇨🇿', gt: '🇬🇹', ro: '🇷🇴', lt: '🇱🇹', tr: '🇹🇷', kz: '🇰🇿', au: '🇦🇺', uk: '🇬🇧', sr: '🇷🇸', es: '🇪🇸', pt: '🇵🇹', ar: '🇦🇷', za: '🇿🇦', bg: '🇧🇬', cn: '🇨🇳' }
export function flagEmoji(c: string) { return FLAGS[c] || '' }

/** Número que importa, com o rótulo embaixo. */
export function Figure({ value, label, sub, tone, size = 'md', className }: { value: React.ReactNode; label: React.ReactNode; sub?: React.ReactNode; tone?: string; size?: 'sm' | 'md' | 'lg' | 'xl'; className?: string }) {
  const cls = { sm: 'text-xl', md: 'text-2xl', lg: 'text-4xl', xl: 'text-5xl' }[size]
  return (
    <div className={cn('min-w-0', className)}>
      <div className={cn('num wide whitespace-nowrap font-extrabold', cls, tone)}>{value}</div>
      <div className="mt-0.5 text-sm text-muted-foreground">{label}</div>
      {sub && <div className="text-xs text-muted-foreground">{sub}</div>}
    </div>
  )
}

/** Texto que pula quando o valor muda (placar, caixa, posição). */
export function Tick({ value, children, className }: { value: string | number; children?: React.ReactNode; className?: string }) {
  return <span key={value} className={cn('tick num inline-block', className)}>{children ?? value}</span>
}

export function StarRating({ value, className, size = 14 }: { value: number; className?: string; size?: number }) {
  const pct = Math.max(0, Math.min(100, (value / 5) * 100))
  const row = (cls: string) => <span className={cn('flex', cls)}>{[0, 1, 2, 3, 4].map(i => <Star key={i} style={{ width: size, height: size }} className="shrink-0 fill-current" strokeWidth={0} />)}</span>
  return (
    <span className={cn('relative inline-block align-middle', className)} role="img" aria-label={`${value.toFixed(1).replace('.0', '')} de 5`}>
      {row('text-foreground/20')}
      <span className="absolute left-0 top-0 overflow-hidden" style={{ width: `${pct}%` }}>{row('text-gold')}</span>
    </span>
  )
}

export function Trend({ dir, className }: { dir: 'up' | 'down' | 'flat'; className?: string }) {
  const cls = cn('inline-block h-3.5 w-3.5 align-[-2px]', className)
  if (dir === 'up') return <ArrowUp aria-label="subiu" strokeWidth={3} className={cn('text-grn', cls)} />
  if (dir === 'down') return <ArrowDown aria-label="caiu" strokeWidth={3} className={cn('text-red2', cls)} />
  return <Minus aria-label="igual" strokeWidth={3} className={cn('text-muted-foreground', cls)} />
}

/** Variação com seta e número. */
export function Delta({ value, digits = 0, suffix = '' }: { value: number; digits?: number; suffix?: string }) {
  if (!value) return <span className="num text-muted-foreground">0{suffix}</span>
  return <span className={cn('num font-semibold', value > 0 ? 'text-grn' : 'text-red2')}><Trend dir={value > 0 ? 'up' : 'down'} />{Math.abs(value).toFixed(digits)}{suffix}</span>
}

/** Título da tela. */
export function PageHeader({ title, subtitle, right, help }: { title: string; subtitle?: React.ReactNode; right?: React.ReactNode; help?: React.ReactNode }) {
  return (
    <header className="mb-5 flex flex-wrap items-end gap-x-4 gap-y-2">
      <div className="min-w-0 flex-1">
        <h1 className="wide text-2xl font-extrabold">{title}</h1>
        {subtitle && <p className="mt-0.5 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {right}
      {help && <HelpTip text={help} className="mb-1" />}
    </header>
  )
}

/** Escolha única em faixa: velocidade, postura, filtro, aba. */
export function Seg<T extends string | number>({ options, value, onChange, label, className, grow }: { options: { id: T; label: React.ReactNode; title?: string; disabled?: boolean }[]; value: T; onChange: (v: T) => void; label: string; className?: string; grow?: boolean }) {
  return (
    <div role="group" aria-label={label} className={cn('flex max-w-full overflow-x-auto rounded-lg bg-raised p-0.5', className)}>
      {options.map(o => (
        <button key={String(o.id)} type="button" title={o.title} disabled={o.disabled} aria-pressed={value === o.id} onClick={() => onChange(o.id)}
          className={cn('whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-offset-[-2px] disabled:opacity-40', grow && 'flex-1',
            value === o.id ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground')}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

/** Cabeçalho de coluna que ordena, acessível por teclado. */
export function SortHead({ children, active, dir, onClick, className, title }: { children: React.ReactNode; active: boolean; dir: 'asc' | 'desc'; onClick: () => void; className?: string; title?: string }) {
  return (
    <button type="button" title={title} onClick={onClick} className={cn('inline-flex items-center gap-0.5 whitespace-nowrap font-semibold hover:text-foreground', active && 'text-foreground', className)}>
      {children}{active && (dir === 'asc' ? <ArrowUp aria-hidden className="h-3 w-3" strokeWidth={3} /> : <ArrowDown aria-hidden className="h-3 w-3" strokeWidth={3} />)}
    </button>
  )
}

/** Lista vazia: diz o que falta e, se der, o que fazer. */
export function Empty({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn('px-4 py-8 text-center text-sm text-muted-foreground', className)}>{children}</p>
}

export function Ring({ value, label, size = 64 }: { value: number; label?: string; size?: number }) {
  const r = (size - 8) / 2, c = 2 * Math.PI * r, pct = Math.max(0, Math.min(100, value))
  return (
    <span className={cn('relative inline-flex shrink-0 items-center justify-center', rateText(pct))} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeOpacity={0.2} strokeWidth={6} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeWidth={6} strokeDasharray={c} strokeDashoffset={c - (c * pct) / 100} className="transition-[stroke-dashoffset] duration-slow" />
      </svg>
      <span className="absolute flex flex-col items-center leading-none">
        <span className="num wide font-extrabold" style={{ fontSize: size * 0.3 }}>{value}</span>
        {label && <span className="mt-0.5 text-xs text-muted-foreground">{label}</span>}
      </span>
    </span>
  )
}

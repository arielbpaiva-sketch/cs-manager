import { radarAxes } from '@/engine'

export function Radar({ player, size = 230 }: { player: any; size?: number }) {
  const axes = radarAxes(player) as [string, number][]
  const w = size * 1.5, cx = w / 2, cy = size / 2, R = size * 0.38, n = axes.length
  const pt = (i: number, r: number) => { const a = (-90 + i * 360 / n) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)] }
  const ring = (f: number) => axes.map((_, i) => pt(i, R * f).join(',')).join(' ')
  const val = (v: number) => R * Math.max(10, Math.min(100, v)) / 100
  return (
    <svg viewBox={`0 0 ${w} ${size}`} width={w} height={size} className="mx-auto block max-w-full" role="img" aria-label={axes.map(([l, v]) => `${l} ${Math.round(v)}`).join(', ')}>
      <polygon points={ring(1)} fill="hsl(var(--foreground) / .06)" />
      <polygon points={ring(0.5)} fill="none" stroke="hsl(var(--border))" />
      {axes.map((_, i) => { const [x, y] = pt(i, R); return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="hsl(var(--border))" /> })}
      <polygon points={axes.map(([, v], i) => pt(i, val(v)).join(',')).join(' ')} fill="hsl(var(--team) / .45)" stroke="hsl(var(--primary))" strokeWidth={2} strokeLinejoin="round" />
      {axes.map(([lbl, v], i) => {
        const [x, y] = pt(i, R + 16), c = Math.cos((-90 + i * 360 / n) * Math.PI / 180)
        const anchor = c > 0.3 ? 'start' : c < -0.3 ? 'end' : 'middle'
        return (
          <text key={i} x={x} y={y} textAnchor={anchor} dominantBaseline="middle" fontSize={12} fill="hsl(var(--muted-foreground))">
            {lbl} <tspan fontWeight={700} fill="hsl(var(--foreground))">{Math.round(v)}</tspan>
          </text>
        )
      })}
    </svg>
  )
}

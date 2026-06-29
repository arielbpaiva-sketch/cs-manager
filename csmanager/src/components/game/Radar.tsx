import { radarAxes } from '@/engine'

export function Radar({ player, size = 230 }: { player: any; size?: number }) {
  const axes = radarAxes(player) as [string, number][]
  const cx = size / 2, cy = size / 2, R = size * 0.34, n = axes.length
  const pt = (i: number, r: number) => {
    const a = (-90 + i * 360 / n) * Math.PI / 180
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)]
  }
  const rings = [0.25, 0.5, 0.75, 1]
  const poly = axes.map(([, v], i) => pt(i, R * Math.max(10, Math.min(100, v)) / 100).join(',')).join(' ')
  return (
    <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} className="mx-auto">
      {rings.map((f, ri) => (
        <polygon key={ri} points={axes.map((_, i) => pt(i, R * f).join(',')).join(' ')} fill="none" stroke="hsl(var(--border))" strokeWidth={1} />
      ))}
      {axes.map((_, i) => { const [x, y] = pt(i, R); return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="hsl(var(--border))" strokeWidth={1} /> })}
      <polygon points={poly} fill="hsl(var(--primary) / 0.22)" stroke="hsl(var(--primary))" strokeWidth={2} />
      {axes.map(([lbl], i) => { const [x, y] = pt(i, R + size * 0.075); return (
        <text key={i} x={x} y={y} fill="hsl(var(--muted-foreground))" fontSize={size * 0.042} textAnchor="middle" dominantBaseline="middle">{lbl}</text>
      ) })}
    </svg>
  )
}

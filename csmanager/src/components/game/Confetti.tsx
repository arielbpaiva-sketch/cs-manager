/** Papel picado do título. Cai uma vez e some; não aparece com prefers-reduced-motion. */
const BITS = Array.from({ length: 56 }, (_, i) => ({
  left: (i * 37.7) % 100, delay: (i % 14) * 0.11, dur: 2.4 + ((i * 7) % 10) / 6, w: 7 + (i % 4) * 3, spin: (i % 2 ? 1 : -1) * (360 + (i % 5) * 140),
  bg: ['bg-ink', 'bg-plate', 'bg-gold'][i % 3],
}))
export function Confetti() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden">
      {BITS.map((b, i) => (
        <span key={i} className={`confetti absolute -top-6 ${b.bg}`} style={{ left: `${b.left}%`, width: b.w, height: b.w * 1.8, animationDelay: `${b.delay}s`, animationDuration: `${b.dur}s`, '--spin': `${b.spin}deg` } as React.CSSProperties} />
      ))}
    </div>
  )
}

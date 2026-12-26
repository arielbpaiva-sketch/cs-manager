import { useState } from 'react'
import { cn } from '@/lib/utils'
import photos from '@/player-photos.json'
import { FOCUS, DEFAULT_FOCUS } from './photo-focus'

const MAP = photos as Record<string, string | null>

/** Caminho da foto do jogador (Liquipedia, self-hosted) ou null se não houver. */
export function playerPhoto(name: string): string | null {
  return MAP[name] || null
}

/** Foto do jogador enquadrada no rosto. Sem foto, entra a silhueta com as iniciais.
 *  `ratio` = largura / altura da caixa; `face` = quanto da altura o rosto ocupa.
 *  O tamanho vem de `size` (quadrado, em px) ou da classe (w-full, h-24...). */
export function PlayerPhoto({ player, ratio = 1, face = 0.6, size, dim = false, className }:
  { player: any; ratio?: number; face?: number; size?: number; dim?: boolean; className?: string }) {
  const url = playerPhoto(player.n)
  const [broken, setBroken] = useState(false)
  const box = { aspectRatio: String(ratio), ...(size ? { width: size, height: size / ratio } : null) }
  const cls = cn('relative block shrink-0 overflow-hidden bg-raised transition-[filter] duration-base', dim && 'brightness-50 grayscale', className)

  if (!url || broken) return (
    <span className={cls} style={box} role="img" aria-label={player.n}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full text-foreground/20" preserveAspectRatio="xMidYMax meet" fill="currentColor" aria-hidden>
        <path d="M50 20c-13 0-22 9-22 23 0 15 9 27 22 27s22-12 22-27c0-14-9-23-22-23ZM12 100c2-17 14-25 27-27 3 4 19 4 22 0 13 2 25 10 27 27Z" />
        <path d="M24 46C22 26 34 12 50 12s28 14 26 34" fill="none" stroke="currentColor" strokeWidth="5" />
        <rect x="19" y="40" width="10" height="20" rx="4" /><rect x="71" y="40" width="10" height="20" rx="4" />
      </svg>
    </span>
  )
  const [x, y, h, ar = 1.497] = FOCUS[player.n] || DEFAULT_FOCUS
  // tudo em % da caixa, pra servir a qualquer tamanho
  const H = Math.max((face * 100) / h, 1, ratio / ar) * 100
  const W = (H * ar) / ratio
  const L = Math.min(0, Math.max(100 - W, 50 - (x / 100) * W))
  const T = Math.min(0, Math.max(100 - H, 46 - (y / 100) * H))
  return (
    <span className={cls} style={box}>
      <img src={url} alt={player.n} loading="lazy" onError={() => setBroken(true)}
        className="absolute max-w-none" style={{ width: `${W}%`, height: `${H}%`, left: `${L}%`, top: `${T}%` }} />
    </span>
  )
}

/** Versão pequena, para linhas de tabela e listas. */
export function PlayerAvatar({ player, size = 40, className }: { player: any; size?: number; className?: string }) {
  return <PlayerPhoto player={player} size={size} face={0.66} className={cn('rounded', className)} />
}

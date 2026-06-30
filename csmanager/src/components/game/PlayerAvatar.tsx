import { useState } from 'react'
import { hash, flag as flagText } from '@/engine'
import { cn } from '@/lib/utils'
import photos from '@/player-photos.json'

const MAP = photos as Record<string, string | null>

/** Caminho da foto do jogador (Liquipedia, self-hosted) ou null se não houver. */
export function playerPhoto(name: string): string | null {
  return MAP[name] || null
}

/** Avatar do jogador: foto do Liquipedia quando existir, senão iniciais com
 *  cor determinística pelo nome. Bandeira opcional no canto. */
export function PlayerAvatar({ player, size = 40, rounded = 'lg', flag = false, className }:
  { player: any; size?: number; rounded?: 'lg' | 'full'; flag?: boolean; className?: string }) {
  const url = playerPhoto(player.n)
  const [broken, setBroken] = useState(false)
  const radius = rounded === 'full' ? '9999px' : Math.round(size * 0.22)
  const hue = Math.abs(hash(player.n)) % 360
  const initials = player.n.slice(0, 2).toUpperCase()

  return (
    <div
      className={cn('relative shrink-0 overflow-hidden border border-white/10', className)}
      style={{ width: size, height: size, borderRadius: radius }}
    >
      {url && !broken ? (
        <img
          src={url}
          alt={player.n}
          width={size}
          height={size}
          loading="lazy"
          onError={() => setBroken(true)}
          className="h-full w-full object-cover object-top"
        />
      ) : (
        <div
          className="flex h-full w-full items-center justify-center font-extrabold"
          style={{ background: `linear-gradient(150deg, hsl(${hue} 45% 26%), hsl(${hue} 40% 14%))`, color: `hsl(${hue} 70% 72%)`, fontSize: size * 0.36 }}
        >
          {initials}
        </div>
      )}
      {flag && (
        <span className="absolute -bottom-0.5 -right-0.5 rounded-full bg-card px-0.5 text-[10px] leading-none">{flagText(player.nat)}</span>
      )}
    </div>
  )
}

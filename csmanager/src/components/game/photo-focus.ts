import photos from '@/player-photos.json'
import { E } from '@/store'

/** Onde está o rosto na foto: [centro x %, centro y %, altura do rosto %, largura / altura da foto]. */
export type Focus = [number, number, number, number]
/** `src` = foto em alta; `mini` = recorte do rosto pra listas (vazio no arquivo único, que só leva o recorte). */
type Entry = { y: number; src: string; mini: string; f: Focus; mf: Focus }
const { nicks, fotos } = photos as unknown as { nicks: Record<string, string>; fotos: Record<string, Entry[]> }
const LOWER = Object.fromEntries(Object.entries(nicks).map(([k, v]) => [k.toLowerCase(), v]))

/** Foto do jogador mais próxima do ano pedido (padrão: o ano do jogo) ou null.
 *  `f` é a chave do jogador quando o apelido pertence a mais de uma pessoa. */
export function playerPhoto(player: { n: string; f?: string } | null | undefined, year?: number): Entry | null {
  if (!player?.n) return null
  const list = fotos[nicks[player.f || player.n] || LOWER[player.n.toLowerCase()]]
  if (!list?.length) return null
  const ano = year || E.getState()?.year || 2026
  return list.reduce((a, b) => (Math.abs(b.y - ano) < Math.abs(a.y - ano) ? b : a))
}

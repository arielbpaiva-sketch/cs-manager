export type Theme = 'light' | 'dark'

/* ---------- cor do time ----------
   O engine devolve só o matiz da marca. Aqui ele vira dois tokens:
   --team     área cheia, sempre clara o bastante pra receber texto escuro (--ink)
   --primary  a mesma cor ajustada pra ser lida como texto no tema atual */
type RGB = [number, number, number]
function rgb(h: number, s: number, l: number): RGB {
  const k = (n: number) => (n + h / 30) % 12, a = (s / 100) * Math.min(l / 100, 1 - l / 100)
  const f = (n: number) => l / 100 - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1))
  return [f(0), f(8), f(4)]
}
function luminance(c: RGB) {
  const [r, g, b] = c.map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const hueOf = (hsl: string) => parseFloat(hsl.split(' ')[0]) || 0

/** Área cheia: sobe a luz até a tinta escura ter contraste 6:1 ou mais. */
export function fieldColor(hsl: string): string {
  const h = hueOf(hsl)
  let l = 50
  while (l < 82 && luminance(rgb(h, 82, l)) < 0.31) l++
  return `${h} 82% ${l}%`
}
/** Texto: 4,5:1 ou mais contra o fundo, o card e o item do tema. */
function textColor(hsl: string, theme: Theme): string {
  const h = hueOf(hsl)
  if (theme === 'dark') { let l = 50; while (l < 88 && luminance(rgb(h, 82, l)) < 0.285) l++; return `${h} 82% ${l}%` }
  let l = 45; while (l > 12 && luminance(rgb(h, 86, l)) > 0.135) l--
  return `${h} 86% ${l}%`
}
/** Cor do adversário no confronto. Matizes a menos de 35 graus viram cinza: dois times nunca se confundem. */
export function rivalColor(us: string, them: string): string {
  const d = Math.abs(hueOf(us) - hueOf(them)) % 360
  return Math.min(d, 360 - d) < 35 ? '210 8% 80%' : fieldColor(them)
}

let team: string | null = null
export function applyTeamColor(hsl: string | null) {
  team = hsl
  const st = document.documentElement.style
  if (!hsl) { st.removeProperty('--team'); st.removeProperty('--primary'); return }
  st.setProperty('--team', fieldColor(hsl))
  st.setProperty('--primary', textColor(hsl, getTheme()))
}

export function getTheme(): Theme {
  try { return localStorage.getItem('csm_theme') === 'light' ? 'light' : 'dark' } catch { return 'dark' }
}

export function applyTheme(t: Theme) {
  document.documentElement.classList.toggle('dark', t === 'dark')
  try { localStorage.setItem('csm_theme', t) } catch { /* ignore */ }
  applyTeamColor(team)
}

export function toggleTheme(): Theme {
  const next: Theme = getTheme() === 'dark' ? 'light' : 'dark'
  applyTheme(next)
  return next
}

/* ---------- escala de atributo ----------
   Mesmos cortes de scaleColor() no engine (90, 75, 50), com cor de token. */
export const tier = (v: number): 1 | 2 | 3 | 4 => (v >= 90 ? 4 : v >= 75 ? 3 : v >= 50 ? 2 : 1)
export const rateText = (v: number) => ['', 'text-rate-1', 'text-rate-2', 'text-rate-3', 'text-rate-4'][tier(v)]
export const rateBg = (v: number) => ['', 'bg-rate-1', 'bg-rate-2', 'bg-rate-3', 'bg-rate-4'][tier(v)]

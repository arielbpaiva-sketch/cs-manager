export type Theme = 'light' | 'dark'

export function getTheme(): Theme {
  try { return localStorage.getItem('csm_theme') === 'light' ? 'light' : 'dark' } catch { return 'dark' }
}

export function applyTheme(t: Theme) {
  document.documentElement.classList.toggle('dark', t === 'dark')
  try { localStorage.setItem('csm_theme', t) } catch { /* ignore */ }
}

export function toggleTheme(): Theme {
  const next: Theme = getTheme() === 'dark' ? 'light' : 'dark'
  applyTheme(next)
  return next
}

/** Aplica a cor de marca da org ativa nas CSS vars de accent (#7).
 *  hsl no formato "h s% l%". Passe null p/ voltar ao laranja padrão. */
export function applyTeamColor(hsl: string | null) {
  const root = document.documentElement
  const props = ['--primary', '--ring', '--accent']
  if (!hsl) { props.forEach(p => root.style.removeProperty(p)); return }
  const hue = hsl.split(' ')[0]
  root.style.setProperty('--primary', hsl)
  root.style.setProperty('--ring', hsl)
  root.style.setProperty('--accent', `${hue} 95% 52%`)
}

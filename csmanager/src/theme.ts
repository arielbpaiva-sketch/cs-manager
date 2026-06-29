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

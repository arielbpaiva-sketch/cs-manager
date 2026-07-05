import { useMemo, useState } from 'react'

export type SortDir = 'asc' | 'desc'
export type Accessors<T> = Record<string, (r: T) => number | string>

/** Ordenação clicável de tabela: 1º clique asc, 2º desc, 3º limpa.
 *  Strings comparam localeCompare; números, subtração. */
export function useSort<T>(
  rows: T[],
  accessors: Accessors<T>,
  initial: { key: string; dir: SortDir } | null = null,
) {
  const [sort, setSort] = useState<{ key: string; dir: SortDir } | null>(initial)

  function toggle(key: string) {
    setSort(prev => {
      if (!prev || prev.key !== key) return { key, dir: 'asc' }
      if (prev.dir === 'asc') return { key, dir: 'desc' }
      return null
    })
  }

  const sorted = useMemo(() => {
    if (!sort || !accessors[sort.key]) return rows
    const acc = accessors[sort.key]
    const mul = sort.dir === 'asc' ? 1 : -1
    return [...rows].sort((a, b) => {
      const av = acc(a), bv = acc(b)
      if (typeof av === 'string' || typeof bv === 'string') return mul * String(av).localeCompare(String(bv))
      return mul * (av - bv)
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, sort])

  /** Indicador ▲/▼ para o header (vazio se não for a coluna ativa). */
  const arrow = (key: string) => (sort?.key === key ? (sort.dir === 'asc' ? ' ▲' : ' ▼') : '')

  return { sorted, sort, toggle, arrow }
}

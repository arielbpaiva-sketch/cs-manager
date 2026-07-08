import {
  Newspaper, LineChart, Landmark, ArrowRightLeft, Stethoscope, MessageSquare,
  Handshake, Users, Trophy, Building2, Sparkles,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

/* ===== Classificação da notícia por FONTE (who) → "kind" com skin próprio ===== */
export type NewsKind =
  | 'jornal' | 'relatorio' | 'financeiro' | 'mercado' | 'medico'
  | 'vestiario' | 'patrocinio' | 'torcida' | 'oficial' | 'memo' | 'evento'

type KindMeta = { label: string; masthead: string; Icon: LucideIcon; accent: string }
export const NEWS_KIND: Record<NewsKind, KindMeta> = {
  jornal: { label: 'Imprensa', masthead: 'CS DAILY', Icon: Newspaper, accent: 'blu' },
  relatorio: { label: 'Análise', masthead: 'RELATÓRIO DO ANALISTA', Icon: LineChart, accent: 'pur' },
  financeiro: { label: 'Financeiro', masthead: 'MEMORANDO FINANCEIRO', Icon: Landmark, accent: 'grn' },
  mercado: { label: 'Mercado', masthead: 'BOLETIM DE MERCADO', Icon: ArrowRightLeft, accent: 'gold' },
  medico: { label: 'Médico', masthead: 'BOLETIM MÉDICO', Icon: Stethoscope, accent: 'red' },
  vestiario: { label: 'Vestiário', masthead: 'BASTIDORES', Icon: MessageSquare, accent: 'red' },
  patrocinio: { label: 'Patrocínio', masthead: 'CARTA DO PATROCINADOR', Icon: Handshake, accent: 'gold' },
  torcida: { label: 'Torcida', masthead: '#torcida', Icon: Users, accent: 'primary' },
  oficial: { label: 'Circuito', masthead: 'COMUNICADO OFICIAL', Icon: Trophy, accent: 'blu' },
  memo: { label: 'Diretoria', masthead: 'MEMORANDO INTERNO', Icon: Building2, accent: 'pur' },
  evento: { label: 'Bastidores', masthead: 'NOS BASTIDORES', Icon: Sparkles, accent: 'pur' },
}
const WHO_MAP: Record<string, NewsKind> = {
  Imprensa: 'jornal', Cena: 'jornal', Aposentadoria: 'jornal',
  Desenvolvimento: 'relatorio', Treino: 'relatorio', 'Análise': 'relatorio', Performance: 'relatorio', Base: 'relatorio',
  Financeiro: 'financeiro', Comercial: 'financeiro', 'Mídia': 'financeiro',
  Mercado: 'mercado', Scouting: 'mercado', Elenco: 'mercado', Contratos: 'mercado',
  'Médico': 'medico', Fisio: 'medico', 'Saúde mental': 'medico',
  'Vestiário': 'vestiario', Bastidores: 'vestiario', Disciplina: 'vestiario',
  'Tática': 'relatorio', 'Preparação': 'relatorio', 'Comissão': 'memo',
  'Patrocínio': 'patrocinio',
  Torcida: 'torcida', Comunidade: 'torcida',
  Circuito: 'oficial', Ranking: 'oficial', Resultado: 'oficial', Liga: 'oficial',
  Diretoria: 'memo', Infraestrutura: 'memo', 'Operação': 'memo', 'Logística': 'memo', 'Jurídico': 'memo',
}
export function newsKind(who: string, type?: string): NewsKind {
  if (type === 'torcida') return 'torcida'
  return WHO_MAP[who] || (type === 'evento' ? 'evento' : 'jornal')
}

/* classes de acento estáticas (Tailwind precisa ver a string inteira) */
const ACCENT: Record<string, { text: string; bg: string; border: string; soft: string }> = {
  blu: { text: 'text-blu', bg: 'bg-[hsl(var(--blu))]/15', border: 'border-[hsl(var(--blu))]/40', soft: 'bg-[hsl(var(--blu))]/[0.06]' },
  pur: { text: 'text-pur', bg: 'bg-[hsl(var(--pur))]/15', border: 'border-[hsl(var(--pur))]/40', soft: 'bg-[hsl(var(--pur))]/[0.06]' },
  grn: { text: 'text-grn', bg: 'bg-grn/15', border: 'border-grn/40', soft: 'bg-grn/[0.06]' },
  red: { text: 'text-red2', bg: 'bg-red2/15', border: 'border-red2/40', soft: 'bg-red2/[0.06]' },
  gold: { text: 'text-gold', bg: 'bg-gold/15', border: 'border-gold/40', soft: 'bg-gold/[0.06]' },
  primary: { text: 'text-primary', bg: 'bg-primary/15', border: 'border-primary/40', soft: 'bg-primary/[0.06]' },
}
export function newsAccent(kind: NewsKind) { return ACCENT[NEWS_KIND[kind].accent] || ACCENT.blu }

/* ===== Assinatura editorial (repórter + veículo), estável por id da notícia ===== */
const REPORTERS = ['Lucas Aoki', 'Marina Prado', 'Rafael Bini', 'Camila Reis', 'Thiago Nunes', 'Bruno Sato', 'Letícia Rocha', 'Diego Farias', 'André Kist', 'Paula Menezes']
const OUTLET: Partial<Record<NewsKind, string>> = {
  jornal: 'Redação · CS Daily', oficial: 'Assessoria · Circuito Global', relatorio: 'Departamento de Análise',
  financeiro: 'Financeiro · CS Daily', mercado: 'Mesa de Transferências', medico: 'Depto. Médico',
  patrocinio: 'Comercial', memo: 'Diretoria', torcida: 'Arquibancada', vestiario: 'Bastidores', evento: 'Bastidores',
}
export function newsByline(id: number, kind: NewsKind) {
  return { reporter: REPORTERS[Math.abs(id) % REPORTERS.length], outlet: OUTLET[kind] || 'Redação · CS Daily' }
}

/* ===== Parser do corpo: separa "Label: valor" (linhas de dados) de parágrafos ===== */
export type NewsBlock = { kind: 'kv'; rows: [string, string][] } | { kind: 'p'; text: string }
export function parseDetail(detail: string): NewsBlock[] {
  const out: NewsBlock[] = []
  const lines = (detail || '').split('\n')
  let kv: [string, string][] = []
  const flush = () => { if (kv.length) { out.push({ kind: 'kv', rows: kv }); kv = [] } }
  for (const raw of lines) {
    const line = raw.trim()
    if (!line) { flush(); continue }
    const m = line.match(/^([^:]{2,42}):\s+(.+)$/)
    if (m && (/[$%]|^-?[\d.,]+/.test(m[2]) || m[2].length <= 32)) { kv.push([m[1], m[2]]) }
    else { flush(); out.push({ kind: 'p', text: line }) }
  }
  flush()
  return out
}

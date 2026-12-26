/** Tira os emojis que o engine coloca nos textos (o ícone vem da interface). Mantém as bandeiras. */
export const plain = (s: string) => (s || '').replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, '').replace(/\s{2,}/g, ' ').trim()
/** Nota de round sem o placar repetido no fim ("... 6-3"). */
export const roundNote = (s: string) => plain(s).replace(/\s*\d+-\d+$/, '')
export const signed = (v: number, digits = 0) => (v > 0 ? '+' : '') + v.toFixed(digits)

import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

const FOCUSABLE = 'button:not([disabled]),a[href],input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])'

/** Janela única do jogo: prende o foco, fecha com Esc e devolve o foco a quem abriu.
 *  Sem `onClose`, a decisão é obrigatória e só as opções da tela fecham. */
export function Modal({ children, onClose, label, width = 560, className }: { children: React.ReactNode; onClose?: () => void; label: string; width?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const close = useRef(onClose); close.current = onClose
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null
    ref.current?.focus({ preventScroll: true })
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = overflow; before?.focus?.({ preventScroll: true }) }
  }, [])
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape' && close.current) { e.stopPropagation(); close.current(); return }
    if (e.key !== 'Tab' || !ref.current) return
    const f = [...ref.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(x => x.offsetParent !== null)
    if (!f.length) { e.preventDefault(); return }
    const first = f[0], last = f[f.length - 1], a = document.activeElement
    if (e.shiftKey && (a === first || a === ref.current)) { e.preventDefault(); last.focus() }
    else if (!e.shiftKey && a === last) { e.preventDefault(); first.focus() }
  }
  // no body: dentro de uma tela animada, `fixed` se prenderia à tela em vez da janela
  return createPortal(
    <div className="fixed inset-0 z-[300] flex items-center justify-center bg-shade/75 p-4" onMouseDown={e => { if (e.target === e.currentTarget) close.current?.() }}>
      <div ref={ref} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} onKeyDown={onKey}
        className={cn('enter relative flex max-h-full w-full flex-col overflow-hidden rounded-xl bg-card shadow-lift outline-none', className)} style={{ maxWidth: width }}>
        {children}
      </div>
    </div>,
    document.body,
  )
}

export function CloseButton({ onClick, className }: { onClick: () => void; className?: string }) {
  return <button type="button" aria-label="Fechar" onClick={onClick} className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors hover:bg-foreground/10', className)}><X className="h-5 w-5" /></button>
}
export const ModalBody = ({ children, className }: { children: React.ReactNode; className?: string }) => <div className={cn('min-h-0 flex-1 overflow-y-auto px-5 py-4', className)}>{children}</div>
export const ModalFoot = ({ children, className }: { children: React.ReactNode; className?: string }) => <div className={cn('flex flex-wrap items-center gap-2 border-t px-5 py-3', className)}>{children}</div>

import { useSyncExternalStore } from 'react'
import * as E from './engine'

let version = 0
const listeners = new Set<() => void>()
function emit() { version++; listeners.forEach(l => l()) }

E.setNotify(emit)

let toastFn: (m: string) => void = () => {}
export function bindToast(fn: (m: string) => void) { toastFn = fn }
E.setToast((m: string) => toastFn(m))

function subscribe(cb: () => void) { listeners.add(cb); return () => { listeners.delete(cb) } }
function getSnapshot() { return version }

/** Re-renders whenever the engine mutates state. */
export function useGame() {
  useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  return { G: E.getState(), M: E.getMatch(), modal: E.getModal() }
}

export { E }

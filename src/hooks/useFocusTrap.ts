import { useEffect, useRef } from 'react'

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'

/**
 * Trap focus within a container while `active`, move focus to the first field
 * on open, and restore focus to the previously-focused element on close.
 */
export function useFocusTrap<T extends HTMLElement>(active: boolean) {
  const ref = useRef<T | null>(null)

  useEffect(() => {
    if (!active) return
    const container = ref.current
    if (!container) return

    const prevActive = document.activeElement as HTMLElement | null
    const list = () =>
      Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null || el === document.activeElement,
      )

    const focusTimer = window.setTimeout(() => {
      const els = list()
      ;(els[0] ?? container).focus({ preventScroll: true })
    }, 70)

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return
      const els = list()
      if (els.length === 0) return
      const first = els[0]
      const last = els[els.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }

    container.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(focusTimer)
      container.removeEventListener('keydown', onKey)
      // restore focus to whatever opened the dialog
      if (prevActive && typeof prevActive.focus === 'function') {
        prevActive.focus({ preventScroll: true })
      }
    }
  }, [active])

  return ref
}

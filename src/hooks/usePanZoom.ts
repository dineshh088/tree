import { useCallback, useEffect, useRef, useState } from 'react'

interface Options {
  minScale?: number
  maxScale?: number
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

/** Empty scroll slack around the content so the canvas is always pannable,
 *  even when the tree currently fits inside the viewport. */
export const PAN_SLACK = 480

/**
 * Pan/zoom for the tree.
 *
 * PAN is implemented with NATIVE SCROLL (we set scrollLeft/scrollTop), not a CSS
 * transform. Updating a transform every frame forces a GPU-composited layer to
 * re-composite, which on some drivers (notably NVIDIA on Linux) paints the whole
 * page black. Native scroll avoids that entirely and also clamps to the content
 * bounds for free. ZOOM uses `transform: scale()` on the stage — it changes only
 * when zooming, never during a pan.
 */
export function usePanZoom(opts: Options = {}) {
  const minScale = opts.minScale ?? 0.3
  const maxScale = opts.maxScale ?? 1.8

  const viewportRef = useRef<HTMLDivElement | null>(null)
  const [scale, setScale] = useState(1)
  const [isPanning, setIsPanning] = useState(false)
  const scaleRef = useRef(scale)
  scaleRef.current = scale

  const contentRef = useRef<{ w: number; h: number }>({ w: 0, h: 0 })
  const setContent = useCallback((w: number, h: number) => {
    contentRef.current = { w, h }
  }, [])

  const pointers = useRef<Map<number, { x: number; y: number }>>(new Map())
  const dragStart = useRef<{ x: number; y: number; sl: number; st: number } | null>(null)
  const pinchStart = useRef<{ dist: number; scale: number; cx: number; cy: number } | null>(null)
  const movedRef = useRef(false)
  const draggedRef = useRef(false)
  const ptrType = useRef<string>('mouse')

  const rect = () =>
    viewportRef.current?.getBoundingClientRect() ??
    ({ left: 0, top: 0, width: 0, height: 0 } as DOMRect)

  // Zoom keeping the (fx,fy) viewport-relative point fixed under the cursor.
  const zoomTo = useCallback(
    (next: number, fx: number, fy: number) => {
      const el = viewportRef.current
      if (!el) return
      const old = scaleRef.current
      const s = clamp(next, minScale, maxScale)
      if (s === old) return
      // content coordinate currently under the cursor (account for slack offset)
      const worldX = (el.scrollLeft + fx - PAN_SLACK) / old
      const worldY = (el.scrollTop + fy - PAN_SLACK) / old
      scaleRef.current = s
      setScale(s)
      // Apply scroll after the sizer has resized to the new scale.
      requestAnimationFrame(() => {
        const e2 = viewportRef.current
        if (!e2) return
        e2.scrollLeft = PAN_SLACK + worldX * s - fx
        e2.scrollTop = PAN_SLACK + worldY * s - fy
      })
    },
    [minScale, maxScale],
  )

  // Wheel zoom (native, non-passive so we can preventDefault).
  useEffect(() => {
    const el = viewportRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const r = el.getBoundingClientRect()
      const factor = Math.exp(-e.deltaY * 0.0022)
      zoomTo(scaleRef.current * factor, e.clientX - r.left, e.clientY - r.top)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [zoomTo])

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    movedRef.current = false
    draggedRef.current = false
    const target = e.target as HTMLElement
    if (target.closest('[data-no-pan]')) return
    const el = viewportRef.current
    if (!el) return
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })

    if (pointers.current.size === 1) {
      ptrType.current = e.pointerType || 'mouse'
      dragStart.current = { x: e.clientX, y: e.clientY, sl: el.scrollLeft, st: el.scrollTop }
      setIsPanning(true)
    } else if (pointers.current.size === 2) {
      const pts = [...pointers.current.values()]
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y)
      const r = rect()
      pinchStart.current = {
        dist,
        scale: scaleRef.current,
        cx: (pts[0].x + pts[1].x) / 2 - r.left,
        cy: (pts[0].y + pts[1].y) / 2 - r.top,
      }
      dragStart.current = null
    }
  }, [])

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!pointers.current.has(e.pointerId)) return
      pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
      const el = viewportRef.current
      if (!el) return

      if (pointers.current.size >= 2 && pinchStart.current) {
        const pts = [...pointers.current.values()]
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y)
        const ratio = dist / (pinchStart.current.dist || 1)
        const r = rect()
        const cx = (pts[0].x + pts[1].x) / 2 - r.left
        const cy = (pts[0].y + pts[1].y) / 2 - r.top
        zoomTo(pinchStart.current.scale * ratio, cx, cy)
        return
      }

      if (dragStart.current) {
        const dx = e.clientX - dragStart.current.x
        const dy = e.clientY - dragStart.current.y
        const th = ptrType.current === 'touch' ? 11 : 4
        if (!movedRef.current && (Math.abs(dx) > th || Math.abs(dy) > th)) {
          movedRef.current = true
          draggedRef.current = true
        }
        if (!movedRef.current) return
        // PAN = native scroll (no transform change → no GPU re-composite).
        el.scrollLeft = dragStart.current.sl - dx
        el.scrollTop = dragStart.current.st - dy
      }
    },
    [zoomTo],
  )

  const endPointer = useCallback((e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId)
    if (pointers.current.size < 2) pinchStart.current = null
    if (pointers.current.size === 0) {
      dragStart.current = null
      setIsPanning(false)
    } else if (pointers.current.size === 1) {
      const el = viewportRef.current
      const [p] = [...pointers.current.values()]
      dragStart.current = el ? { x: p.x, y: p.y, sl: el.scrollLeft, st: el.scrollTop } : null
    }
  }, [])

  const zoomBy = useCallback(
    (f: number) => {
      const r = rect()
      zoomTo(scaleRef.current * f, r.width / 2, r.height / 2)
    },
    [zoomTo],
  )
  const zoomIn = useCallback(() => zoomBy(1.25), [zoomBy])
  // Zoom out in bigger steps than zoom in, so it feels quick to pull back out.
  const zoomOut = useCallback(() => zoomBy(1 / 1.6), [zoomBy])

  /** Fit content into the viewport (returns false until the viewport is measured). */
  const fit = useCallback(
    (contentW: number, contentH: number, opts2?: { maxScale?: number; minScale?: number }) => {
      const el = viewportRef.current
      if (!el) return false
      const r = el.getBoundingClientRect()
      if (!r.width || !contentW || !contentH) return false
      const margin = 0.92
      // floor keeps nodes readable on small screens (content overflows & pans)
      const s = clamp(
        Math.min((r.width / contentW) * margin, (r.height / contentH) * margin),
        opts2?.minScale ?? minScale,
        opts2?.maxScale ?? 1,
      )
      scaleRef.current = s
      setScale(s)
      requestAnimationFrame(() => {
        const e2 = viewportRef.current
        if (!e2) return
        e2.scrollLeft = PAN_SLACK + (contentW * s - e2.clientWidth) / 2
        e2.scrollTop = PAN_SLACK + (contentH * s - e2.clientHeight) / 2
      })
      return true
    },
    [minScale],
  )

  /** Scroll so the (unscaled) content point cx,cy is centered. */
  const centerOn = useCallback((cx: number, cy: number, s2?: number) => {
    const el = viewportRef.current
    if (!el) return
    if (s2 != null && s2 !== scaleRef.current) {
      scaleRef.current = s2
      setScale(s2)
    }
    const s = scaleRef.current
    requestAnimationFrame(() => {
      const e2 = viewportRef.current
      if (!e2) return
      e2.scrollLeft = PAN_SLACK + cx * s - e2.clientWidth / 2
      e2.scrollTop = PAN_SLACK + cy * s - e2.clientHeight / 2
    })
  }, [])

  const consumedDrag = useCallback(() => draggedRef.current, [])

  return {
    viewportRef,
    scale,
    isPanning,
    setContent,
    onPointerDown,
    onPointerMove,
    onPointerUp: endPointer,
    onPointerCancel: endPointer,
    zoomIn,
    zoomOut,
    fit,
    centerOn,
    consumedDrag,
  }
}

import { useCallback, useEffect, useMemo, useRef } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Crosshair, Maximize, Minus, Plus, Shrink } from 'lucide-react'
import type { Position } from '@/types'
import { useStore } from '@/store'
import { LAYOUT, layoutTree, type LayoutEdge } from '@/lib/treeLayout'
import { usePanZoom, PAN_SLACK } from '@/hooks/usePanZoom'
import { useIsMobile } from '@/hooks/useMediaQuery'
import { cn } from '@/lib/cn'
import { UserNode } from './UserNode'
import { EmptySlotNode } from './EmptySlotNode'

interface Props {
  onAdd: (parentId: string, position: Position) => void
}

function edgePath(e: LayoutEdge): string {
  const mid = (e.y1 + e.y2) / 2
  return `M ${e.x1} ${e.y1} C ${e.x1} ${mid}, ${e.x2} ${mid}, ${e.x2} ${e.y2}`
}

export function TreeCanvas({ onAdd }: Props) {
  const users = useStore((s) => s.users)
  const rootId = useStore((s) => s.rootId)
  const collapsed = useStore((s) => s.collapsed)
  const selectedId = useStore((s) => s.selectedId)
  const searchQuery = useStore((s) => s.searchQuery)
  const lastAddedId = useStore((s) => s.lastAddedId)
  const lastCompletedId = useStore((s) => s.lastCompletedId)
  const selectUser = useStore((s) => s.selectUser)
  const toggleCollapse = useStore((s) => s.toggleCollapse)
  const expandAll = useStore((s) => s.expandAll)

  const pz = usePanZoom({ minScale: 0.18, maxScale: 1.8 })
  const { viewportRef, scale, fit, centerOn, consumedDrag, setContent } = pz

  // On phones, don't shrink a wide tree to an unreadable size — keep a readable
  // floor and let it overflow (pan handles the rest).
  const isMobile = useIsMobile()
  const mobileRef = useRef(isMobile)
  mobileRef.current = isMobile
  const fitOpts = () =>
    mobileRef.current ? { maxScale: 1, minScale: 0.5 } : { maxScale: 1 }

  const layout = useMemo(
    () => layoutTree(users, rootId, collapsed),
    [users, rootId, collapsed],
  )

  // Search matches
  const q = searchQuery.trim().toLowerCase()
  const matches = useMemo(() => {
    if (!q) return null
    const set = new Set<string>()
    for (const u of Object.values(users)) {
      if (
        u.name.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.phoneNumber.toLowerCase().includes(q) ||
        u.plan.toLowerCase().includes(q)
      ) {
        set.add(u.id)
      }
    }
    return set
  }, [q, users])

  const firstMatchId = useMemo(() => {
    if (!matches || matches.size === 0) return null
    const it = layout.items.find((i) => i.kind === 'user' && matches.has(i.id))
    return it ? it.id : null
  }, [matches, layout])

  const matchCount = matches ? matches.size : null

  // Keep the latest layout available to non-reactive callbacks (ResizeObserver).
  const layoutRef = useRef(layout)
  layoutRef.current = layout

  // Keep the hook aware of the content size so it can clamp pan/zoom in-bounds.
  useEffect(() => {
    setContent(layout.width, layout.height)
  }, [layout.width, layout.height, setContent])

  // Fit on first paint and whenever the root changes (reset / demo reload).
  // Retry across frames until the viewport is actually measured (width > 0).
  const fitRef = useRef(fit)
  fitRef.current = fit
  useEffect(() => {
    let id = 0
    const tick = () => {
      const ok = fitRef.current(layoutRef.current.width, layoutRef.current.height, fitOpts())
      if (!ok) id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rootId])

  // Re-fit when the viewport itself resizes (window resize / orientation).
  useEffect(() => {
    const el = viewportRef.current
    if (!el || typeof ResizeObserver === 'undefined') return
    let raf = 0
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() =>
        fitRef.current(layoutRef.current.width, layoutRef.current.height, fitOpts()),
      )
    })
    ro.observe(el)
    return () => {
      ro.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [viewportRef])

  // Follow newly added nodes.
  const centerRef = useRef(centerOn)
  centerRef.current = centerOn
  const prevAdded = useRef<string | null>(null)
  useEffect(() => {
    if (!lastAddedId || lastAddedId === prevAdded.current) return
    const it = layout.items.find((i) => i.kind === 'user' && i.id === lastAddedId)
    if (it) {
      prevAdded.current = lastAddedId // only mark consumed once we can actually center
      const id = requestAnimationFrame(() =>
        centerRef.current(it.x, it.y + LAYOUT.NODE_H / 2),
      )
      return () => cancelAnimationFrame(id)
    }
  }, [lastAddedId, layout])

  // Center on the first search match — only when that match actually changes,
  // so typing further (same first hit) doesn't fight the user's pan.
  useEffect(() => {
    if (!firstMatchId) return
    const it = layout.items.find((i) => i.kind === 'user' && i.id === firstMatchId)
    if (it) {
      const id = requestAnimationFrame(() =>
        centerRef.current(it.x, it.y + LAYOUT.NODE_H / 2),
      )
      return () => cancelAnimationFrame(id)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firstMatchId])

  const handleSelect = (id: string) => {
    if (consumedDrag()) return
    selectUser(id)
  }

  const reduced = useReducedMotion()

  const centerOnRoot = useCallback(() => {
    if (!rootId) return
    const it = layoutRef.current.items.find((i) => i.kind === 'user' && i.id === rootId)
    if (it) centerRef.current(it.x, it.y + LAYOUT.NODE_H / 2)
  }, [rootId])

  const onViewportKeyDown = (e: React.KeyboardEvent) => {
    if (e.target !== e.currentTarget) return
    if (e.key === '+' || e.key === '=') {
      e.preventDefault()
      pz.zoomIn()
    } else if (e.key === '-' || e.key === '_') {
      e.preventDefault()
      pz.zoomOut()
    } else if (e.key === '0') {
      e.preventDefault()
      fit(layoutRef.current.width, layoutRef.current.height, fitOpts())
    }
  }

  return (
    <div className="relative h-full w-full overflow-hidden rounded-[28px]">
      {/* viewport */}
      <div
        ref={viewportRef}
        tabIndex={0}
        role="application"
        aria-label="Team hierarchy map. Use plus and minus to zoom, 0 to fit."
        onKeyDown={onViewportKeyDown}
        onPointerDown={pz.onPointerDown}
        onPointerMove={pz.onPointerMove}
        onPointerUp={pz.onPointerUp}
        onPointerCancel={pz.onPointerCancel}
        onClick={() => {
          if (!consumedDrag()) selectUser(null)
        }}
        className={cn(
          'absolute inset-0 touch-none select-none overflow-auto no-scrollbar outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet/60',
          pz.isPanning ? 'grabbing' : 'grab',
        )}
      >
        {/* sizer reserves the scaled footprint + slack so native scroll always
            has range (the canvas stays pannable even when the tree fits) */}
        <div
          style={{
            position: 'relative',
            width: layout.width * scale + PAN_SLACK * 2,
            height: layout.height * scale + PAN_SLACK * 2,
          }}
        >
        {/* stage — scaled only on zoom (static during pan; pan = scroll) */}
        <div
          style={{
            position: 'absolute',
            top: PAN_SLACK,
            left: PAN_SLACK,
            width: layout.width,
            height: layout.height,
            transform: `scale(${scale})`,
            transformOrigin: '0 0',
          }}
        >
          {/* faint grid backdrop sized to the stage */}
          <div
            className="pointer-events-none absolute inset-0 bg-grid-faint opacity-[0.5]"
            style={{ backgroundSize: '46px 46px' }}
          />

          {/* connectors */}
          <svg
            className="pointer-events-none absolute left-0 top-0 overflow-visible"
            width={layout.width}
            height={layout.height}
          >
            <defs>
              <linearGradient id="edge-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8b5cf6" />
                <stop offset="100%" stopColor="#22d3ee" />
              </linearGradient>
            </defs>
            <AnimatePresence>
              {layout.edges.map((e) => {
                // Stable <motion.g> per edge id so flipping filled<->unfilled
                // reconciles in place (no key/element-type churn). The pulse is
                // keyed by geometry so SMIL re-reads the path after a relayout.
                const geoKey = `${Math.round(e.x1)}-${Math.round(e.y1)}-${Math.round(e.x2)}-${Math.round(e.y2)}`
                return (
                  <motion.g key={e.id} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                    {e.filled ? (
                      <>
                        {/* soft glow underlay (filter-free — no SVG blur filter
                            inside the composited layer, which can paint black) */}
                        <motion.path
                          d={edgePath(e)}
                          fill="none"
                          stroke="url(#edge-grad)"
                          strokeWidth={6}
                          strokeLinecap="round"
                          initial={{ pathLength: 0, opacity: 0 }}
                          animate={{ pathLength: 1, opacity: 0.16 }}
                          transition={{ duration: 0.55, ease: 'easeInOut' }}
                        />
                        <motion.path
                          id={e.id}
                          d={edgePath(e)}
                          fill="none"
                          stroke="url(#edge-grad)"
                          strokeWidth={2.4}
                          strokeLinecap="round"
                          initial={{ pathLength: 0, opacity: 0 }}
                          animate={{ pathLength: 1, opacity: 0.95 }}
                          transition={{ duration: 0.55, ease: 'easeInOut' }}
                        />
                        {!reduced && (
                          <circle key={geoKey} r={2.6} fill="#a5f3fc" opacity={0.9}>
                            <animateMotion dur="2.6s" repeatCount="indefinite" rotate="auto">
                              <mpath href={`#${e.id}`} />
                            </animateMotion>
                          </circle>
                        )}
                      </>
                    ) : (
                      <motion.path
                        d={edgePath(e)}
                        fill="none"
                        stroke="rgba(255,255,255,0.14)"
                        strokeWidth={1.5}
                        strokeDasharray="2 7"
                        strokeLinecap="round"
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: 1 }}
                        transition={{ duration: 0.45 }}
                      />
                    )}
                  </motion.g>
                )
              })}
            </AnimatePresence>
          </svg>

          {/* nodes */}
          <AnimatePresence>
            {layout.items.map((it) =>
              it.kind === 'user' ? (
                <UserNode
                  key={it.id}
                  user={it.user}
                  x={it.x}
                  y={it.y}
                  collapsed={it.collapsed}
                  hiddenCount={it.hiddenCount}
                  selected={selectedId === it.id}
                  isNew={lastAddedId === it.id}
                  justCompleted={lastCompletedId === it.id}
                  dim={!!matches && !matches.has(it.id)}
                  match={!!matches && matches.has(it.id)}
                  onSelect={handleSelect}
                  onToggleCollapse={toggleCollapse}
                />
              ) : (
                <EmptySlotNode
                  key={it.id}
                  parentId={it.parentId}
                  position={it.position}
                  x={it.x}
                  y={it.y}
                  dim={!!matches}
                  onAdd={onAdd}
                />
              ),
            )}
          </AnimatePresence>
        </div>
        </div>
      </div>

      {/* zoom controls */}
      <div className="absolute bottom-4 right-4 z-40 flex flex-col gap-1.5" data-no-pan>
        <ControlBtn label="Zoom in" onClick={pz.zoomIn}>
          <Plus className="h-4 w-4" />
        </ControlBtn>
        <div className="rounded-lg bg-ink-900/80 px-1 py-1 text-center text-[10px] font-semibold tabular-nums text-text-dim">
          {Math.round(scale * 100)}%
        </div>
        <ControlBtn label="Zoom out" onClick={pz.zoomOut}>
          <Minus className="h-4 w-4" />
        </ControlBtn>
        <ControlBtn label="Fit to screen" onClick={() => fit(layout.width, layout.height, fitOpts())}>
          <Maximize className="h-4 w-4" />
        </ControlBtn>
        <ControlBtn label="Center on root" onClick={centerOnRoot}>
          <Crosshair className="h-4 w-4" />
        </ControlBtn>
        <ControlBtn label="Expand all" onClick={expandAll}>
          <Shrink className="h-4 w-4" />
        </ControlBtn>
      </div>

      {/* hint — desktop */}
      <div className="pointer-events-none absolute bottom-4 left-4 z-30 hidden items-center gap-2 rounded-full bg-ink-900/80 px-3 py-1.5 text-[11px] text-text-faint sm:flex">
        Drag to pan · Scroll to zoom · Click a node for details
      </div>
      {/* hint — mobile */}
      <div className="pointer-events-none absolute bottom-4 left-4 z-30 flex items-center gap-2 rounded-full bg-ink-900/80 px-3 py-1.5 text-[11px] text-text-faint sm:hidden">
        Drag · pinch to zoom · tap a node
      </div>

      {/* screen-reader announcements for search results */}
      <div className="sr-only" role="status" aria-live="polite">
        {matchCount != null
          ? `${matchCount} ${matchCount === 1 ? 'member matches' : 'members match'} your search`
          : ''}
      </div>
    </div>
  )
}

function ControlBtn({
  children,
  label,
  onClick,
}: {
  children: React.ReactNode
  label: string
  onClick: () => void
}) {
  return (
    <motion.button
      type="button"
      data-no-pan
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.9 }}
      onClick={onClick}
      aria-label={label}
      title={label}
      className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-ink-800/90 text-text-dim transition-colors hover:text-white"
    >
      {children}
    </motion.button>
  )
}

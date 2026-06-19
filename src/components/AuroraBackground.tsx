/**
 * Ambient background — built entirely from radial gradients (NO `filter: blur`
 * and NO backdrop-filter). Big blur filters here were causing Chromium to paint
 * the whole page black while the tree was being panned, so they're gone.
 */
export function AuroraBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-ink-900">
      {/* deep base gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(120%_120%_at_50%_-10%,#141a37_0%,#0a0d1a_45%,#060810_100%)]" />

      {/* soft color washes — STATIC radial gradients (no blur filter, and no
          infinite transform animation — perpetually-animating large layers were
          adding GPU compositing pressure that could black the page on pan). */}
      <div
        className="absolute -left-[12%] top-[-18%] h-[62vw] w-[62vw] rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.22), transparent 68%)' }}
      />
      <div
        className="absolute right-[-16%] top-[6%] h-[56vw] w-[56vw] rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(34,211,238,0.16), transparent 68%)' }}
      />
      <div
        className="absolute bottom-[-22%] left-[16%] h-[52vw] w-[52vw] rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(52,211,153,0.12), transparent 68%)' }}
      />

      {/* faint grid */}
      <div
        className="absolute inset-0 bg-grid-faint opacity-[0.22]"
        style={{ backgroundSize: '60px 60px' }}
      />

      {/* top vignette */}
      <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/40 to-transparent" />
    </div>
  )
}

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { MoreVertical, Plus, RotateCcw, Search, Sparkles, Trash2, X } from 'lucide-react'
import { GlowButton } from './ui/GlowButton'
import { cn } from '@/lib/cn'

interface Props {
  memberCount: number
  searchQuery: string
  onSearch: (q: string) => void
  onQuickAdd: () => void
  canQuickAdd: boolean
  onReset: () => void
  onClear: () => void
}

export function Header({
  memberCount,
  searchQuery,
  onSearch,
  onQuickAdd,
  canQuickAdd,
  onReset,
  onClear,
}: Props) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [confirmClear, setConfirmClear] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menuOpen) {
      setConfirmClear(false)
      return
    }
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('mousedown', onDown)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('mousedown', onDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [menuOpen])

  return (
    <header className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      {/* Brand */}
      <div className="flex items-center gap-3.5">
        <motion.div
          initial={{ scale: 0, rotate: -30 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 18 }}
          className="relative grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-violet via-violet-deep to-cyan shadow-glow"
        >
          <BrandMark />
          <span className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/20" />
        </motion.div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-[28px]">
              My Team <span className="text-gradient">Hierarchy</span>
            </h1>
          </div>
          <p className="text-[12.5px] text-text-faint">
            {memberCount} {memberCount === 1 ? 'member' : 'members'} · binary growth network
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-2.5">
        {/* Search */}
        <div className="group relative min-w-0 flex-1 sm:flex-none">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-faint transition-colors group-focus-within:text-violet-soft" />
          <input
            value={searchQuery}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search members…"
            className={cn(
              'h-11 w-full rounded-2xl border border-white/10 bg-white/[0.04] pl-10 pr-9 text-[14px] text-white outline-none transition-all sm:w-60',
              'placeholder:text-text-faint focus:border-violet/50 focus:bg-violet/[0.05] focus:shadow-[0_0_0_4px_rgba(139,92,246,0.12)]',
            )}
          />
          <AnimatePresence>
            {searchQuery && (
              <motion.button
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6 }}
                onClick={() => onSearch('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-text-dim hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        {/* Quick add */}
        <GlowButton
          onClick={onQuickAdd}
          icon={canQuickAdd ? <Plus className="h-[18px] w-[18px]" /> : <Sparkles className="h-[18px] w-[18px]" />}
          disabled={!canQuickAdd && memberCount > 0}
        >
          {memberCount === 0 ? 'Plant tree' : 'Quick add'}
        </GlowButton>

        {/* Menu */}
        <div className="relative" ref={menuRef}>
          <motion.button
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.92 }}
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="More options"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            className="grid h-11 w-11 place-items-center rounded-2xl border border-white/10 bg-white/[0.04] text-text-dim transition-colors hover:bg-white/[0.08] hover:text-white"
          >
            <MoreVertical className="h-5 w-5" />
          </motion.button>
          <AnimatePresence>
            {menuOpen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.92, y: -8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.92, y: -8 }}
                transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                role="menu"
                aria-label="Tree options"
                className="absolute right-0 top-12 z-50 w-56 overflow-hidden rounded-2xl glass-strong p-1.5 shadow-card"
              >
                {confirmClear ? (
                  <div className="p-2">
                    <p className="px-1 pb-2.5 text-[12.5px] text-text-dim">
                      Delete <span className="font-semibold text-white">all members</span>? This
                      can't be undone.
                    </p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setConfirmClear(false)}
                        className="flex-1 rounded-xl bg-white/[0.06] py-2 text-[13px] font-medium text-text-dim transition-colors hover:bg-white/10 hover:text-white"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => {
                          onClear()
                          setMenuOpen(false)
                        }}
                        className="flex-1 rounded-xl bg-rose/90 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-rose"
                      >
                        Clear all
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <MenuItem
                      icon={<RotateCcw className="h-4 w-4" />}
                      label="Reset demo data"
                      onClick={() => {
                        onReset()
                        setMenuOpen(false)
                      }}
                    />
                    <MenuItem
                      icon={<Trash2 className="h-4 w-4" />}
                      label="Clear all members"
                      danger
                      onClick={() => setConfirmClear(true)}
                    />
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  )
}

function MenuItem({
  icon,
  label,
  onClick,
  danger,
}: {
  icon: React.ReactNode
  label: string
  onClick: () => void
  danger?: boolean
}) {
  return (
    <button
      onClick={onClick}
      role="menuitem"
      className={cn(
        'flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[13.5px] font-medium transition-colors',
        danger
          ? 'text-rose hover:bg-rose/10'
          : 'text-text-dim hover:bg-white/[0.06] hover:text-white',
      )}
    >
      {icon}
      {label}
    </button>
  )
}

function BrandMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="white" strokeWidth={2} strokeLinecap="round">
      <circle cx="12" cy="5" r="2.4" fill="white" stroke="none" />
      <circle cx="5.5" cy="18" r="2.4" fill="white" stroke="none" />
      <circle cx="18.5" cy="18" r="2.4" fill="white" stroke="none" />
      <path d="M12 7.4 L6.4 15.6 M12 7.4 L17.6 15.6" opacity="0.9" />
    </svg>
  )
}

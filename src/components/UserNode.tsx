import { memo, useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Calendar, Check, ChevronDown, Coins, Mail, Phone } from 'lucide-react'
import type { User } from '@/types'
import { LAYOUT } from '@/lib/treeLayout'
import { formatCoin, formatDate } from '@/lib/format'
import { fireCelebration, originFromElement } from '@/lib/confetti'
import { cn } from '@/lib/cn'
import { Avatar } from './ui/Avatar'
import { PlanBadge, SlotStatus } from './ui/Badges'

interface Props {
  user: User
  x: number
  y: number
  collapsed: boolean
  hiddenCount: number
  selected: boolean
  isNew: boolean
  justCompleted: boolean
  dim: boolean
  match: boolean
  onSelect: (id: string) => void
  onToggleCollapse: (id: string) => void
}

function UserNodeImpl({
  user,
  x,
  y,
  collapsed,
  hiddenCount,
  selected,
  isNew,
  justCompleted,
  dim,
  match,
  onSelect,
  onToggleCollapse,
}: Props) {
  const filled = (user.children.left ? 1 : 0) + (user.children.right ? 1 : 0)
  const full = filled === 2
  const hasChildren = filled > 0
  const reduced = useReducedMotion()

  const cardRef = useRef<HTMLDivElement>(null)
  const glowRef = useRef<HTMLSpanElement>(null)
  const firedRef = useRef(false)

  // One-time confetti when this node becomes a full pair.
  useEffect(() => {
    if (justCompleted && !firedRef.current && !reduced) {
      firedRef.current = true
      fireCelebration(originFromElement(cardRef.current))
    }
    if (!justCompleted) firedRef.current = false
  }, [justCompleted, reduced])

  // Pointer-tracking glow — written straight to CSS vars (no React re-render).
  const onMove = (e: React.MouseEvent) => {
    const el = glowRef.current
    const card = cardRef.current
    if (!el || !card) return
    const r = card.getBoundingClientRect()
    el.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`)
    el.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`)
  }

  const activate = () => onSelect(user.id)

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.35, y: -16 }}
      animate={{ opacity: dim ? 0.32 : 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.4 }}
      transition={{ type: 'spring', stiffness: 240, damping: 22, mass: 0.7 }}
      style={{
        position: 'absolute',
        left: x - LAYOUT.NODE_W / 2,
        top: y,
        width: LAYOUT.NODE_W,
        height: LAYOUT.NODE_H,
        zIndex: selected || match ? 30 : 10,
      }}
    >
      <motion.div
        ref={cardRef}
        role="button"
        tabIndex={0}
        aria-label={`${user.name}, ${filled} of 2 child slots filled. View details.`}
        onClick={(e) => {
          e.stopPropagation()
          activate()
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            activate()
          }
        }}
        onMouseMove={onMove}
        whileHover={{ scale: 1.035, y: -5 }}
        whileTap={{ scale: 0.985 }}
        transition={{ type: 'spring', stiffness: 420, damping: 26 }}
        className={cn(
          'group relative flex h-full w-full cursor-pointer flex-col rounded-3xl p-4 text-left outline-none',
          'node-surface overflow-hidden transition-[box-shadow,border-color] duration-300',
          'focus-visible:ring-2 focus-visible:ring-violet/70',
          full ? 'border-emerald/30' : 'border-white/10',
          selected && 'border-violet/60',
          match && 'border-cyan/70',
          dim && 'grayscale',
        )}
        style={{
          boxShadow: selected
            ? '0 0 0 1.5px rgba(139,92,246,0.6), 0 28px 70px -24px rgba(139,92,246,0.5)'
            : match
              ? '0 0 0 1.5px rgba(34,211,238,0.7), 0 28px 70px -24px rgba(34,211,238,0.45)'
              : full
                ? '0 0 0 1px rgba(52,211,153,0.28), 0 22px 60px -26px rgba(52,211,153,0.4)'
                : '0 22px 60px -28px rgba(0,0,0,0.85)',
        }}
      >
        {/* pointer-tracking glow */}
        <span
          ref={glowRef}
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-3xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background:
              'radial-gradient(220px circle at var(--mx,50%) var(--my,0%), rgba(139,92,246,0.22), transparent 45%)',
          }}
        />
        <span className="shimmer-overlay" />

        {/* one-time aura for the most recently added node */}
        {isNew && (
          <motion.span
            aria-hidden
            initial={{ opacity: 0.9, scale: 1 }}
            animate={{ opacity: 0, scale: 1.12 }}
            transition={{ duration: 1.6, ease: 'easeOut' }}
            className="pointer-events-none absolute inset-0 rounded-3xl"
            style={{ boxShadow: '0 0 0 2px rgba(110,231,183,0.8), 0 0 40px rgba(52,211,153,0.5)' }}
          />
        )}

        {/* completion flourish */}
        {justCompleted && !reduced && (
          <span aria-hidden className="pointer-events-none absolute inset-0">
            <motion.span
              className="absolute inset-0 rounded-3xl"
              initial={{ opacity: 0.7, scale: 0.96 }}
              animate={{ opacity: 0, scale: 1.18 }}
              transition={{ duration: 1.1, ease: 'easeOut' }}
              style={{ boxShadow: '0 0 0 2px rgba(110,231,183,0.9)' }}
            />
            {[...Array(7)].map((_, i) => (
              <motion.span
                key={i}
                className="absolute left-1/2 top-1/2 h-1.5 w-1.5 rounded-full bg-emerald-soft"
                initial={{ scale: 0, x: 0, y: 0, opacity: 1 }}
                animate={{
                  scale: [0, 1, 0],
                  x: Math.cos((i / 7) * Math.PI * 2) * 96,
                  y: Math.sin((i / 7) * Math.PI * 2) * 60,
                  opacity: [1, 1, 0],
                }}
                transition={{ duration: 1, delay: 0.05, ease: 'easeOut' }}
              />
            ))}
          </span>
        )}

        {/* completion check */}
        {full && (
          <motion.span
            initial={{ scale: 0, rotate: -40 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 18, delay: 0.05 }}
            className="absolute -right-1.5 -top-1.5 z-10 grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-emerald to-emerald-soft text-ink-900 shadow-[0_4px_16px_rgba(52,211,153,0.6)]"
          >
            <Check className="h-4 w-4" strokeWidth={3.5} />
          </motion.span>
        )}

        {/* Header */}
        <div className="relative flex items-center gap-3">
          <Avatar name={user.name} seed={user.username} size={52} slotProgress={filled / 2} />
          <div className="min-w-0 flex-1">
            <div className="truncate font-display text-[15px] font-bold leading-tight text-white">
              {user.name}
            </div>
            <div className="truncate text-[12px] text-text-faint">@{user.username}</div>
          </div>
          {hasChildren && (
            <button
              type="button"
              data-no-pan
              onClick={(e) => {
                e.stopPropagation()
                onToggleCollapse(user.id)
              }}
              aria-label={collapsed ? 'Expand branch' : 'Collapse branch'}
              className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-white/[0.06] text-text-dim transition-colors hover:bg-white/10 hover:text-white"
            >
              <motion.span animate={{ rotate: collapsed ? -90 : 0 }} transition={{ duration: 0.2 }}>
                <ChevronDown className="h-4 w-4" />
              </motion.span>
            </button>
          )}
        </div>

        {/* Badges row */}
        <div className="relative mt-2.5 flex flex-wrap items-center gap-1.5">
          <PlanBadge plan={user.plan} />
          <SlotStatus filled={filled} />
        </div>

        {/* Contact */}
        <div className="relative mt-2.5 space-y-1 text-[12px] text-text-dim">
          <div className="flex items-center gap-1.5">
            <Mail className="h-3.5 w-3.5 shrink-0 text-text-faint" />
            <span className="truncate">{user.email}</span>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="flex min-w-0 items-center gap-1.5">
              <Phone className="h-3.5 w-3.5 shrink-0 text-text-faint" />
              <span className="truncate">{user.phoneNumber}</span>
            </span>
            <span className="ml-auto flex shrink-0 items-center gap-1 text-text-faint">
              <Calendar className="h-3 w-3" />
              {formatDate(user.investmentDate)}
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="relative mt-auto flex items-center justify-between pt-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.05] px-2.5 py-1 text-[12px] font-semibold text-gold-soft ring-1 ring-inset ring-white/10">
            <Coins className="h-3.5 w-3.5" />
            <span className="tabular-nums">{formatCoin(user.coin)}</span>
          </span>
          {collapsed && hiddenCount > 0 && (
            <span className="rounded-full bg-violet/20 px-2.5 py-1 text-[11px] font-semibold text-violet-soft ring-1 ring-inset ring-violet/30">
              +{hiddenCount} hidden
            </span>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}

export const UserNode = memo(UserNodeImpl)

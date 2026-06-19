import { AnimatePresence, motion } from 'framer-motion'
import { useEffect } from 'react'
import {
  ArrowDownLeft,
  ArrowDownRight,
  Calendar,
  Coins,
  GitBranch,
  Layers,
  Mail,
  Pencil,
  Phone,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react'
import type { Position, User } from '@/types'
import { useStore } from '@/store'
import { formatDate } from '@/lib/format'
import { useIsMobile } from '@/hooks/useMediaQuery'
import { useFocusTrap } from '@/hooks/useFocusTrap'
import { Avatar } from './ui/Avatar'
import { PlanBadge, SlotStatus } from './ui/Badges'
import { GlowButton } from './ui/GlowButton'
import { cn } from '@/lib/cn'

interface Props {
  onAdd: (parentId: string, position: Position) => void
  onEdit: (id: string) => void
}

export function UserDetailDrawer({ onAdd, onEdit }: Props) {
  const users = useStore((s) => s.users)
  const selectedId = useStore((s) => s.selectedId)
  const selectUser = useStore((s) => s.selectUser)
  const toggleCollapse = useStore((s) => s.toggleCollapse)
  const collapsed = useStore((s) => s.collapsed)
  const isMobile = useIsMobile()

  const user = selectedId ? users[selectedId] : null
  const open = !!user

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') selectUser(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, selectUser])

  return (
    <AnimatePresence>
      {user && (
        <DrawerBody
          key={user.id}
          user={user}
          users={users}
          isMobile={isMobile}
          collapsed={!!collapsed[user.id]}
          onClose={() => selectUser(null)}
          onAdd={onAdd}
          onEdit={onEdit}
          onToggleCollapse={() => toggleCollapse(user.id)}
        />
      )}
    </AnimatePresence>
  )
}

function DrawerBody({
  user,
  users,
  isMobile,
  collapsed,
  onClose,
  onAdd,
  onEdit,
  onToggleCollapse,
}: {
  user: User
  users: Record<string, User>
  isMobile: boolean
  collapsed: boolean
  onClose: () => void
  onAdd: (parentId: string, position: Position) => void
  onEdit: (id: string) => void
  onToggleCollapse: () => void
}) {
  const focusRef = useFocusTrap<HTMLDivElement>(true)
  const filled = (user.children.left ? 1 : 0) + (user.children.right ? 1 : 0)
  const stats = branchStats(users, user.id)
  const parent = user.parentId ? users[user.parentId] : null
  const positionLabel = user.position === 'left' ? 'Left child' : user.position === 'right' ? 'Right child' : 'Root member'

  return (
    <motion.div
      className="fixed inset-0 z-[70] flex"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{ justifyContent: isMobile ? 'center' : 'flex-end', alignItems: isMobile ? 'flex-end' : 'stretch' }}
    >
      <motion.div className="absolute inset-0 bg-black/60" onClick={onClose} />

      <motion.div
        ref={focusRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="detail-drawer-title"
        initial={isMobile ? { y: '100%' } : { x: '100%' }}
        animate={isMobile ? { y: 0 } : { x: 0 }}
        exit={isMobile ? { y: '100%' } : { x: '100%' }}
        transition={{ type: 'spring', stiffness: 320, damping: 34 }}
        className={cn(
          'glass-strong relative z-10 flex flex-col overflow-hidden border-white/10 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)]',
          isMobile ? 'h-[88vh] w-full max-w-[640px] rounded-t-[28px]' : 'h-full w-full max-w-[440px] rounded-l-[28px]',
        )}
      >
        <div
          className="pointer-events-none absolute -top-28 left-1/2 h-56 w-[120%] -translate-x-1/2 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(34,211,238,0.26), transparent 70%)' }}
        />

        {/* header */}
        <div className="relative px-6 pt-6">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.2em] text-cyan-soft">
              <Sparkles className="h-3.5 w-3.5" /> Member Profile
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => onEdit(user.id)}
                aria-label="Edit member"
                title="Edit member"
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-white/[0.06] px-3 text-[13px] font-medium text-text-dim transition-colors hover:bg-violet/20 hover:text-white"
              >
                <Pencil className="h-4 w-4" /> Edit
              </button>
              <button
                onClick={onClose}
                aria-label="Close"
                className="grid h-9 w-9 place-items-center rounded-xl bg-white/[0.06] text-text-dim transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-4">
            <Avatar name={user.name} seed={user.username} size={72} slotProgress={filled / 2} />
            <div className="min-w-0">
              <div id="detail-drawer-title" className="truncate font-display text-2xl font-bold text-white">
                {user.name}
              </div>
              <div className="truncate text-[13px] text-text-faint">@{user.username}</div>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <PlanBadge plan={user.plan} />
              </div>
            </div>
          </div>
        </div>

        {/* body */}
        <div className="relative flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {/* coins highlight */}
          <div className="flex items-center justify-between rounded-2xl border border-gold/25 bg-gradient-to-r from-gold/15 to-transparent p-4">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-gold/20 text-gold-soft">
                <Coins className="h-5 w-5" />
              </span>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-text-faint">Coin Balance</div>
                <div className="font-display text-xl font-bold text-white tabular-nums">
                  {user.coin.toLocaleString('en-US')}
                </div>
              </div>
            </div>
            <SlotStatus filled={filled} />
          </div>

          {/* contact details */}
          <Section title="Contact">
            <InfoRow icon={<Mail className="h-4 w-4" />} label="Email" value={user.email} />
            <InfoRow icon={<ShieldCheck className="h-4 w-4" />} label="Recovery Email" value={user.recoveryEmail} />
            <InfoRow icon={<Phone className="h-4 w-4" />} label="Phone" value={user.phoneNumber} />
            <InfoRow icon={<Calendar className="h-4 w-4" />} label="Investment Date" value={formatDate(user.investmentDate)} />
          </Section>

          {/* position in tree */}
          <Section title="Position">
            <div className="grid grid-cols-2 gap-2.5">
              <MiniStat icon={<GitBranch className="h-4 w-4" />} label="Role" value={positionLabel} />
              <MiniStat icon={<Layers className="h-4 w-4" />} label="Tree Level" value={`L${stats.depth}`} />
              <MiniStat icon={<Users className="h-4 w-4" />} label="Descendants" value={String(stats.descendants)} />
              <MiniStat
                icon={<Sparkles className="h-4 w-4" />}
                label="Parent"
                value={parent ? `@${parent.username}` : '—'}
              />
            </div>
          </Section>

          {/* children */}
          <Section title="Child Slots">
            <div className="grid grid-cols-2 gap-2.5">
              <ChildSlot
                position="left"
                child={user.children.left ? users[user.children.left] : null}
                onAdd={() => onAdd(user.id, 'left')}
                onOpen={(id) => useStore.getState().selectUser(id)}
              />
              <ChildSlot
                position="right"
                child={user.children.right ? users[user.children.right] : null}
                onAdd={() => onAdd(user.id, 'right')}
                onOpen={(id) => useStore.getState().selectUser(id)}
              />
            </div>
          </Section>
        </div>

        {/* footer actions */}
        <div className="relative flex items-center gap-2.5 border-t border-white/10 bg-black/20 px-6 py-4">
          {filled < 2 ? (
            <GlowButton
              size="lg"
              className="flex-1"
              icon={<Sparkles className="h-[18px] w-[18px]" />}
              onClick={() => onAdd(user.id, user.children.left ? 'right' : 'left')}
            >
              Add member
            </GlowButton>
          ) : (
            <div className="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-emerald/25 bg-emerald/10 py-3 text-[13px] font-semibold text-emerald-soft">
              <Users className="h-4 w-4" /> Branch complete
            </div>
          )}
          {stats.descendants > 0 && (
            <GlowButton variant="ghost" size="lg" onClick={onToggleCollapse}>
              {collapsed ? 'Expand' : 'Collapse'}
            </GlowButton>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}

// ── sub-components ────────────────────────────────────────────────────────────
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-text-faint">
        {title}
      </div>
      <div className="space-y-2">{children}</div>
    </div>
  )
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/[0.05] text-text-dim">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-[10.5px] uppercase tracking-wider text-text-faint">{label}</div>
        <div className="truncate text-[13.5px] font-medium text-white">{value}</div>
      </div>
    </div>
  )
}

function MiniStat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5">
      <div className="flex items-center gap-1.5 text-text-faint">
        {icon}
        <span className="text-[10.5px] uppercase tracking-wider">{label}</span>
      </div>
      <div className="mt-1 truncate text-[14px] font-semibold text-white">{value}</div>
    </div>
  )
}

function ChildSlot({
  position,
  child,
  onAdd,
  onOpen,
}: {
  position: Position
  child: User | null
  onAdd: () => void
  onOpen: (id: string) => void
}) {
  const Icon = position === 'left' ? ArrowDownLeft : ArrowDownRight
  if (child) {
    return (
      <button
        onClick={() => onOpen(child.id)}
        className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-left transition-colors hover:border-white/20 hover:bg-white/[0.06]"
      >
        <Avatar name={child.name} seed={child.username} size={34} />
        <div className="min-w-0">
          <div className="truncate text-[12.5px] font-semibold text-white">{child.name}</div>
          <div className="text-[10.5px] uppercase tracking-wider text-text-faint">
            {position} child
          </div>
        </div>
      </button>
    )
  }
  return (
    <button
      onClick={onAdd}
      className="group flex items-center gap-2.5 rounded-xl border border-dashed border-white/15 bg-white/[0.01] px-3 py-2.5 text-left transition-colors hover:border-violet/50 hover:bg-violet/[0.06]"
    >
      <span className="grid h-9 w-9 place-items-center rounded-lg bg-violet/15 text-violet-soft transition-transform group-hover:scale-110">
        <Icon className="h-4 w-4" />
      </span>
      <div>
        <div className="text-[12.5px] font-semibold text-white">Add {position}</div>
        <div className="text-[10.5px] uppercase tracking-wider text-text-faint">empty</div>
      </div>
    </button>
  )
}

// ── stats helper ──────────────────────────────────────────────────────────────
function branchStats(users: Record<string, User>, id: string) {
  const descendants = countDescendants(users, id)
  let depth = 1
  let cur = users[id]
  let guard = 0
  while (cur && cur.parentId && guard < 200) {
    depth++
    cur = users[cur.parentId]
    guard++
  }
  return { descendants, depth }
}

function countDescendants(users: Record<string, User>, id: string, guard = 0): number {
  if (guard > 200) return 0
  const u = users[id]
  if (!u) return 0
  let n = 0
  if (u.children.left) n += 1 + countDescendants(users, u.children.left, guard + 1)
  if (u.children.right) n += 1 + countDescendants(users, u.children.right, guard + 1)
  return n
}

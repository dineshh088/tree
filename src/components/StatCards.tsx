import { motion } from 'framer-motion'
import { GitMerge, LayoutGrid, Network } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { TeamStats } from '@/lib/gamification'
import { AnimatedNumber } from './ui/AnimatedNumber'
import { cn } from '@/lib/cn'

interface CardDef {
  key: string
  label: string
  icon: LucideIcon
  value: number
  format?: (n: number) => string
  suffix?: string
  subtitle: string
  accent: string // gradient
  ring: string
  glow: string
}

export function StatCards({ stats }: { stats: TeamStats }) {
  const cards: CardDef[] = [
    {
      key: 'members',
      label: 'Total Members',
      icon: Network,
      value: stats.totalMembers,
      subtitle: `${stats.maxDepth} ${stats.maxDepth === 1 ? 'level' : 'levels'} deep`,
      accent: 'from-violet/30 to-violet/0',
      ring: 'ring-violet/30',
      glow: 'rgba(139,92,246,0.45)',
    },
    {
      key: 'slots',
      label: 'Available Slots',
      icon: LayoutGrid,
      value: stats.availableSlots,
      subtitle: `${stats.filledSlots} filled · ${stats.totalSlots} total`,
      accent: 'from-cyan/30 to-cyan/0',
      ring: 'ring-cyan/30',
      glow: 'rgba(34,211,238,0.45)',
    },
    {
      key: 'branches',
      label: 'Completed Branches',
      icon: GitMerge,
      value: stats.completedBranches,
      subtitle: `${stats.internalNodes} active ${stats.internalNodes === 1 ? 'branch' : 'branches'}`,
      accent: 'from-emerald/30 to-emerald/0',
      ring: 'ring-emerald/30',
      glow: 'rgba(52,211,153,0.45)',
    },
  ]

  return (
    <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
      {cards.map((c, i) => (
        <motion.div
          key={c.key}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 * i, type: 'spring', stiffness: 200, damping: 22 }}
          whileHover={{ y: -4 }}
          className="group relative overflow-hidden rounded-2xl glass p-3 sm:rounded-3xl sm:p-5"
        >
          <div
            className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full opacity-70 transition-opacity duration-300 group-hover:opacity-100"
            style={{ background: `radial-gradient(circle, ${c.glow}, transparent 70%)` }}
          />
          <div className="relative flex items-center justify-between">
            <span
              className={cn(
                'grid h-8 w-8 place-items-center rounded-xl bg-white/[0.05] text-white ring-1 ring-inset sm:h-10 sm:w-10 sm:rounded-2xl',
                c.ring,
              )}
              style={{ boxShadow: `0 6px 24px -10px ${c.glow}` }}
            >
              <c.icon className="h-4 w-4 sm:h-5 sm:w-5" />
            </span>
          </div>
          <div className="relative mt-2 flex min-w-0 items-baseline gap-0.5 font-display text-2xl font-bold tracking-tight text-white sm:mt-3 sm:text-[34px]">
            <AnimatedNumber value={c.value} format={c.format} className="truncate" />
            {c.suffix && <span className="text-xl text-text-dim">{c.suffix}</span>}
          </div>
          <div className="relative mt-1 text-[11.5px] font-medium leading-tight text-text-dim sm:text-[13px]">
            {c.label}
          </div>
          <div className="relative mt-0.5 hidden text-[11.5px] text-text-faint sm:block">{c.subtitle}</div>
        </motion.div>
      ))}
    </div>
  )
}

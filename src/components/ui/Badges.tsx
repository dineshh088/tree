import type { Plan } from '@/types'
import { cn } from '@/lib/cn'

// ── Plan badge ────────────────────────────────────────────────────────────────
const PLAN_STYLES: Record<Plan, string> = {
  Fixed: 'from-slate-400/20 to-slate-300/10 text-slate-200 ring-slate-300/30',
  Regular: 'from-cyan/25 to-cyan/5 text-cyan-soft ring-cyan/40',
  Combo: 'from-violet/25 to-violet/5 text-violet-soft ring-violet/40',
  'ESP - 3 Years': 'from-emerald/25 to-emerald/5 text-emerald-soft ring-emerald/40',
  'ESP - 5 Years': 'from-gold/25 to-gold/5 text-gold-soft ring-gold/40',
}

export function PlanBadge({ plan, className }: { plan: Plan; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full bg-gradient-to-r px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ring-1 ring-inset',
        PLAN_STYLES[plan],
        className,
      )}
    >
      {plan}
    </span>
  )
}

// ── Slot status pill (0/2, 1/2, 2/2) ──────────────────────────────────────────
export function SlotStatus({ filled, className }: { filled: number; className?: string }) {
  const tone =
    filled >= 2
      ? 'from-emerald/25 to-emerald/5 text-emerald-soft ring-emerald/40'
      : filled === 1
        ? 'from-cyan/20 to-cyan/5 text-cyan-soft ring-cyan/35'
        : 'from-white/10 to-white/0 text-white/55 ring-white/15'
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset tabular-nums',
        tone,
        className,
      )}
    >
      <span className="flex gap-0.5">
        <Dot on={filled >= 1} />
        <Dot on={filled >= 2} />
      </span>
      {filled}/2
    </span>
  )
}

function Dot({ on }: { on: boolean }) {
  return (
    <span
      className={cn(
        'h-1.5 w-1.5 rounded-full transition-colors',
        on ? 'bg-current' : 'bg-white/20',
      )}
    />
  )
}

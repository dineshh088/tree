import { motion } from 'framer-motion'
import { Check, Gem, Layers, Shield, Sprout, Zap } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { PLANS, type Plan } from '@/types'
import { cn } from '@/lib/cn'

const META: Record<Plan, { icon: LucideIcon; accent: string; glow: string; tag: string }> = {
  Fixed: { icon: Shield, accent: 'text-slate-200', glow: 'rgba(148,163,184,0.5)', tag: 'Stable' },
  Regular: { icon: Zap, accent: 'text-cyan-soft', glow: 'rgba(34,211,238,0.55)', tag: 'Popular' },
  Combo: { icon: Layers, accent: 'text-violet-soft', glow: 'rgba(139,92,246,0.6)', tag: 'Flexible' },
  'ESP - 3 Years': {
    icon: Sprout,
    accent: 'text-emerald-soft',
    glow: 'rgba(52,211,153,0.55)',
    tag: '3 Years',
  },
  'ESP - 5 Years': {
    icon: Gem,
    accent: 'text-gold-soft',
    glow: 'rgba(251,191,36,0.6)',
    tag: 'Premium',
  },
}

interface Props {
  value: Plan | ''
  onChange: (p: Plan) => void
  error?: string | null
  touched?: boolean
}

export function PlanSelect({ value, onChange, error, touched }: Props) {
  const showError = !!error && touched
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="pl-1 text-[11px] font-medium text-violet-soft">
          Plan <span className="text-rose/90">*</span>
        </span>
        {showError && <span className="text-[12px] font-medium text-rose">{error}</span>}
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        {PLANS.map((plan, i) => {
          const { icon: Icon, accent, glow, tag } = META[plan]
          const selected = value === plan
          const wide = i === PLANS.length - 1 && PLANS.length % 2 === 1
          return (
            <motion.button
              key={plan}
              type="button"
              onClick={() => onChange(plan)}
              whileTap={{ scale: 0.96 }}
              className={cn(
                'group relative flex items-center gap-2.5 overflow-hidden rounded-2xl border px-3 py-3 text-left transition-colors',
                wide && 'col-span-2',
                selected
                  ? 'border-white/25 bg-white/[0.06]'
                  : 'border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]',
              )}
              style={selected ? { boxShadow: `0 0 0 1px ${glow}, 0 10px 30px -12px ${glow}` } : undefined}
            >
              {selected && (
                <motion.span
                  layoutId="plan-glow"
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  className="pointer-events-none absolute inset-0 rounded-2xl"
                  style={{ background: `radial-gradient(120% 120% at 0% 0%, ${glow}22, transparent 60%)` }}
                />
              )}
              <span
                className={cn(
                  'relative grid h-9 w-9 shrink-0 place-items-center rounded-xl transition-colors',
                  selected ? 'bg-white/10' : 'bg-white/[0.04]',
                  accent,
                )}
              >
                <Icon className="h-[18px] w-[18px]" />
              </span>
              <span className="relative min-w-0 flex-1">
                <span className="block truncate text-[13.5px] font-semibold text-white">
                  {plan}
                </span>
                <span className="block text-[11px] text-text-faint">{tag}</span>
              </span>
              <span
                className={cn(
                  'relative grid h-5 w-5 shrink-0 place-items-center rounded-full border transition-all',
                  selected
                    ? 'border-transparent bg-gradient-to-br from-violet to-cyan text-white'
                    : 'border-white/20 text-transparent',
                )}
              >
                <Check className="h-3 w-3" strokeWidth={3} />
              </span>
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}

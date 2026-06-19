import { AnimatePresence, motion } from 'framer-motion'
import { Check, Loader2 } from 'lucide-react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/cn'

type Variant = 'primary' | 'gold' | 'ghost' | 'danger'
type Size = 'sm' | 'md' | 'lg'

interface Props extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  variant?: Variant
  size?: Size
  loading?: boolean
  success?: boolean
  icon?: ReactNode
  children?: ReactNode
}

const VARIANTS: Record<Variant, string> = {
  primary:
    'text-white bg-gradient-to-r from-violet-deep via-violet to-cyan shadow-glow hover:shadow-[0_12px_50px_-10px_rgba(34,211,238,0.6)]',
  gold: 'text-ink-900 bg-gradient-to-r from-gold-deep via-gold to-gold-soft shadow-glow-gold font-semibold',
  ghost:
    'text-white/85 bg-white/[0.04] border border-white/10 hover:bg-white/[0.08] hover:border-white/20',
  danger:
    'text-white bg-gradient-to-r from-rose to-rose-soft/90 shadow-[0_8px_30px_-8px_rgba(251,113,133,0.6)]',
}

const SIZES: Record<Size, string> = {
  sm: 'h-9 px-3.5 text-sm rounded-xl gap-1.5',
  md: 'h-11 px-5 text-[15px] rounded-2xl gap-2',
  lg: 'h-[52px] px-7 text-base rounded-2xl gap-2.5',
}

export function GlowButton({
  variant = 'primary',
  size = 'md',
  loading,
  success,
  icon,
  children,
  className,
  disabled,
  ...rest
}: Props) {
  const busy = loading || success
  return (
    <motion.button
      whileHover={disabled || busy ? undefined : { scale: 1.03, y: -1 }}
      whileTap={disabled || busy ? undefined : { scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 500, damping: 28 }}
      disabled={disabled || busy}
      className={cn(
        'group relative inline-flex select-none items-center justify-center overflow-hidden font-medium tracking-tight transition-colors',
        'disabled:cursor-not-allowed disabled:opacity-60',
        SIZES[size],
        VARIANTS[variant],
        className,
      )}
      {...(rest as any)}
    >
      <span className="shimmer-overlay" />
      <AnimatePresence mode="wait" initial={false}>
        {success ? (
          <motion.span
            key="success"
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.4, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 500, damping: 22 }}
            className="inline-flex items-center gap-2"
          >
            <Check className="h-5 w-5" strokeWidth={3} />
            Done
          </motion.span>
        ) : loading ? (
          <motion.span
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="inline-flex items-center gap-2"
          >
            <Loader2 className="h-[18px] w-[18px] animate-spin" />
            Working
          </motion.span>
        ) : (
          <motion.span
            key="idle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="inline-flex items-center gap-2"
          >
            {icon}
            {children}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  )
}

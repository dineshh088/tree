import { initials, seedGradient } from '@/lib/format'
import { cn } from '@/lib/cn'
import { ProgressRing } from './ProgressRing'

interface Props {
  name: string
  seed?: string
  size?: number
  /** 0–1 child-slot completion; renders a ring when provided. */
  slotProgress?: number
  className?: string
}

export function Avatar({ name, seed, size = 56, slotProgress, className }: Props) {
  const [a, b] = seedGradient(seed || name)
  const full = slotProgress != null && slotProgress >= 1

  const inner = (
    <div
      className={cn(
        'grid place-items-center rounded-full font-display font-bold text-white',
        className,
      )}
      style={{
        width: slotProgress != null ? size - 14 : size,
        height: slotProgress != null ? size - 14 : size,
        background: `linear-gradient(135deg, ${a}, ${b})`,
        boxShadow: `inset 0 1px 1px rgba(255,255,255,0.35), 0 6px 18px -6px ${a}99`,
        fontSize: (slotProgress != null ? size - 14 : size) * 0.38,
        letterSpacing: '-0.02em',
      }}
    >
      {initials(name)}
    </div>
  )

  if (slotProgress == null) return inner

  return (
    <ProgressRing
      progress={slotProgress}
      size={size}
      stroke={3.5}
      from={full ? '#34d399' : '#8b5cf6'}
      to={full ? '#6ee7b7' : '#22d3ee'}
    >
      {inner}
    </ProgressRing>
  )
}

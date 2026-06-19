import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { useId } from 'react'

interface Props {
  progress: number // 0–1
  size?: number
  stroke?: number
  track?: string
  from?: string
  to?: string
  children?: ReactNode
  className?: string
  /** rounded line caps */
  rounded?: boolean
}

export function ProgressRing({
  progress,
  size = 120,
  stroke = 8,
  track = 'rgba(255,255,255,0.08)',
  from = '#8b5cf6',
  to = '#22d3ee',
  children,
  className,
  rounded = true,
}: Props) {
  const gid = useId()
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const clamped = Math.max(0, Math.min(1, progress))

  return (
    <div className={className} style={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id={gid} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={from} />
            <stop offset="100%" stopColor={to} />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={track}
          strokeWidth={stroke}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`url(#${gid})`}
          strokeWidth={stroke}
          strokeLinecap={rounded ? 'round' : 'butt'}
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c - c * clamped }}
          transition={{ type: 'spring', stiffness: 90, damping: 20 }}
        />
      </svg>
      {children != null && (
        <div className="absolute inset-0 grid place-items-center">{children}</div>
      )}
    </div>
  )
}

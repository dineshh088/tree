import { animate, motion, useMotionValue, useTransform } from 'framer-motion'
import { useEffect } from 'react'

interface Props {
  value: number
  format?: (n: number) => string
  duration?: number
  className?: string
}

export function AnimatedNumber({ value, format, duration = 1, className }: Props) {
  const mv = useMotionValue(0)
  const text = useTransform(mv, (v) =>
    format ? format(v) : Math.round(v).toLocaleString('en-US'),
  )

  useEffect(() => {
    const controls = animate(mv, value, {
      duration,
      ease: [0.22, 1, 0.36, 1],
    })
    return () => controls.stop()
  }, [value, duration, mv])

  return <motion.span className={className}>{text}</motion.span>
}

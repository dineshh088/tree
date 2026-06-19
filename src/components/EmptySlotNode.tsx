import { memo } from 'react'
import { motion } from 'framer-motion'
import { Plus } from 'lucide-react'
import type { Position } from '@/types'
import { LAYOUT } from '@/lib/treeLayout'
import { cn } from '@/lib/cn'

interface Props {
  parentId: string
  position: Position
  x: number
  y: number
  dim: boolean
  onAdd: (parentId: string, position: Position) => void
}

function EmptySlotNodeImpl({ parentId, position, x, y, dim, onAdd }: Props) {
  const label = position === 'left' ? 'Left' : 'Right'

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.5 }}
      animate={{ opacity: dim ? 0.25 : 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.5 }}
      transition={{ type: 'spring', stiffness: 240, damping: 22 }}
      style={{
        position: 'absolute',
        left: x - LAYOUT.EMPTY_W / 2,
        top: y,
        width: LAYOUT.EMPTY_W,
        height: LAYOUT.EMPTY_H,
        zIndex: 5,
      }}
    >
      <motion.button
        type="button"
        data-no-pan
        onClick={(e) => {
          e.stopPropagation()
          onAdd(parentId, position)
        }}
        whileHover={{ scale: 1.05, y: -3 }}
        whileTap={{ scale: 0.95 }}
        transition={{ type: 'spring', stiffness: 420, damping: 24 }}
        className={cn(
          'group relative flex h-full w-full flex-col items-center justify-center gap-2 rounded-3xl',
          'border border-dashed border-white/15 bg-white/[0.015] transition-colors duration-300',
          'hover:border-violet/50 hover:bg-violet/[0.06]',
        )}
        aria-label={`Add ${label.toLowerCase()} child`}
      >
        <div className="relative grid place-items-center">
          {/* gentle pulse ring */}
          <span className="absolute h-12 w-12 rounded-full bg-violet/40 animate-pulse-ring" />
          <span className="absolute h-12 w-12 rounded-full bg-cyan/30 animate-pulse-ring [animation-delay:1.1s]" />
          <motion.span
            className="relative grid h-12 w-12 place-items-center rounded-full bg-gradient-to-br from-violet to-cyan text-white shadow-glow"
            whileHover={{ rotate: 90 }}
            transition={{ type: 'spring', stiffness: 300, damping: 18 }}
          >
            <Plus className="h-6 w-6" strokeWidth={2.5} />
          </motion.span>
        </div>
        <div className="text-center">
          <div className="text-[12.5px] font-semibold text-white/80 transition-colors group-hover:text-white">
            Add {label}
          </div>
          <div className="text-[10.5px] uppercase tracking-[0.18em] text-text-faint">
            Empty slot
          </div>
        </div>

        {/* corner L / R indicator */}
        <span
          className={cn(
            'absolute top-2.5 grid h-5 w-5 place-items-center rounded-md bg-white/[0.06] text-[10px] font-bold text-text-dim',
            position === 'left' ? 'left-2.5' : 'right-2.5',
          )}
        >
          {position === 'left' ? 'L' : 'R'}
        </span>
      </motion.button>
    </motion.div>
  )
}

export const EmptySlotNode = memo(EmptySlotNodeImpl)

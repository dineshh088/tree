import { motion } from 'framer-motion'
import { Database, Sparkles, Sprout } from 'lucide-react'
import { GlowButton } from './ui/GlowButton'

export function EmptyState({
  onPlant,
  onLoadDemo,
}: {
  onPlant: () => void
  onLoadDemo: () => void
}) {
  return (
    <div className="grid min-h-[60vh] place-items-center px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 180, damping: 22 }}
        className="relative flex max-w-md flex-col items-center text-center"
      >
        {/* glowing emblem */}
        <div className="relative mb-8 grid h-36 w-36 place-items-center">
          <motion.span
            className="absolute inset-0 rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.45), transparent 70%)' }}
            animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0.8, 0.5] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          />
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="absolute rounded-full border border-violet/30"
              style={{ width: 88 + i * 24, height: 88 + i * 24 }}
            />
          ))}
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className="relative grid h-20 w-20 place-items-center rounded-[26px] bg-gradient-to-br from-violet via-violet-deep to-cyan shadow-glow"
          >
            <Sprout className="h-10 w-10 text-white" />
          </motion.div>
        </div>

        <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-white/[0.05] px-3 py-1 text-[12px] font-medium text-violet-soft ring-1 ring-inset ring-white/10">
          <Sparkles className="h-3.5 w-3.5" /> Your network awaits
        </div>
        <h2 className="font-display text-3xl font-bold tracking-tight text-white">
          Plant your <span className="text-gradient">first member</span>
        </h2>
        <p className="mt-3 text-[15px] leading-relaxed text-text-dim">
          Start your binary hierarchy by adding a root member. Each person can grow up to two
          branches — build your tree and unlock achievements as it expands.
        </p>

        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
          <GlowButton size="lg" icon={<Sprout className="h-5 w-5" />} onClick={onPlant}>
            Plant root member
          </GlowButton>
          <GlowButton size="lg" variant="ghost" icon={<Database className="h-5 w-5" />} onClick={onLoadDemo}>
            Load demo tree
          </GlowButton>
        </div>
      </motion.div>
    </div>
  )
}

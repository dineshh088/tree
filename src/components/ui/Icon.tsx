import {
  Award,
  Coins,
  Crown,
  Flame,
  GitBranch,
  Layers,
  Sparkles,
  Users,
  type LucideIcon,
  type LucideProps,
} from 'lucide-react'

// Explicit map (avoids importing the entire lucide barrel into the bundle).
const ICONS: Record<string, LucideIcon> = {
  Award,
  Coins,
  Crown,
  Flame,
  GitBranch,
  Layers,
  Sparkles,
  Users,
}

/** Resolve a lucide icon by name for data-driven badges. */
export function DynamicIcon({ name, ...props }: { name: string } & LucideProps) {
  const Final = ICONS[name] ?? Award
  return <Final {...props} />
}

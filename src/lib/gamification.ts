import type { User } from '@/types'

// Team-wide structural statistics (derived from the user map).

export interface TeamStats {
  totalMembers: number
  filledSlots: number
  totalSlots: number
  availableSlots: number
  completedBranches: number
  internalNodes: number
  /** completedBranches / internalNodes — "Tree Completion" (0–1). */
  branchCompletion: number
  /** filledSlots / totalSlots — structural density (0–1). */
  density: number
  maxDepth: number
}

export function computeStats(
  users: Record<string, User>,
  rootId: string | null,
): TeamStats {
  const list = Object.values(users)
  const totalMembers = list.length
  let filledSlots = 0
  let completedBranches = 0
  let internalNodes = 0

  for (const u of list) {
    const l = u.children.left ? 1 : 0
    const r = u.children.right ? 1 : 0
    filledSlots += l + r
    if (l + r > 0) internalNodes++
    if (l + r === 2) completedBranches++
  }

  const totalSlots = totalMembers * 2
  const availableSlots = totalSlots - filledSlots
  const maxDepth = rootId ? depthOf(users, rootId) : 0

  return {
    totalMembers,
    filledSlots,
    totalSlots,
    availableSlots,
    completedBranches,
    internalNodes,
    branchCompletion: internalNodes > 0 ? completedBranches / internalNodes : 0,
    density: totalSlots > 0 ? filledSlots / totalSlots : 0,
    maxDepth,
  }
}

function depthOf(users: Record<string, User>, id: string, guard = 0): number {
  if (guard > 200) return guard
  const u = users[id]
  if (!u) return 0
  const l = u.children.left ? depthOf(users, u.children.left, guard + 1) : 0
  const r = u.children.right ? depthOf(users, u.children.right, guard + 1) : 0
  return 1 + Math.max(l, r)
}

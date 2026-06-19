// ──────────────────────────────────────────────────────────────────────────
// Core domain model for the binary team hierarchy.
// ──────────────────────────────────────────────────────────────────────────

export const PLANS = [
  'Fixed',
  'Regular',
  'Combo',
  'ESP - 3 Years',
  'ESP - 5 Years',
] as const

export type Plan = (typeof PLANS)[number]

export type Position = 'left' | 'right'

export interface User {
  id: string
  parentId: string | null
  /** Slot the user occupies under its parent. `null` for the root. */
  position: Position | null
  investmentDate: string // ISO date string (yyyy-mm-dd)
  name: string
  username: string
  email: string
  recoveryEmail: string
  phoneNumber: string
  plan: Plan
  coin: number
  children: {
    left: string | null
    right: string | null
  }
  /** Creation timestamp (ms) — used for entrance ordering. */
  createdAt: number
}

/** Payload used when creating a new user (id/parent wiring handled by store). */
export interface NewUserInput {
  investmentDate: string
  name: string
  username: string
  email: string
  recoveryEmail: string
  phoneNumber: string
  plan: Plan
  coin: number
}

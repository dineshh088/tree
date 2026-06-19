// Formatting + validation helpers.

export function formatDate(iso: string): string {
  if (!iso) return '—'
  const d = new Date(iso + (iso.length === 10 ? 'T00:00:00' : ''))
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function todayISO(): string {
  const d = new Date()
  const tz = d.getTimezoneOffset() * 60000
  return new Date(d.getTime() - tz).toISOString().slice(0, 10)
}

/** Compact coin formatting: 1500 -> "1.5K", 1200000 -> "1.2M". */
export function formatCoin(n: number): string {
  if (!Number.isFinite(n)) return '0'
  const abs = Math.abs(n)
  if (abs >= 1_000_000) return trimZero(n / 1_000_000) + 'M'
  if (abs >= 1_000) return trimZero(n / 1_000) + 'K'
  return new Intl.NumberFormat('en-US').format(Math.round(n))
}

function trimZero(n: number): string {
  return (Math.round(n * 10) / 10).toString()
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

// ── Validation ──────────────────────────────────────────────────────────────

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
// Accepts +, spaces, dashes, parens — needs 7-15 digits total.
const PHONE_RE = /^[+]?[\d][\d\s().-]{6,}$/

export function isValidEmail(v: string): boolean {
  return EMAIL_RE.test(v.trim())
}

export function isValidPhone(v: string): boolean {
  const digits = v.replace(/\D/g, '')
  return PHONE_RE.test(v.trim()) && digits.length >= 7 && digits.length <= 15
}

export function isValidUsername(v: string): boolean {
  return /^[a-z0-9._-]{3,20}$/i.test(v.trim())
}

/** Deterministic-ish unique username suggestion from a name. */
export function suggestUsername(name: string, taken: Set<string>): string {
  const base =
    name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '.')
      .replace(/^\.+|\.+$/g, '')
      .slice(0, 14) || 'member'
  let candidate = base
  let i = 1
  while (taken.has(candidate.toLowerCase())) {
    candidate = `${base}${i}`
    i++
  }
  return candidate
}

/** Deterministic gradient pair from a string seed (for avatars). */
export function seedGradient(seed: string): [string, string] {
  const palette: [string, string][] = [
    ['#8b5cf6', '#22d3ee'],
    ['#22d3ee', '#34d399'],
    ['#fb7185', '#fbbf24'],
    ['#a78bfa', '#fb7185'],
    ['#34d399', '#22d3ee'],
    ['#f59e0b', '#fb7185'],
    ['#6d28d9', '#8b5cf6'],
    ['#22d3ee', '#8b5cf6'],
  ]
  let h = 0
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0
  return palette[h % palette.length]
}

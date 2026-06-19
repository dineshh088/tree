import type { Plan, User } from '@/types'

interface SeedNode {
  name: string
  username: string
  email: string
  recoveryEmail: string
  phoneNumber: string
  plan: Plan
  coin: number
  investmentDate: string
  left?: SeedNode
  right?: SeedNode
}

// A pre-built, intentionally "in-progress" tree: some branches complete,
// several open slots so the Add affordance is visible on first load.
const SEED: SeedNode = {
  name: 'Aria Nakamura',
  username: 'aria.n',
  email: 'aria@nexus.io',
  recoveryEmail: 'aria.backup@proton.me',
  phoneNumber: '+1 (415) 555-0142',
  plan: 'ESP - 5 Years',
  coin: 5200,
  investmentDate: '2024-01-12',
  left: {
    name: 'Leo Mercer',
    username: 'leo.mercer',
    email: 'leo@nexus.io',
    recoveryEmail: 'leom@gmail.com',
    phoneNumber: '+1 (212) 555-0188',
    plan: 'Combo',
    coin: 2400,
    investmentDate: '2024-02-03',
    left: {
      name: 'Maya Flores',
      username: 'maya.f',
      email: 'maya@nexus.io',
      recoveryEmail: 'maya.f@outlook.com',
      phoneNumber: '+34 612 555 071',
      plan: 'Regular',
      coin: 900,
      investmentDate: '2024-03-19',
    },
    right: {
      name: 'Ethan Park',
      username: 'ethan.park',
      email: 'ethan@nexus.io',
      recoveryEmail: 'epark@gmail.com',
      phoneNumber: '+82 10 5550 2231',
      plan: 'Fixed',
      coin: 600,
      investmentDate: '2024-04-08',
    },
  },
  right: {
    name: 'Sofia Rossi',
    username: 'sofia.rossi',
    email: 'sofia@nexus.io',
    recoveryEmail: 'sofiar@proton.me',
    phoneNumber: '+39 320 555 0149',
    plan: 'ESP - 3 Years',
    coin: 3100,
    investmentDate: '2024-02-15',
    left: {
      name: 'Kai Tanaka',
      username: 'kai.t',
      email: 'kai@nexus.io',
      recoveryEmail: 'kait@gmail.com',
      phoneNumber: '+81 90 5550 7781',
      plan: 'Combo',
      coin: 1800,
      investmentDate: '2024-03-27',
      left: {
        name: 'Ivy Chen',
        username: 'ivy.chen',
        email: 'ivy@nexus.io',
        recoveryEmail: 'ivyc@outlook.com',
        phoneNumber: '+86 138 5550 221',
        plan: 'Regular',
        coin: 750,
        investmentDate: '2024-05-11',
      },
    },
    right: {
      name: 'Noah Adams',
      username: 'noah.adams',
      email: 'noah@nexus.io',
      recoveryEmail: 'noaha@gmail.com',
      phoneNumber: '+1 (305) 555-0117',
      plan: 'Fixed',
      coin: 500,
      investmentDate: '2024-04-22',
    },
  },
}

const BASE_TIME = 1_718_000_000_000

export function buildSampleData(): { users: Record<string, User>; rootId: string } {
  const users: Record<string, User> = {}
  let counter = 0

  function walk(
    seed: SeedNode,
    parentId: string | null,
    position: User['position'],
  ): string {
    const id = `seed-${counter}`
    const createdAt = BASE_TIME + counter * 60_000
    counter++

    const leftId = seed.left ? walk(seed.left, id, 'left') : null
    const rightId = seed.right ? walk(seed.right, id, 'right') : null

    users[id] = {
      id,
      parentId,
      position,
      investmentDate: seed.investmentDate,
      name: seed.name,
      username: seed.username,
      email: seed.email,
      recoveryEmail: seed.recoveryEmail,
      phoneNumber: seed.phoneNumber,
      plan: seed.plan,
      coin: seed.coin,
      children: { left: leftId, right: rightId },
      createdAt,
    }
    return id
  }

  const rootId = walk(SEED, null, null)
  return { users, rootId }
}

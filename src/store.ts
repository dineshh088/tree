import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { NewUserInput, Position, User } from '@/types'
import { buildSampleData } from '@/lib/sampleData'

function uid(): string {
  try {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
      return crypto.randomUUID()
    }
  } catch {
    /* fall through */
  }
  return 'u-' + Math.random().toString(36).slice(2) + Date.now().toString(36)
}

interface StoreState {
  users: Record<string, User>
  rootId: string | null
  collapsed: Record<string, boolean>
  selectedId: string | null
  searchQuery: string
  /** the most recently added node (drives the grow-in highlight) */
  lastAddedId: string | null
  /** parent that just became a full pair (drives the completion flourish) */
  lastCompletedId: string | null

  addUser: (input: NewUserInput, parentId: string | null, position: Position | null) => User | null
  updateUser: (id: string, input: NewUserInput) => void
  selectUser: (id: string | null) => void
  toggleCollapse: (id: string) => void
  expandAll: () => void
  setSearch: (q: string) => void
  resetDemo: () => void
  clearAll: () => void
}

function buildUser(input: NewUserInput, id: string, parentId: string | null, position: Position | null): User {
  return {
    id,
    parentId,
    position,
    investmentDate: input.investmentDate,
    name: input.name.trim(),
    username: input.username.trim(),
    email: input.email.trim(),
    recoveryEmail: input.recoveryEmail.trim(),
    phoneNumber: input.phoneNumber.trim(),
    plan: input.plan,
    coin: Math.max(0, Math.round(input.coin)),
    children: { left: null, right: null },
    createdAt: Date.now(),
  }
}

const initial = buildSampleData()

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      users: initial.users,
      rootId: initial.rootId,
      collapsed: {},
      selectedId: null,
      searchQuery: '',
      lastAddedId: null,
      lastCompletedId: null,

      addUser: (input, parentId, position) => {
        const state = get()

        // Root creation.
        if (parentId == null) {
          if (state.rootId) return null
          const id = uid()
          const user = buildUser(input, id, null, null)
          set({
            users: { ...state.users, [id]: user },
            rootId: id,
            lastAddedId: id,
            lastCompletedId: null,
          })
          return user
        }

        const parent = state.users[parentId]
        if (!parent) return null
        if (position !== 'left' && position !== 'right') return null
        if (parent.children[position]) return null // slot already filled

        const id = uid()
        const user = buildUser(input, id, parentId, position)
        const updatedParent: User = {
          ...parent,
          children: { ...parent.children, [position]: id },
        }
        const pairComplete = !!updatedParent.children.left && !!updatedParent.children.right

        set({
          users: { ...state.users, [id]: user, [parentId]: updatedParent },
          lastAddedId: id,
          lastCompletedId: pairComplete ? parentId : null,
          collapsed: { ...state.collapsed, [parentId]: false },
        })
        return user
      },

      updateUser: (id, input) => {
        const state = get()
        const u = state.users[id]
        if (!u) return
        set({
          users: {
            ...state.users,
            [id]: {
              ...u,
              investmentDate: input.investmentDate,
              name: input.name.trim(),
              username: input.username.trim(),
              email: input.email.trim(),
              recoveryEmail: input.recoveryEmail.trim(),
              phoneNumber: input.phoneNumber.trim(),
              plan: input.plan,
              coin: Math.max(0, Math.round(input.coin)),
            },
          },
        })
      },

      selectUser: (id) => set({ selectedId: id }),

      // Clearing the one-shot highlights here prevents the entrance aura /
      // completion confetti from replaying when a node remounts on expand.
      toggleCollapse: (id) =>
        set((s) => ({
          collapsed: { ...s.collapsed, [id]: !s.collapsed[id] },
          lastAddedId: null,
          lastCompletedId: null,
        })),

      expandAll: () => set({ collapsed: {}, lastAddedId: null, lastCompletedId: null }),

      setSearch: (q) => set({ searchQuery: q }),

      resetDemo: () => {
        const data = buildSampleData()
        set({
          users: data.users,
          rootId: data.rootId,
          collapsed: {},
          selectedId: null,
          searchQuery: '',
          lastAddedId: null,
          lastCompletedId: null,
        })
      },

      clearAll: () =>
        set({
          users: {},
          rootId: null,
          collapsed: {},
          selectedId: null,
          searchQuery: '',
          lastAddedId: null,
          lastCompletedId: null,
        }),
    }),
    {
      name: 'team-hierarchy-v2',
      version: 2,
      partialize: (s) => ({
        users: s.users,
        rootId: s.rootId,
        collapsed: s.collapsed,
      }),
      onRehydrateStorage: () => (state) => {
        if (!state) return
        state.lastAddedId = null
        state.lastCompletedId = null
        state.selectedId = null
      },
    },
  ),
)

export function selectUsernames(users: Record<string, User>): Set<string> {
  return new Set(Object.values(users).map((u) => u.username.toLowerCase()))
}

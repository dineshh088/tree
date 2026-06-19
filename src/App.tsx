import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Network } from 'lucide-react'
import type { Position, User } from '@/types'
import { useStore } from '@/store'
import { computeStats } from '@/lib/gamification'
import { AuroraBackground } from './components/AuroraBackground'
import { Header } from './components/Header'
import { StatCards } from './components/StatCards'
import { TreeCanvas } from './components/TreeCanvas'
import { AddPersonDrawer } from './components/AddPersonDrawer'
import { UserDetailDrawer } from './components/UserDetailDrawer'
import { EmptyState } from './components/EmptyState'

interface AddState {
  open: boolean
  parentId: string | null
  position: Position | null
  editId: string | null
}

function findFirstSlot(
  users: Record<string, User>,
  rootId: string | null,
): { parentId: string; position: Position } | null {
  if (!rootId) return null
  const queue = [rootId]
  let guard = 0
  while (queue.length && guard < 5000) {
    guard++
    const id = queue.shift()!
    const u = users[id]
    if (!u) continue
    if (!u.children.left) return { parentId: id, position: 'left' }
    if (!u.children.right) return { parentId: id, position: 'right' }
    queue.push(u.children.left, u.children.right)
  }
  return null
}

export default function App() {
  const users = useStore((s) => s.users)
  const rootId = useStore((s) => s.rootId)
  const searchQuery = useStore((s) => s.searchQuery)
  const setSearch = useStore((s) => s.setSearch)
  const resetDemo = useStore((s) => s.resetDemo)
  const clearAll = useStore((s) => s.clearAll)
  const selectUser = useStore((s) => s.selectUser)

  const stats = useMemo(() => computeStats(users, rootId), [users, rootId])

  const [add, setAdd] = useState<AddState>({
    open: false,
    parentId: null,
    position: null,
    editId: null,
  })

  const openAdd = (parentId: string, position: Position) => {
    selectUser(null) // close the detail drawer so panels never stack
    setAdd({ open: true, parentId, position, editId: null })
  }

  const openEdit = (id: string) => {
    selectUser(null)
    setAdd({ open: true, parentId: null, position: null, editId: id })
  }

  const plantRoot = () => setAdd({ open: true, parentId: null, position: null, editId: null })

  const quickAdd = () => {
    if (!rootId) {
      plantRoot()
      return
    }
    const slot = findFirstSlot(users, rootId)
    if (slot) openAdd(slot.parentId, slot.position)
  }

  const closeAdd = () => setAdd((a) => ({ ...a, open: false }))

  const hasTree = !!rootId && stats.totalMembers > 0

  return (
    <div className="relative min-h-screen">
      <AuroraBackground />

      <main className="relative mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <Header
          memberCount={stats.totalMembers}
          searchQuery={searchQuery}
          onSearch={setSearch}
          onQuickAdd={quickAdd}
          canQuickAdd
          onReset={resetDemo}
          onClear={() => {
            selectUser(null)
            clearAll()
          }}
        />

        {hasTree ? (
          <div className="mt-6 space-y-4 lg:space-y-5">
            <StatCards stats={stats} />

            {/* Tree */}
            <section className="surface-panel relative h-[72vh] min-h-[540px] overflow-hidden rounded-[28px]">
              <div className="pointer-events-none absolute left-4 top-4 z-30 flex items-center gap-2 rounded-full bg-ink-900/85 px-3.5 py-2 ring-1 ring-inset ring-white/10">
                <span className="grid h-6 w-6 place-items-center rounded-lg bg-violet/20 text-violet-soft">
                  <Network className="h-3.5 w-3.5" />
                </span>
                <span className="text-[12.5px] font-semibold text-white">Hierarchy Map</span>
                <span className="text-[11px] text-text-faint">· {stats.totalMembers} nodes</span>
              </div>

              <TreeCanvas onAdd={openAdd} />
            </section>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="pb-2 text-center text-[12px] text-text-faint"
            >
              Saved locally in your browser · each member supports up to two child branches
            </motion.p>
          </div>
        ) : (
          <EmptyState onPlant={plantRoot} onLoadDemo={resetDemo} />
        )}
      </main>

      <UserDetailDrawer onAdd={openAdd} onEdit={openEdit} />
      <AddPersonDrawer
        open={add.open}
        parentId={add.parentId}
        position={add.position}
        editId={add.editId}
        onClose={closeAdd}
      />
    </div>
  )
}

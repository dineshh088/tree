import type { Position, User } from '@/types'

// Geometry constants for the diagram (in px, pre-zoom).
export const LAYOUT = {
  NODE_W: 276, // user card width
  NODE_H: 198, // user card height (edge anchor)
  COL: 276, // horizontal slot allotment per leaf
  EMPTY_W: 276, // empty placeholder width (match the column so gaps are uniform)
  EMPTY_H: 128, // empty placeholder height
  H_GAP: 46, // gap between sibling subtrees
  ROW_H: 280, // vertical distance between level tops
  PAD: 100, // padding around the whole stage
} as const

export type LayoutItem =
  | {
      kind: 'user'
      id: string
      user: User
      x: number // center x
      y: number // top y
      depth: number
      collapsed: boolean
      hiddenCount: number
    }
  | {
      kind: 'empty'
      id: string // synthetic key
      parentId: string
      position: Position
      x: number
      y: number
      depth: number
    }

export interface LayoutEdge {
  id: string
  x1: number
  y1: number
  x2: number
  y2: number
  filled: boolean
}

export interface LayoutResult {
  items: LayoutItem[]
  edges: LayoutEdge[]
  width: number
  height: number
}

function countDescendants(users: Record<string, User>, id: string, guard = 0): number {
  if (guard > 200) return 0
  const u = users[id]
  if (!u) return 0
  let n = 0
  if (u.children.left) n += 1 + countDescendants(users, u.children.left, guard + 1)
  if (u.children.right) n += 1 + countDescendants(users, u.children.right, guard + 1)
  return n
}

export function layoutTree(
  users: Record<string, User>,
  rootId: string | null,
  collapsed: Record<string, boolean>,
): LayoutResult {
  const items: LayoutItem[] = []
  const edges: LayoutEdge[] = []
  const { COL, H_GAP, ROW_H, NODE_H, EMPTY_H, PAD } = LAYOUT

  if (!rootId || !users[rootId]) {
    return { items, edges, width: 0, height: 0 }
  }

  // Returns { width, center } in raw (pre-pad) coordinates.
  function placeEmpty(parentId: string, position: Position, depth: number, left: number) {
    const x = left + COL / 2
    const y = depth * ROW_H
    items.push({
      kind: 'empty',
      id: `empty-${parentId}-${position}`,
      parentId,
      position,
      x,
      y,
      depth,
    })
    return { width: COL, center: x }
  }

  function placeUser(id: string, depth: number, left: number): { width: number; center: number } {
    const u = users[id]
    if (!u) return { width: COL, center: left + COL / 2 }

    const isCollapsed = !!collapsed[id] && (!!u.children.left || !!u.children.right)
    const y = depth * ROW_H

    if (isCollapsed) {
      const x = left + COL / 2
      items.push({
        kind: 'user',
        id,
        user: u,
        x,
        y,
        depth,
        collapsed: true,
        hiddenCount: countDescendants(users, id),
      })
      return { width: COL, center: x }
    }

    // Always render both slots (real child or empty placeholder).
    const leftRes = u.children.left
      ? placeUser(u.children.left, depth + 1, left)
      : placeEmpty(id, 'left', depth + 1, left)

    const rightStart = left + leftRes.width + H_GAP
    const rightRes = u.children.right
      ? placeUser(u.children.right, depth + 1, rightStart)
      : placeEmpty(id, 'right', depth + 1, rightStart)

    const width = leftRes.width + H_GAP + rightRes.width
    const center = (leftRes.center + rightRes.center) / 2

    items.push({
      kind: 'user',
      id,
      user: u,
      x: center,
      y,
      depth,
      collapsed: false,
      hiddenCount: 0,
    })

    const parentAnchorY = y + NODE_H
    const childTopY = (depth + 1) * ROW_H
    edges.push({
      id: `e-${id}-left`,
      x1: center,
      y1: parentAnchorY,
      x2: leftRes.center,
      y2: childTopY,
      filled: !!u.children.left,
    })
    edges.push({
      id: `e-${id}-right`,
      x1: center,
      y1: parentAnchorY,
      x2: rightRes.center,
      y2: childTopY,
      filled: !!u.children.right,
    })

    return { width, center }
  }

  const root = placeUser(rootId, 0, 0)

  // Shift everything into padded coordinate space.
  for (const it of items) {
    it.x += PAD
    it.y += PAD
  }
  for (const e of edges) {
    e.x1 += PAD
    e.y1 += PAD
    e.x2 += PAD
    e.y2 += PAD
  }

  let maxBottom = 0
  for (const it of items) {
    const h = it.kind === 'user' ? NODE_H : EMPTY_H
    maxBottom = Math.max(maxBottom, it.y + h)
  }

  return {
    items,
    edges,
    width: root.width + PAD * 2,
    height: maxBottom + PAD,
  }
}

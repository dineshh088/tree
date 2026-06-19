# My Team Hierarchy 🌳

A premium web app for building and managing a **binary team hierarchy**. Every member can
grow up to **two** child branches (left & right). The tree animates as it grows, with rich
micro-interactions, smooth spring physics, and an elegant completion flourish when a branch
fills up.

Built to feel like a polished, high-end SaaS dashboard — clean, futuristic, and trustworthy.

![Dashboard](docs/preview.png)

---

## ✨ Features

**Interactive binary tree**
- Pan, zoom (wheel / pinch / buttons / keyboard), and fit-to-screen
- Animated connectors with flowing energy pulses; nodes grow in with spring physics
- Each node shows two child slots; empty slots pulse with an **Add** affordance
- A node with both slots filled is marked complete (and disables further adds)
- Expand / collapse any branch; collapsed branches show a hidden-count badge
- Auto-pans to follow newly added members

**Premium member cards**
- Avatar with a completion progress ring, name, username, email, phone, investment date
- Plan badge, coin value, and live `0/2 · 1/2 · 2/2` slot status
- **Pointer-tracking glow**, hover lift / shimmer, selection glow, and a one-time "grow-in"
  aura for new nodes
- Cards use a solid (non-blur) surface so the canvas stays smooth and crash-free when zoomed

**Add-member flow**
- Springy side drawer (desktop) / bottom sheet (mobile) with the parent + target slot in view
- Floating-label inputs (staggered entrance), an animated plan card selector, username
  auto-suggester
- Full client-side validation (no password field — by design)
- Elegant success animation, then the member grows into the tree

**Dashboard**
- Title, summary cards (Total Members, Available Slots, Completed Branches, Tree Completion)
- Search/filter, a beautiful empty state, and a detail drawer for any selected member

**Quality**
- Persists to `localStorage` (survives refresh); reset-demo and clear-all (with confirm)
- Responsive from phone to ultrawide; `prefers-reduced-motion` aware
- Accessible drawers (focus trap, `role="dialog"`, Escape), keyboard-zoomable canvas,
  and screen-reader live regions for search results

---

## 🧱 Tech stack

| Concern        | Choice                          |
| -------------- | ------------------------------- |
| Framework      | React 18 + TypeScript           |
| Build tool     | Vite 5                          |
| Styling        | Tailwind CSS 3 + custom CSS layer |
| Animation      | Framer Motion (spring physics)  |
| State          | Zustand (+ `persist` middleware) |
| Confetti       | canvas-confetti                 |
| Icons          | lucide-react                    |

---

## 🚀 Getting started

```bash
npm install      # install dependencies
npm run dev      # start the dev server  → http://localhost:5173
npm run build    # type-check + production build (outputs to dist/)
npm run preview  # preview the production build
```

The app starts with a pre-built sample tree so it's visible immediately. Use **Reset demo
data** (header ⋮ menu) to restore it, or **Clear all members** to start from the empty state.

---

## ⌨️ Canvas shortcuts

When the tree canvas is focused: `+` / `-` to zoom, `0` to fit to screen. Drag to pan,
scroll/pinch to zoom, click a node to open its profile.

---

## 🗂️ Project structure

```
src/
├─ types.ts                 # domain model (User, Plan, Celebration…)
├─ store.ts                 # zustand store: state, actions, localStorage persistence
├─ index.css                # design system (tokens, glass, glow, keyframes)
├─ lib/
│  ├─ gamification.ts        # team statistics (members, slots, completion, depth)
│  ├─ treeLayout.ts          # binary-tree → positioned nodes + connectors
│  ├─ sampleData.ts          # demo tree
│  ├─ format.ts              # formatting + validators
│  └─ confetti.ts            # celebration bursts
├─ hooks/
│  ├─ usePanZoom.ts          # pan / wheel-zoom / pinch / programmatic controls
│  ├─ useFocusTrap.ts        # modal focus management
│  └─ useMediaQuery.ts
└─ components/
   ├─ TreeCanvas.tsx         # the interactive diagram
   ├─ UserNode.tsx / EmptySlotNode.tsx
   ├─ AddPersonDrawer.tsx / UserDetailDrawer.tsx
   ├─ Header.tsx / StatCards.tsx / EmptyState.tsx / AuroraBackground.tsx
   └─ ui/                    # reusable primitives
```

## 🧬 Data model

```ts
interface User {
  id: string
  parentId: string | null
  position: 'left' | 'right' | null   // null for the root
  investmentDate: string
  name: string
  username: string
  email: string
  recoveryEmail: string
  phoneNumber: string
  plan: 'Fixed' | 'Regular' | 'Combo' | 'ESP - 3 Years' | 'ESP - 5 Years'
  coin: number
  children: { left: string | null; right: string | null }
  createdAt: number
}
```

---

Data lives entirely in the browser — no backend required.

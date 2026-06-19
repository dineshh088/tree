import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AtSign,
  Calendar,
  Check,
  Coins,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  User as UserIcon,
  Wand2,
  X,
} from 'lucide-react'
import type { NewUserInput, Plan, Position } from '@/types'
import { useStore } from '@/store'
import {
  isValidEmail,
  isValidPhone,
  isValidUsername,
  suggestUsername,
  todayISO,
} from '@/lib/format'
import { useIsMobile } from '@/hooks/useMediaQuery'
import { useFocusTrap } from '@/hooks/useFocusTrap'
import { Avatar } from './ui/Avatar'
import { Field } from './ui/Field'
import { PlanSelect } from './ui/PlanSelect'
import { GlowButton } from './ui/GlowButton'
import { PlanBadge } from './ui/Badges'

interface Props {
  open: boolean
  parentId: string | null
  position: Position | null
  /** when set, the drawer edits this member instead of adding a new one */
  editId?: string | null
  onClose: () => void
}

type FormValues = {
  investmentDate: string
  name: string
  username: string
  email: string
  recoveryEmail: string
  phoneNumber: string
  plan: Plan | ''
  coin: string
}

type FieldKey = keyof FormValues

const emptyForm = (): FormValues => ({
  investmentDate: todayISO(),
  name: '',
  username: '',
  email: '',
  recoveryEmail: '',
  phoneNumber: '',
  plan: '',
  coin: '',
})

export function AddPersonDrawer({ open, parentId, position, editId, onClose }: Props) {
  const users = useStore((s) => s.users)
  const addUser = useStore((s) => s.addUser)
  const updateUser = useStore((s) => s.updateUser)
  const isMobile = useIsMobile()

  const editing = !!editId
  const editUser = editId ? users[editId] : null
  const parent = parentId ? users[parentId] : null
  const isRoot = parentId === null && !editing
  const focusRef = useFocusTrap<HTMLDivElement>(open)

  // when editing, the member keeps its own username
  const takenUsernames = useMemo(
    () =>
      new Set(
        Object.values(users)
          .filter((u) => u.id !== editId)
          .map((u) => u.username.toLowerCase()),
      ),
    [users, editId],
  )

  const [values, setValues] = useState<FormValues>(emptyForm)
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>({})
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [shake, setShake] = useState(false)
  const usernameEdited = useRef(false)
  const timers = useRef<number[]>([])

  // reset whenever the drawer (re)opens — prefill from the member when editing
  useEffect(() => {
    if (open) {
      if (editUser) {
        setValues({
          investmentDate: editUser.investmentDate,
          name: editUser.name,
          username: editUser.username,
          email: editUser.email,
          recoveryEmail: editUser.recoveryEmail,
          phoneNumber: editUser.phoneNumber,
          plan: editUser.plan,
          coin: String(editUser.coin),
        })
        usernameEdited.current = true
      } else {
        setValues(emptyForm())
        usernameEdited.current = false
      }
      setTouched({})
      setSubmitting(false)
      setSuccess(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, parentId, position, editId])

  // cleanup timers
  useEffect(() => () => timers.current.forEach((t) => clearTimeout(t)), [])

  // Escape to close
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, submitting, onClose])

  const errors = useMemo(() => validate(values, takenUsernames), [values, takenUsernames])
  const isValid = Object.keys(errors).length === 0

  function set<K extends FieldKey>(key: K, v: FormValues[K]) {
    setValues((prev) => {
      const next = { ...prev, [key]: v }
      // auto-suggest a username from the name until the user edits it manually
      if (key === 'name' && !usernameEdited.current) {
        next.username = suggestUsername(String(v), takenUsernames)
      }
      return next
    })
  }

  function blur(key: FieldKey) {
    setTouched((t) => ({ ...t, [key]: true }))
  }

  function handleSuggest() {
    usernameEdited.current = true
    setValues((p) => ({ ...p, username: suggestUsername(p.name || 'member', takenUsernames) }))
    setTouched((t) => ({ ...t, username: true }))
  }

  function handleSubmit(e?: React.FormEvent) {
    e?.preventDefault()
    if (submitting || success) return
    if (!isValid) {
      setTouched({
        investmentDate: true,
        name: true,
        username: true,
        email: true,
        recoveryEmail: true,
        phoneNumber: true,
        plan: true,
        coin: true,
      })
      setShake(true)
      timers.current.push(window.setTimeout(() => setShake(false), 480))
      return
    }
    setSubmitting(true)
    timers.current.push(
      window.setTimeout(() => {
        const payload: NewUserInput = {
          investmentDate: values.investmentDate,
          name: values.name.trim(),
          username: values.username.trim(),
          email: values.email.trim(),
          recoveryEmail: values.recoveryEmail.trim(),
          phoneNumber: values.phoneNumber.trim(),
          plan: values.plan as Plan,
          coin: Number(values.coin),
        }
        if (editing && editId) updateUser(editId, payload)
        else addUser(payload, parentId, position)
        setSubmitting(false)
        setSuccess(true)
        timers.current.push(window.setTimeout(() => onClose(), editing ? 900 : 1250))
      }, 600),
    )
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] flex"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{ justifyContent: isMobile ? 'center' : 'flex-end', alignItems: isMobile ? 'flex-end' : 'stretch' }}
        >
          {/* backdrop */}
          <motion.div
            className="absolute inset-0 bg-black/65"
            onClick={() => !submitting && onClose()}
          />

          {/* panel */}
          <motion.div
            key="panel"
            ref={focusRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-drawer-title"
            initial={isMobile ? { y: '100%' } : { x: '100%' }}
            animate={isMobile ? { y: 0 } : { x: 0 }}
            exit={isMobile ? { y: '100%' } : { x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            className={cnPanel(isMobile)}
          >
            {/* aurora glow header */}
            <div
              className="pointer-events-none absolute -top-28 left-1/2 h-56 w-[120%] -translate-x-1/2 rounded-full"
              style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.3), transparent 70%)' }}
            />

            <div className={`relative flex h-full flex-col ${shake ? 'animate-[shake_0.45s_ease]' : ''}`}>
            {/* header */}
            <div className="relative flex items-start justify-between gap-3 px-6 pt-6">
              <div>
                <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.2em] text-violet-soft">
                  <Sparkles className="h-3.5 w-3.5" />
                  {editing ? 'Edit Member' : isRoot ? 'New Root Member' : 'Grow the Tree'}
                </div>
                <h2 id="add-drawer-title" className="mt-1 font-display text-2xl font-bold text-white">
                  {editing ? 'Edit details' : isRoot ? 'Plant your tree' : 'Add a team member'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => !submitting && onClose()}
                aria-label="Close"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/[0.06] text-text-dim transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* parent context */}
            <div className="relative px-6 pt-4">
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                {editUser ? (
                  <>
                    <Avatar name={editUser.name} seed={editUser.username} size={42} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold text-white">{editUser.name}</div>
                      <div className="truncate text-[11px] text-text-faint">Updating this member's details</div>
                    </div>
                    <PlanBadge plan={editUser.plan} />
                  </>
                ) : parent ? (
                  <>
                    <Avatar name={parent.name} seed={parent.username} size={42} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold text-white">{parent.name}</div>
                      <div className="truncate text-[11px] text-text-faint">@{parent.username}</div>
                    </div>
                    <SlotPill position={position} />
                  </>
                ) : (
                  <>
                    <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-violet to-cyan text-white">
                      <Sparkles className="h-5 w-5" />
                    </div>
                    <div className="text-sm text-text-dim">
                      This member becomes the <span className="font-semibold text-white">root</span> of your hierarchy.
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* form body */}
            <form
              onSubmit={handleSubmit}
              className="form-stagger relative flex-1 space-y-4 overflow-y-auto px-6 py-5"
            >
              <Field
                label="Investment Date"
                name="investmentDate"
                type="date"
                value={values.investmentDate}
                onChange={(v) => set('investmentDate', v)}
                onBlur={() => blur('investmentDate')}
                error={errors.investmentDate}
                touched={touched.investmentDate}
                leadingIcon={<Calendar className="h-4 w-4" />}
                max={todayISO()}
                required
              />
              <Field
                label="Full Name"
                name="name"
                value={values.name}
                onChange={(v) => set('name', v)}
                onBlur={() => blur('name')}
                error={errors.name}
                touched={touched.name}
                leadingIcon={<UserIcon className="h-4 w-4" />}
                autoComplete="off"
                required
              />
              <Field
                label="Username"
                name="username"
                value={values.username}
                onChange={(v) => {
                  usernameEdited.current = true
                  set('username', v.replace(/\s+/g, ''))
                }}
                onBlur={() => blur('username')}
                error={errors.username}
                touched={touched.username}
                leadingIcon={<AtSign className="h-4 w-4" />}
                autoComplete="off"
                required
                trailing={
                  <button
                    type="button"
                    onClick={handleSuggest}
                    title="Suggest a unique username"
                    className="grid h-7 w-7 place-items-center rounded-lg bg-white/[0.06] text-violet-soft transition-colors hover:bg-violet/20"
                  >
                    <Wand2 className="h-4 w-4" />
                  </button>
                }
              />
              <Field
                label="Email ID"
                name="email"
                type="email"
                value={values.email}
                onChange={(v) => set('email', v)}
                onBlur={() => blur('email')}
                error={errors.email}
                touched={touched.email}
                leadingIcon={<Mail className="h-4 w-4" />}
                inputMode="email"
                autoComplete="off"
                required
              />
              <Field
                label="Recovery Email ID"
                name="recoveryEmail"
                type="email"
                value={values.recoveryEmail}
                onChange={(v) => set('recoveryEmail', v)}
                onBlur={() => blur('recoveryEmail')}
                error={errors.recoveryEmail}
                touched={touched.recoveryEmail}
                leadingIcon={<ShieldCheck className="h-4 w-4" />}
                inputMode="email"
                autoComplete="off"
                required
              />
              <Field
                label="Phone Number"
                name="phoneNumber"
                type="tel"
                value={values.phoneNumber}
                onChange={(v) => set('phoneNumber', v)}
                onBlur={() => blur('phoneNumber')}
                error={errors.phoneNumber}
                touched={touched.phoneNumber}
                leadingIcon={<Phone className="h-4 w-4" />}
                inputMode="tel"
                autoComplete="off"
                required
              />

              <PlanSelect
                value={values.plan}
                onChange={(p) => {
                  set('plan', p)
                  blur('plan')
                }}
                error={errors.plan}
                touched={touched.plan}
              />

              <Field
                label="Coin"
                name="coin"
                value={values.coin}
                onChange={(v) => set('coin', v.replace(/[^\d.]/g, '').replace(/(\..*)\./g, '$1'))}
                onBlur={() => blur('coin')}
                error={errors.coin}
                touched={touched.coin}
                leadingIcon={<Coins className="h-4 w-4 text-gold-soft" />}
                inputMode="numeric"
                trailing={
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-gold-soft">
                    coins
                  </span>
                }
                required
              />

              {/* spacer so the last field clears the footer on mobile */}
              <div className="h-2" />
            </form>

            {/* footer */}
            <div className="relative flex items-center gap-3 border-t border-white/10 bg-black/20 px-6 py-4">
              <GlowButton
                type="button"
                variant="ghost"
                onClick={() => !submitting && onClose()}
                className="flex-1"
                size="lg"
              >
                Cancel
              </GlowButton>
              <GlowButton
                type="button"
                onClick={() => handleSubmit()}
                loading={submitting}
                success={success}
                className="flex-[1.4]"
                size="lg"
                icon={<Sparkles className="h-[18px] w-[18px]" />}
              >
                {editing ? 'Save changes' : isRoot ? 'Plant member' : 'Add member'}
              </GlowButton>
            </div>
            </div>
            {/* /shake wrapper */}

            {/* success overlay */}
            <AnimatePresence>
              {success && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 z-10 grid place-items-center bg-ink-900/95"
                >
                  <div className="flex flex-col items-center px-8 text-center">
                    <motion.div
                      initial={{ scale: 0, rotate: -30 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 16 }}
                      className="relative grid h-24 w-24 place-items-center rounded-full bg-gradient-to-br from-emerald to-cyan text-ink-900 shadow-[0_0_60px_rgba(52,211,153,0.6)]"
                    >
                      <Check className="h-12 w-12" strokeWidth={3} />
                      {[...Array(8)].map((_, i) => (
                        <motion.span
                          key={i}
                          className="absolute h-1.5 w-1.5 rounded-full bg-gold"
                          initial={{ scale: 0, x: 0, y: 0, opacity: 1 }}
                          animate={{
                            scale: [0, 1, 0],
                            x: Math.cos((i / 8) * Math.PI * 2) * 70,
                            y: Math.sin((i / 8) * Math.PI * 2) * 70,
                            opacity: [1, 1, 0],
                          }}
                          transition={{ duration: 0.9, delay: 0.15, ease: 'easeOut' }}
                        />
                      ))}
                    </motion.div>
                    <motion.h3
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                      className="mt-6 font-display text-2xl font-bold text-white"
                    >
                      {values.name || 'Member'} {editing ? 'updated' : 'added'}
                    </motion.h3>
                    <motion.p
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 }}
                      className="mt-1.5 text-[13.5px] text-text-dim"
                    >
                      {editing ? 'Details saved' : isRoot ? 'Your tree has been planted' : 'Welcome to the team'}
                    </motion.p>
                    {values.plan && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.38 }}
                        className="mt-4"
                      >
                        <PlanBadge plan={values.plan} />
                      </motion.div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function cnPanel(isMobile: boolean) {
  const base =
    'glass-strong relative z-10 flex flex-col overflow-hidden border-white/10 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)]'
  const shape = isMobile
    ? 'h-[92vh] w-full max-w-[640px] rounded-t-[28px]'
    : 'h-full w-full max-w-[460px] rounded-l-[28px]'
  return [base, shape].join(' ')
}

function SlotPill({ position }: { position: Position | null }) {
  const isLeft = position === 'left'
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide ring-1 ring-inset ${
        isLeft
          ? 'bg-violet/15 text-violet-soft ring-violet/40'
          : 'bg-cyan/15 text-cyan-soft ring-cyan/40'
      }`}
    >
      {isLeft ? 'Left' : 'Right'} slot
    </span>
  )
}

function validate(v: FormValues, taken: Set<string>): Partial<Record<FieldKey, string>> {
  const e: Partial<Record<FieldKey, string>> = {}
  if (!v.investmentDate) e.investmentDate = 'Investment date is required.'
  if (!v.name.trim()) e.name = 'Name is required.'

  const uname = v.username.trim().toLowerCase()
  if (!v.username.trim()) e.username = 'Username is required.'
  else if (!isValidUsername(v.username)) e.username = '3–20 chars: letters, numbers, . _ -'
  else if (taken.has(uname)) e.username = 'That username is already taken.'

  if (!v.email.trim()) e.email = 'Email is required.'
  else if (!isValidEmail(v.email)) e.email = 'Enter a valid email address.'

  if (!v.recoveryEmail.trim()) e.recoveryEmail = 'Recovery email is required.'
  else if (!isValidEmail(v.recoveryEmail)) e.recoveryEmail = 'Enter a valid email address.'
  else if (v.recoveryEmail.trim().toLowerCase() === v.email.trim().toLowerCase())
    e.recoveryEmail = 'Use a different recovery email.'

  if (!v.phoneNumber.trim()) e.phoneNumber = 'Phone number is required.'
  else if (!isValidPhone(v.phoneNumber)) e.phoneNumber = 'Enter a valid phone number.'

  if (!v.plan) e.plan = 'Select a plan.'

  if (v.coin === '' || v.coin == null) e.coin = 'Coin is required.'
  else if (!Number.isFinite(Number(v.coin)) || Number(v.coin) <= 0)
    e.coin = 'Coin must be a positive number.'

  return e
}

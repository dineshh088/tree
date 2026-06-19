import { AnimatePresence, motion } from 'framer-motion'
import { AlertCircle } from 'lucide-react'
import type { HTMLInputTypeAttribute, ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface Props {
  label: string
  value: string
  onChange: (v: string) => void
  type?: HTMLInputTypeAttribute
  name?: string
  error?: string | null
  touched?: boolean
  leadingIcon?: ReactNode
  trailing?: ReactNode
  inputMode?: 'text' | 'email' | 'tel' | 'numeric' | 'decimal'
  autoComplete?: string
  required?: boolean
  hint?: string
  max?: string
  onBlur?: () => void
}

export function Field({
  label,
  value,
  onChange,
  type = 'text',
  name,
  error,
  touched,
  leadingIcon,
  trailing,
  inputMode,
  autoComplete,
  required,
  hint,
  max,
  onBlur,
}: Props) {
  const showError = !!error && touched
  const hasLeading = !!leadingIcon
  // Date inputs never report :placeholder-shown, so keep their label floated.
  const alwaysFloat = type === 'date'

  return (
    <div className="relative">
      <div className="relative">
        {leadingIcon && (
          <span className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-text-faint">
            {leadingIcon}
          </span>
        )}
        <input
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          inputMode={inputMode}
          autoComplete={autoComplete}
          max={max}
          placeholder=" "
          aria-invalid={showError || undefined}
          className={cn(
            'field-input peer',
            hasLeading && 'pl-11',
            trailing && 'pr-12',
            showError && 'has-error',
            type === 'date' && 'appearance-none [color-scheme:dark]',
          )}
        />
        <label
          htmlFor={name}
          className={cn(
            // base = floated (small, near the top)
            'pointer-events-none absolute top-[9px] z-10 text-[11px] font-medium text-violet-soft transition-all duration-200 ease-out',
            hasLeading ? 'left-11' : 'left-4',
            // when the field is empty & unfocused, drop the label to the center
            !alwaysFloat &&
              'peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-[15px] peer-placeholder-shown:font-normal peer-placeholder-shown:text-text-dim',
            // focusing always floats it back up + accent color
            'peer-focus:top-[9px] peer-focus:translate-y-0 peer-focus:text-[11px] peer-focus:font-medium peer-focus:text-violet-soft',
            showError && 'text-rose peer-focus:text-rose',
          )}
        >
          {label}
          {required && <span className="text-rose/90"> *</span>}
        </label>
        {trailing && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">{trailing}</div>
        )}
      </div>

      <AnimatePresence initial={false} mode="wait">
        {showError ? (
          <motion.p
            key="err"
            initial={{ opacity: 0, height: 0, y: -4 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -4 }}
            transition={{ duration: 0.2 }}
            className="flex items-center gap-1.5 overflow-hidden pl-1 pt-1.5 text-[12px] font-medium text-rose"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            {error}
          </motion.p>
        ) : hint ? (
          <p className="pl-1 pt-1.5 text-[12px] text-text-faint">{hint}</p>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

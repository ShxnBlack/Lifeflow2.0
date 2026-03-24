'use client'

import { type ReactNode, type CSSProperties, forwardRef } from 'react'
import { cn } from '@/lib/utils'
import { priorityClass, categoryColor } from '@/lib/lifeflow-utils'

// ── Primitive UI pieces ──────────────────────────────────────────────────────

export function LFCard({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn('rounded-[22px] border p-4 mb-3 shadow-lg', className)}
      style={{
        background: 'linear-gradient(180deg, rgba(255,255,255,0.03), rgba(255,255,255,0.015))',
        borderColor: 'var(--lf-border)',
        boxShadow: '0 10px 30px rgba(0,0,0,0.35)',
      }}
    >
      {children}
    </div>
  )
}

export function LFCardTitleRow({ children }: { children: ReactNode }) {
  return <div className="flex items-center justify-between gap-2 mb-3">{children}</div>
}

export function LFCardTitle({ children }: { children: ReactNode }) {
  return <div className="text-base font-bold" style={{ color: 'var(--lf-text)' }}>{children}</div>
}

export function Tiny({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('text-xs', className)} style={{ color: 'var(--lf-text3)' }}>{children}</div>
}

export function Chip({
  children,
  color,
  bg,
}: {
  children: ReactNode
  color?: string
  bg?: string
}) {
  return (
    <span
      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold"
      style={{
        background: bg || 'rgba(255,255,255,0.05)',
        color: color || 'var(--lf-text2)',
      }}
    >
      {children}
    </span>
  )
}

export function Dot({ category }: { category: string }) {
  const c = categoryColor[category] || 'var(--lf-purple)'
  return (
    <span
      className="inline-block rounded-full flex-shrink-0"
      style={{ width: 11, height: 11, background: c, boxShadow: `0 0 12px ${c}` }}
    />
  )
}

export function PriorityBadge({ priority }: { priority: string }) {
  const label = priority === 'medium' ? 'Med' : priority.charAt(0).toUpperCase() + priority.slice(1)
  const styles: Record<string, CSSProperties> = {
    high: { background: 'var(--lf-red-soft)', color: 'var(--lf-red)' },
    medium: { background: 'var(--lf-orange-soft)', color: 'var(--lf-orange)' },
    low: { background: 'rgba(255,255,255,0.08)', color: 'var(--lf-text2)' },
  }
  return (
    <span
      className="inline-flex items-center justify-center min-w-[22px] h-[22px] px-2 rounded-full text-[11px] font-bold"
      style={styles[priority] || styles.low}
    >
      {label}
    </span>
  )
}

export function CheckBox({
  done,
  onClick,
}: {
  done: boolean
  onClick: () => void
}) {
  return (
    <div
      onClick={onClick}
      className="w-[18px] h-[18px] rounded-[6px] grid place-items-center flex-shrink-0 cursor-pointer text-xs font-bold"
      style={{
        border: `1px solid ${done ? 'rgba(158,255,87,0.22)' : 'var(--lf-border2)'}`,
        background: done ? 'var(--lf-green-soft)' : 'rgba(255,255,255,0.02)',
        color: 'var(--lf-green)',
      }}
    >
      {done ? '✓' : ''}
    </div>
  )
}

export function IconBtn({ children, onClick, size = 40 }: { children: ReactNode; onClick?: () => void; size?: number }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="grid place-items-center rounded-[14px] cursor-pointer flex-shrink-0 text-sm"
      style={{
        width: size,
        height: size,
        border: '1px solid var(--lf-border)',
        background: 'var(--lf-surface)',
        color: 'var(--lf-text)',
      }}
    >
      {children}
    </button>
  )
}

export function GhostBtn({ children, onClick }: { children: ReactNode; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="h-[42px] px-3.5 rounded-[14px] font-bold cursor-pointer text-sm"
      style={{
        border: '1px solid var(--lf-border)',
        background: 'var(--lf-surface)',
        color: 'var(--lf-text)',
        fontFamily: 'inherit',
      }}
    >
      {children}
    </button>
  )
}

export function PrimaryBtn({ children, onClick, className, type }: { children: ReactNode; onClick?: () => void; className?: string; type?: 'button' | 'submit' }) {
  return (
    <button
      type={type || 'button'}
      onClick={onClick}
      className={cn('h-[42px] px-3.5 rounded-[14px] font-bold cursor-pointer text-sm border-0', className)}
      style={{
        background: 'linear-gradient(135deg, #233d16, var(--lf-green))',
        color: '#071500',
        boxShadow: '0 10px 26px rgba(158,255,87,0.22)',
        fontFamily: 'inherit',
      }}
    >
      {children}
    </button>
  )
}

export function DangerBtn({ children, onClick }: { children: ReactNode; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-full h-[42px] px-3.5 rounded-[14px] font-bold cursor-pointer text-sm"
      style={{
        background: 'var(--lf-red-soft)',
        color: 'var(--lf-red)',
        border: '1px solid rgba(255,91,91,0.22)',
      }}
    >
      {children}
    </button>
  )
}

export function ProgressBar({
  value,
  max,
  gradient,
}: {
  value: number
  max: number
  gradient: string
}) {
  const pct = Math.min(100, (value / max) * 100)
  return (
    <div
      className="h-2.5 rounded-full overflow-hidden"
      style={{ background: '#202020', border: '1px solid rgba(255,255,255,0.04)' }}
    >
      <span className="block h-full rounded-full" style={{ width: `${pct}%`, background: gradient }} />
    </div>
  )
}

export function StatCard({ label, value, color }: { label: string; value: string | number; color: string }) {
  return (
    <div className="rounded-[16px] p-3.5" style={{ background: '#101010', border: '1px solid var(--lf-border)' }}>
      <div className="text-xs" style={{ color: 'var(--lf-text3)' }}>{label}</div>
      <div className="text-[22px] font-extrabold mt-1 tracking-tight" style={{ color }}>{value}</div>
    </div>
  )
}

// ── Row layout helper ─────────────────────────────────────────────────────────

export function LFRow({
  left,
  right,
  last,
}: {
  left: ReactNode
  right?: ReactNode
  last?: boolean
}) {
  return (
    <div
      className="flex items-center justify-between gap-3 py-2.5"
      style={{ borderBottom: last ? 'none' : '1px solid rgba(255,255,255,0.05)' }}
    >
      <div className="flex items-center gap-2.5 min-w-0">{left}</div>
      {right && <div className="flex-shrink-0">{right}</div>}
    </div>
  )
}

export function MainLine({ children }: { children: ReactNode }) {
  return <div className="text-sm font-semibold truncate" style={{ color: 'var(--lf-text)' }}>{children}</div>
}

export function SubLine({ children }: { children: ReactNode }) {
  return <div className="text-xs mt-0.5" style={{ color: 'var(--lf-text3)' }}>{children}</div>
}

// ── Form field wrappers ───────────────────────────────────────────────────────

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs" style={{ color: 'var(--lf-text2)' }}>{label}</label>
      {children}
    </div>
  )
}

const inputStyle: CSSProperties = {
  width: '100%',
  minHeight: 42,
  padding: '10px 12px',
  outline: 'none',
  border: '1px solid var(--lf-border)',
  background: 'var(--lf-surface)',
  color: 'var(--lf-text)',
  borderRadius: 14,
  fontFamily: 'inherit',
  fontSize: 14,
}

export const LFInput = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  function LFInput(props, ref) {
    return <input ref={ref} {...props} style={{ ...inputStyle, ...props.style }} />
  }
)

export const LFSelect = forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  function LFSelect(props, ref) {
    return (
      <select ref={ref} {...props} style={{ ...inputStyle, ...props.style }}>
        {props.children}
      </select>
    )
  }
)

export const LFTextarea = forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function LFTextarea(props, ref) {
    return (
      <textarea
        ref={ref}
        {...props}
        style={{ ...inputStyle, minHeight: 88, resize: 'vertical', ...props.style }}
      />
    )
  }
)

export function Inline2({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-2 gap-2.5">{children}</div>
}

export function ModalActions({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-2 gap-2.5 mt-3">{children}</div>
}

// ── Screen header ─────────────────────────────────────────────────────────────

export function ScreenHeader({
  eyebrow,
  title,
  actions,
}: {
  eyebrow: string
  title: string
  actions?: ReactNode
}) {
  return (
    <div className="flex items-center justify-between mb-3.5 gap-3">
      <div>
        <div className="text-xs mb-0.5" style={{ color: 'var(--lf-text3)' }}>{eyebrow}</div>
        <div className="text-2xl font-extrabold tracking-tight" style={{ color: 'var(--lf-text)' }}>{title}</div>
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </div>
  )
}

// ── Circle tick ───────────────────────────────────────────────────────────────

export function CircleOk({ done, onClick }: { done: boolean; onClick: () => void }) {
  return (
    <div
      onClick={onClick}
      className="w-[26px] h-[26px] rounded-full grid place-items-center font-extrabold cursor-pointer text-sm flex-shrink-0"
      style={{ background: 'var(--lf-green-soft)', color: 'var(--lf-green)' }}
    >
      {done ? '✓' : '+'}
    </div>
  )
}

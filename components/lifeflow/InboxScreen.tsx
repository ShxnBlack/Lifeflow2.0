'use client'

import { useState } from 'react'
import { useLifeFlow } from '@/lib/lifeflow-context'
import { todayISO, formatDate, formatLongDate, addDays } from '@/lib/lifeflow-utils'
import {
  LFCard, LFCardTitleRow, LFCardTitle, Tiny, ScreenHeader, GhostBtn, PrimaryBtn,
} from './ui'
import type { ModalType } from './modals'
import type { LFEmailNote } from '@/lib/lifeflow-types'

interface Props {
  onOpenModal: (type: ModalType, payload?: Record<string, string>) => void
}

const priorityConfig: Record<string, { label: string; color: string; bg: string }> = {
  high:   { label: 'High',   color: 'var(--lf-red)',    bg: 'var(--lf-red-soft)' },
  medium: { label: 'Medium', color: 'var(--lf-orange)', bg: 'var(--lf-orange-soft)' },
  low:    { label: 'Low',    color: 'var(--lf-text3)',  bg: 'rgba(255,255,255,0.06)' },
}

function isOverdue(email: LFEmailNote): boolean {
  return !email.done && email.dueDate < todayISO()
}

function isDueSoon(email: LFEmailNote): boolean {
  if (email.done) return false
  const diff = new Date(email.dueDate + 'T00:00:00').getTime() - new Date(todayISO() + 'T00:00:00').getTime()
  return diff >= 0 && diff <= 2 * 86400000
}

export function InboxScreen({ onOpenModal }: Props) {
  const { state, toggleEmailDone } = useLifeFlow()
  const [filter, setFilter] = useState<'all' | 'pending' | 'done'>('pending')

  const emails = state.emails || []

  const filtered = emails.filter(e => {
    if (filter === 'pending') return !e.done
    if (filter === 'done') return e.done
    return true
  }).sort((a, b) => {
    // Overdue first, then by due date, then by priority weight
    const prioWeight = { high: 0, medium: 1, low: 2 }
    if (!a.done && !b.done) {
      if (a.dueDate !== b.dueDate) return a.dueDate.localeCompare(b.dueDate)
      return prioWeight[a.priority] - prioWeight[b.priority]
    }
    return 0
  })

  const pendingCount = emails.filter(e => !e.done).length
  const overdueCount = emails.filter(isOverdue).length

  const filters: { id: typeof filter; label: string }[] = [
    { id: 'pending', label: `Pending${pendingCount ? ` (${pendingCount})` : ''}` },
    { id: 'done',    label: 'Done' },
    { id: 'all',     label: 'All' },
  ]

  return (
    <div>
      <ScreenHeader
        eyebrow="Communications"
        title="Inbox"
        actions={<PrimaryBtn onClick={() => onOpenModal('email')}>Log Email</PrimaryBtn>}
      />

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 12 }}>
        {[
          { label: 'To reply', value: pendingCount, color: 'var(--lf-blue)' },
          { label: 'Overdue', value: overdueCount, color: 'var(--lf-red)' },
          { label: 'Done', value: emails.filter(e => e.done).length, color: 'var(--lf-green)' },
        ].map(s => (
          <div key={s.label} style={{ background: '#101010', border: '1px solid var(--lf-border)', borderRadius: 16, padding: '12px 14px' }}>
            <div style={{ fontSize: 11, color: 'var(--lf-text3)' }}>{s.label}</div>
            <div style={{ fontSize: 22, fontWeight: 800, marginTop: 4, color: s.color, letterSpacing: '-0.03em' }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8, marginBottom: 12 }}>
        {filters.map(f => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            style={{
              height: 38, borderRadius: 14, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', fontSize: 12,
              border: filter === f.id ? '1px solid rgba(90,168,255,0.3)' : '1px solid var(--lf-border)',
              background: filter === f.id ? 'rgba(90,168,255,0.08)' : 'var(--lf-surface)',
              color: filter === f.id ? 'var(--lf-blue)' : 'var(--lf-text2)',
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Email list */}
      <LFCard>
        <LFCardTitleRow>
          <LFCardTitle>{filter === 'done' ? 'Replied' : filter === 'all' ? 'All emails' : 'Needs reply'}</LFCardTitle>
          <Tiny>{filtered.length} email{filtered.length !== 1 ? 's' : ''}</Tiny>
        </LFCardTitleRow>

        {filtered.length === 0 ? (
          <div style={{ color: 'var(--lf-text3)', fontSize: 13, padding: '6px 0' }}>
            {filter === 'pending' ? 'No pending emails. All clear.' : 'Nothing here yet.'}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {filtered.map(email => {
              const prio = priorityConfig[email.priority]
              const overdue = isOverdue(email)
              const soon = isDueSoon(email)

              return (
                <div
                  key={email.id}
                  onClick={() => onOpenModal('email', { id: email.id })}
                  style={{
                    borderRadius: 16,
                    border: `1px solid ${overdue ? 'rgba(255,91,91,0.22)' : 'var(--lf-border)'}`,
                    background: email.done
                      ? 'rgba(255,255,255,0.02)'
                      : overdue
                        ? 'rgba(255,91,91,0.05)'
                        : 'rgba(255,255,255,0.03)',
                    padding: '12px 14px',
                    cursor: 'pointer',
                    opacity: email.done ? 0.55 : 1,
                  }}
                >
                  {/* Top row: from + priority badge */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                    <div style={{ fontSize: 11, color: 'var(--lf-text3)', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '60%' }}>
                      {email.from || 'Unknown sender'}
                    </div>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexShrink: 0 }}>
                      {overdue && (
                        <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--lf-red)', background: 'var(--lf-red-soft)', padding: '2px 7px', borderRadius: 999 }}>OVERDUE</span>
                      )}
                      {soon && !overdue && (
                        <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--lf-orange)', background: 'var(--lf-orange-soft)', padding: '2px 7px', borderRadius: 999 }}>DUE SOON</span>
                      )}
                      <span style={{ fontSize: 10, fontWeight: 700, color: prio.color, background: prio.bg, padding: '2px 8px', borderRadius: 999 }}>{prio.label}</span>
                    </div>
                  </div>

                  {/* Subject */}
                  <div style={{
                    fontSize: 14, fontWeight: 700,
                    color: email.done ? 'var(--lf-text3)' : 'var(--lf-text)',
                    textDecoration: email.done ? 'line-through' : 'none',
                    marginBottom: 4,
                  }}>
                    {email.subject}
                  </div>

                  {/* Preview */}
                  {email.preview && (
                    <div style={{ fontSize: 12, color: 'var(--lf-text3)', marginBottom: 6, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                      {email.preview}
                    </div>
                  )}

                  {/* What I need to do */}
                  {email.notes && (
                    <div style={{ fontSize: 12, color: 'var(--lf-blue)', fontStyle: 'italic', marginBottom: 8, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                      Action: {email.notes}
                    </div>
                  )}

                  {/* Bottom row: due date + done toggle */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
                    <div style={{ fontSize: 11, color: overdue ? 'var(--lf-red)' : 'var(--lf-text3)' }}>
                      Reply by {formatDate(email.dueDate)}
                    </div>
                    <button
                      type="button"
                      onClick={e => { e.stopPropagation(); toggleEmailDone(email.id) }}
                      style={{
                        height: 28, padding: '0 12px', borderRadius: 999, fontWeight: 700, cursor: 'pointer', fontSize: 11, fontFamily: 'inherit',
                        border: email.done ? '1px solid rgba(158,255,87,0.22)' : '1px solid var(--lf-border)',
                        background: email.done ? 'var(--lf-green-soft)' : 'var(--lf-surface)',
                        color: email.done ? 'var(--lf-green)' : 'var(--lf-text2)',
                      }}
                    >
                      {email.done ? 'Replied' : 'Mark replied'}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </LFCard>
    </div>
  )
}

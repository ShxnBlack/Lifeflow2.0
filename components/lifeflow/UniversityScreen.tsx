'use client'

import { useState } from 'react'
import { useLifeFlow } from '@/lib/lifeflow-context'
import { todayISO, formatDate, formatLongDate, weekStart, addDays, priorityClass } from '@/lib/lifeflow-utils'
import {
  LFCard, LFCardTitleRow, LFCardTitle, Tiny, Chip, StatCard, PriorityBadge,
  CheckBox, LFRow, MainLine, SubLine, ScreenHeader, GhostBtn, PrimaryBtn, IconBtn,
} from './ui'
import type { ModalType } from './modals'
import type { LFEmailNote } from '@/lib/lifeflow-types'

interface Props {
  onOpenModal: (type: ModalType, payload?: Record<string, string>) => void
}

type UniTab = 'academic' | 'inbox'

const emailPrioConfig: Record<string, { label: string; color: string; bg: string }> = {
  high:   { label: 'High',   color: 'var(--lf-red)',    bg: 'var(--lf-red-soft)' },
  medium: { label: 'Medium', color: 'var(--lf-orange)', bg: 'var(--lf-orange-soft)' },
  low:    { label: 'Low',    color: 'var(--lf-text3)',  bg: 'rgba(255,255,255,0.06)' },
}

function isOverdue(e: LFEmailNote) { return !e.done && e.dueDate < todayISO() }
function isDueSoon(e: LFEmailNote) {
  if (e.done) return false
  const diff = new Date(e.dueDate + 'T00:00:00').getTime() - new Date(todayISO() + 'T00:00:00').getTime()
  return diff >= 0 && diff <= 2 * 86400000
}

export function UniversityScreen({ onOpenModal }: Props) {
  const { state, toggleTask, toggleEmailDone } = useLifeFlow()
  const [tab, setTab] = useState<UniTab>('academic')

  const module = state.modules.find(m => m.id === state.selectedModuleId) || null

  const weekDates = Array.from({ length: 7 }, (_, i) =>
    addDays(weekStart().toISOString().split('T')[0], i)
  )

  const study = state.studySessions.filter(s => !module || s.moduleId === module.id)
  const tasks = state.tasks.filter(t => !module || t.moduleId === module.id || (!t.moduleId && t.category === 'university'))
  const lectures = state.lectures.filter(l => !module || l.moduleId === module.id)

  const weekHours = study.filter(s => weekDates.includes(s.date)).reduce((sum, s) => sum + s.duration, 0) / 60

  const emails = state.emails || []
  const pendingEmails = emails.filter(e => !e.done)

  return (
    <div>
      <ScreenHeader
        eyebrow="Academic"
        title="University"
        actions={
          tab === 'academic' ? (
            <div style={{ display: 'flex', gap: 8 }}>
              <GhostBtn onClick={() => onOpenModal('module')}>Module</GhostBtn>
              <PrimaryBtn onClick={() => onOpenModal('study')}>Study</PrimaryBtn>
            </div>
          ) : (
            <PrimaryBtn onClick={() => onOpenModal('email')}>Log Email</PrimaryBtn>
          )
        }
      />

      {/* Tab switcher */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 14 }}>
        {([
          { id: 'academic', label: 'Academic' },
          { id: 'inbox',    label: `Inbox${pendingEmails.length ? ` (${pendingEmails.length})` : ''}` },
        ] as { id: UniTab; label: string }[]).map(t => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            style={{
              height: 40, borderRadius: 14, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', fontSize: 13,
              border: tab === t.id ? '1px solid rgba(158,255,87,0.28)' : '1px solid var(--lf-border)',
              background: tab === t.id ? 'rgba(158,255,87,0.06)' : 'var(--lf-surface)',
              color: tab === t.id ? 'var(--lf-text)' : 'var(--lf-text2)',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'academic' && <><button
        onClick={() => onOpenModal('modulePicker')}
        style={{
          width: '100%', marginBottom: 12, padding: '10px 14px', borderRadius: 14,
          border: '1px solid var(--lf-border)', background: 'var(--lf-surface)',
          color: 'var(--lf-text)', fontFamily: 'inherit', fontSize: 14, fontWeight: 600,
          cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}
      >
        <span>{module ? module.name : 'No module selected'}</span>
        <span style={{ color: module?.color || 'var(--lf-text3)' }}>{module ? '●' : '⌄'}</span>
      </button>

      {/* Snapshot */}
      <LFCard>
        <LFCardTitleRow>
          <LFCardTitle>Module Snapshot</LFCardTitle>
          <Chip color={module?.color} bg={module ? `${module.color}22` : undefined}>
            {module ? module.name : 'Create one'}
          </Chip>
        </LFCardTitleRow>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <StatCard label="Hours this week" value={weekHours.toFixed(1)} color="var(--lf-blue)" />
          <StatCard label="Open tasks" value={tasks.filter(t => !t.completed).length} color="var(--lf-text)" />
        </div>
      </LFCard>

      {/* Lectures */}
      <LFCard>
        <LFCardTitleRow>
          <LFCardTitle>Lectures & Topics</LFCardTitle>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <Tiny>Feeds calendar</Tiny>
            <GhostBtn onClick={() => onOpenModal('lecture')}>Add Lecture</GhostBtn>
          </div>
        </LFCardTitleRow>
        {lectures.length === 0 ? (
          <div style={{ color: 'var(--lf-text3)', fontSize: 13, padding: '6px 0' }}>No lectures yet.</div>
        ) : (
          <div className="flex flex-col">
            {lectures.map((l, i) => (
              <LFRow
                key={l.id}
                last={i === lectures.length - 1}
                left={
                  <div className="min-w-0">
                    <MainLine>{l.topic}</MainLine>
                    <SubLine>{l.type} • {formatLongDate(l.date)} • {l.start}</SubLine>
                  </div>
                }
                right={
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <Chip>{l.type}</Chip>
                    <IconBtn size={34} onClick={() => onOpenModal('lecture', { id: l.id })}>✎</IconBtn>
                  </div>
                }
              />
            ))}
          </div>
        )}
      </LFCard>

      {/* Study sessions */}
      <LFCard>
        <LFCardTitleRow>
          <LFCardTitle>Study Tracker</LFCardTitle>
          <Tiny>Logged sessions</Tiny>
        </LFCardTitleRow>
        {study.length === 0 ? (
          <div style={{ color: 'var(--lf-text3)', fontSize: 13, padding: '6px 0' }}>No study sessions logged.</div>
        ) : (
          <div className="flex flex-col">
            {study.map((s, i) => (
              <LFRow
                key={s.id}
                last={i === study.length - 1}
                left={
                  <div className="min-w-0">
                    <MainLine>{s.type}</MainLine>
                    <SubLine>{formatLongDate(s.date)} • {s.duration}m • Focus {s.focus}/10</SubLine>
                  </div>
                }
                right={
                  <Chip color="var(--lf-green)" bg="var(--lf-green-soft)">
                    {(Math.round(s.duration / 6) / 10).toFixed(1)}h
                  </Chip>
                }
              />
            ))}
          </div>
        )}
      </LFCard>

      {/* Tasks */}
      <LFCard>
        <LFCardTitleRow>
          <LFCardTitle>Tasks</LFCardTitle>
          <Tiny>Module tasks</Tiny>
        </LFCardTitleRow>
        {tasks.length === 0 ? (
          <div style={{ color: 'var(--lf-text3)', fontSize: 13, padding: '6px 0' }}>No module tasks yet.</div>
        ) : (
          <div className="flex flex-col">
            {tasks.map((t, i) => (
              <LFRow
                key={t.id}
                last={i === tasks.length - 1}
                left={
                  <>
                    <CheckBox done={t.completed} onClick={() => toggleTask(t.id)} />
                    <div className="min-w-0">
                      <MainLine>{t.title}</MainLine>
                      <SubLine>Due {formatLongDate(t.dueDate)}{t.linkedEventId ? ' • Linked event' : ''}</SubLine>
                    </div>
                  </>
                }
                right={
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <PriorityBadge priority={t.priority} />
                    <IconBtn size={34} onClick={() => onOpenModal('task', { id: t.id })}>✎</IconBtn>
                  </div>
                }
              />
            ))}
          </div>
        )}
      </LFCard></>}

      {tab === 'inbox' && (
        <div>
          {/* Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 12 }}>
            {[
              { label: 'To reply', value: pendingEmails.length, color: 'var(--lf-blue)' },
              { label: 'Overdue',  value: emails.filter(isOverdue).length, color: 'var(--lf-red)' },
              { label: 'Done',     value: emails.filter(e => e.done).length, color: 'var(--lf-green)' },
            ].map(s => (
              <div key={s.label} style={{ background: '#101010', border: '1px solid var(--lf-border)', borderRadius: 16, padding: '12px 14px' }}>
                <div style={{ fontSize: 11, color: 'var(--lf-text3)' }}>{s.label}</div>
                <div style={{ fontSize: 22, fontWeight: 800, marginTop: 4, color: s.color, letterSpacing: '-0.03em' }}>{s.value}</div>
              </div>
            ))}
          </div>

          {/* Email list */}
          <LFCard>
            <LFCardTitleRow>
              <LFCardTitle>Needs Reply</LFCardTitle>
              <Tiny>{pendingEmails.length} pending</Tiny>
            </LFCardTitleRow>
            {emails.length === 0 ? (
              <div style={{ color: 'var(--lf-text3)', fontSize: 13, padding: '6px 0' }}>No emails logged yet.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[...emails]
                  .sort((a, b) => {
                    const w = { high: 0, medium: 1, low: 2 }
                    if (!a.done && b.done) return -1
                    if (a.done && !b.done) return 1
                    if (a.dueDate !== b.dueDate) return a.dueDate.localeCompare(b.dueDate)
                    return w[a.priority] - w[b.priority]
                  })
                  .map(email => {
                    const prio = emailPrioConfig[email.priority]
                    const overdue = isOverdue(email)
                    const soon = isDueSoon(email)
                    return (
                      <div
                        key={email.id}
                        onClick={() => onOpenModal('email', { id: email.id })}
                        style={{
                          borderRadius: 16,
                          border: `1px solid ${overdue ? 'rgba(255,91,91,0.22)' : 'var(--lf-border)'}`,
                          background: email.done ? 'rgba(255,255,255,0.02)' : overdue ? 'rgba(255,91,91,0.05)' : 'rgba(255,255,255,0.03)',
                          padding: '12px 14px',
                          cursor: 'pointer',
                          opacity: email.done ? 0.55 : 1,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                          <div style={{ fontSize: 11, color: 'var(--lf-text3)', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '60%' }}>
                            {email.from || 'Unknown sender'}
                          </div>
                          <div style={{ display: 'flex', gap: 5, alignItems: 'center', flexShrink: 0 }}>
                            {overdue && <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--lf-red)', background: 'var(--lf-red-soft)', padding: '2px 7px', borderRadius: 999 }}>OVERDUE</span>}
                            {soon && !overdue && <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--lf-orange)', background: 'var(--lf-orange-soft)', padding: '2px 7px', borderRadius: 999 }}>DUE SOON</span>}
                            <span style={{ fontSize: 10, fontWeight: 700, color: prio.color, background: prio.bg, padding: '2px 8px', borderRadius: 999 }}>{prio.label}</span>
                          </div>
                        </div>
                        <div style={{ fontSize: 14, fontWeight: 700, color: email.done ? 'var(--lf-text3)' : 'var(--lf-text)', textDecoration: email.done ? 'line-through' : 'none', marginBottom: 4 }}>
                          {email.subject}
                        </div>
                        {email.preview && (
                          <div style={{ fontSize: 12, color: 'var(--lf-text3)', marginBottom: 6, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                            {email.preview}
                          </div>
                        )}
                        {email.notes && (
                          <div style={{ fontSize: 12, color: 'var(--lf-blue)', fontStyle: 'italic', marginBottom: 8, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                            Action: {email.notes}
                          </div>
                        )}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
                          <div style={{ fontSize: 11, color: overdue ? 'var(--lf-red)' : 'var(--lf-text3)' }}>
                            Reply by {formatDate(email.dueDate)}
                          </div>
                          <button
                            type="button"
                            onClick={ev => { ev.stopPropagation(); toggleEmailDone(email.id) }}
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
      )}
    </div>
  )
}

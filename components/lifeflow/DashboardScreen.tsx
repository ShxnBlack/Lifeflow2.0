'use client'

import { useLifeFlow } from '@/lib/lifeflow-context'
import { todayISO, formatLongDate, formatTime, categoryColor, priorityClass, weekStart, addDays, detectConflicts } from '@/lib/lifeflow-utils'
import {
  LFCard, LFCardTitleRow, LFCardTitle, Tiny, Chip, Dot, PriorityBadge,
  CheckBox, ProgressBar, LFRow, MainLine, SubLine, ScreenHeader, GhostBtn,
} from './ui'
import type { ModalType } from './modals'

interface Props {
  onOpenModal: (type: ModalType, payload?: Record<string, string>) => void
}

export function DashboardScreen({ onOpenModal }: Props) {
  const { state, toggleTask, weekDates } = useLifeFlow()
  const today = todayISO()

  // Today's schedule
  const todayEvents = [...state.events]
    .filter(e => e.date === today)
    .sort((a, b) => (a.start || '').localeCompare(b.start || ''))

  // Today's tasks
  const todayTasks = state.tasks.filter(t => t.dueDate === today)

  // Nutrition
  const todaysMeals = state.meals.filter(m => m.date === today)
  const calories = todaysMeals.reduce((s, m) => s + m.calories, 0)
  const protein = todaysMeals.reduce((s, m) => s + m.protein, 0)
  const { calories: cTarget, protein: pTarget } = state.settings.nutritionTargets

  // Conflict detection — only show today's conflicts on dashboard
  const todayConflicts = detectConflicts(state.events).filter(c => c.date === today)

  // Weekly overview
  const overview = [
    ...state.tasks
      .filter(t => weekDates.includes(t.dueDate) && (t.flagged || t.priority !== 'low') && !t.completed)
      .map(t => ({ title: t.title, date: t.dueDate, priority: t.priority })),
    ...state.events
      .filter(e => weekDates.includes(e.date) && (e.flagged || e.priority !== 'low'))
      .map(e => ({ title: e.title, date: e.date, priority: e.priority })),
  ]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 6)

  return (
    <div>
      <ScreenHeader
        eyebrow={formatLongDate(today)}
        title="Dashboard"
        actions={<GhostBtn onClick={() => onOpenModal('review')}>Review</GhostBtn>}
      />

      {/* Conflict alert — only shown when clashes exist today */}
      {todayConflicts.length > 0 && (
        <div style={{
          marginBottom: 12,
          borderRadius: 22,
          border: '1px solid rgba(255,91,91,0.28)',
          background: 'rgba(255,91,91,0.07)',
          padding: '14px 16px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.35)',
        }}>
          <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--lf-red)', marginBottom: 8 }}>
            {todayConflicts.length} scheduling conflict{todayConflicts.length > 1 ? 's' : ''} today
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {todayConflicts.map((c, i) => (
              <div key={i} style={{ fontSize: 12, color: 'var(--lf-text2)', lineHeight: 1.5 }}>
                <span style={{ fontWeight: 700, color: 'var(--lf-text)' }}>{c.eventA.title}</span>
                <span style={{ color: 'var(--lf-text3)' }}> ({c.eventA.start}–{c.eventA.end}) overlaps </span>
                <span style={{ fontWeight: 700, color: 'var(--lf-text)' }}>{c.eventB.title}</span>
                <span style={{ color: 'var(--lf-text3)' }}> ({c.eventB.start}–{c.eventB.end})</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Today's Schedule */}
      <LFCard>
        <LFCardTitleRow>
          <LFCardTitle>Today&apos;s Schedule</LFCardTitle>
          <Tiny>{todayEvents.length} item{todayEvents.length === 1 ? '' : 's'}</Tiny>
        </LFCardTitleRow>
        {todayEvents.length === 0 ? (
          <div className="text-sm py-1" style={{ color: 'var(--lf-text3)' }}>Nothing scheduled today.</div>
        ) : (
          <div className="flex flex-col">
            {todayEvents.map((e, i) => (
              <LFRow
                key={e.id}
                last={i === todayEvents.length - 1}
                left={
                  <>
                    <Dot category={e.category} />
                    <div className="min-w-0">
                      <MainLine>{e.title}</MainLine>
                      <SubLine>
                        {formatTime(e.start)}{e.end ? ` to ${formatTime(e.end)}` : ''}
                        {e.linkedTaskId ? ' • Linked task' : ''}
                      </SubLine>
                    </div>
                  </>
                }
                right={<Tiny>{e.category}</Tiny>}
              />
            ))}
          </div>
        )}
      </LFCard>

      {/* Today's Tasks */}
      <LFCard>
        <LFCardTitleRow>
          <LFCardTitle>Today&apos;s Tasks</LFCardTitle>
          <Tiny>Due today</Tiny>
        </LFCardTitleRow>
        {todayTasks.length === 0 ? (
          <div className="text-sm py-1" style={{ color: 'var(--lf-text3)' }}>No tasks due today.</div>
        ) : (
          <div className="flex flex-col">
            {todayTasks.map((t, i) => (
              <LFRow
                key={t.id}
                last={i === todayTasks.length - 1}
                left={
                  <>
                    <CheckBox done={t.completed} onClick={() => toggleTask(t.id)} />
                    <div className="min-w-0">
                      <MainLine>{t.title}</MainLine>
                      <SubLine>
                        {t.category}{t.linkedEventId ? ' • Linked event' : ''}
                      </SubLine>
                    </div>
                  </>
                }
                right={<PriorityBadge priority={t.priority} />}
              />
            ))}
          </div>
        )}
      </LFCard>

      {/* Nutrition Snapshot */}
      <LFCard>
        <LFCardTitleRow>
          <LFCardTitle>Nutrition Snapshot</LFCardTitle>
          <Chip>Today</Chip>
        </LFCardTitleRow>
        <div className="flex flex-col gap-3">
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <span className="text-sm font-semibold" style={{ color: 'var(--lf-text)' }}>Calories</span>
              <Tiny>{calories} / {cTarget}</Tiny>
            </div>
            <ProgressBar value={calories} max={cTarget} gradient="linear-gradient(90deg, var(--lf-green), #d9ffb8)" />
          </div>
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <span className="text-sm font-semibold" style={{ color: 'var(--lf-text)' }}>Protein</span>
              <Tiny>{protein}g / {pTarget}g</Tiny>
            </div>
            <ProgressBar value={protein} max={pTarget} gradient="linear-gradient(90deg, var(--lf-orange), #ffd79f)" />
          </div>
        </div>
      </LFCard>

      {/* Weekly Overview */}
      <LFCard>
        <LFCardTitleRow>
          <LFCardTitle>Weekly Overview</LFCardTitle>
          <Tiny>Flagged + priority</Tiny>
        </LFCardTitleRow>
        {overview.length === 0 ? (
          <div className="text-sm py-1" style={{ color: 'var(--lf-text3)' }}>Nothing flagged this week.</div>
        ) : (
          <div className="flex flex-col">
            {overview.map((item, i) => (
              <LFRow
                key={i}
                last={i === overview.length - 1}
                left={
                  <>
                    <span style={{ color: 'var(--lf-orange)' }}>★</span>
                    <div className="min-w-0">
                      <MainLine>{item.title}</MainLine>
                      <SubLine>{formatLongDate(item.date)}</SubLine>
                    </div>
                  </>
                }
                right={<PriorityBadge priority={item.priority} />}
              />
            ))}
          </div>
        )}
      </LFCard>
    </div>
  )
}

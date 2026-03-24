'use client'

import { useState, useRef, useCallback } from 'react'
import { useLifeFlow } from '@/lib/lifeflow-context'
import {
  todayISO, addDays, weekStart, categoryColor, detectConflicts,
} from '@/lib/lifeflow-utils'
import { PrimaryBtn } from './ui'
import type { LFEvent } from '@/lib/lifeflow-types'
import type { ModalType } from './modals'

interface Props {
  onOpenModal: (type: ModalType, payload?: Record<string, string>) => void
}

type CalView = 'week' | 'day' | 'month' | 'list'

// ─── constants ───────────────────────────────────────────────────────────────
const HOUR_H = 60          // px per hour slot
const START_H = 7          // 07:00
const END_H = 23           // 23:00
const HOURS = Array.from({ length: END_H - START_H }, (_, i) => i + START_H)
const TIME_COL = 44        // px width of the time label column

const CAT_BG: Record<string, string> = {
  university: 'rgba(90,168,255,0.22)',
  sports:     'rgba(158,255,87,0.22)',
  meals:      'rgba(255,179,71,0.22)',
  lifestyle:  'rgba(45,226,196,0.22)',
  custom:     'rgba(174,123,255,0.22)',
}

const CAT_BORDER: Record<string, string> = {
  university: 'rgba(90,168,255,0.55)',
  sports:     'rgba(158,255,87,0.55)',
  meals:      'rgba(255,179,71,0.55)',
  lifestyle:  'rgba(45,226,196,0.55)',
  custom:     'rgba(174,123,255,0.55)',
}

function timeToMin(t: string): number {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}

function minToY(min: number): number {
  return ((min - START_H * 60) / 60) * HOUR_H
}

function pxToTime(y: number): string {
  const min = Math.round((y / HOUR_H) * 60 + START_H * 60)
  const clamped = Math.max(START_H * 60, Math.min(END_H * 60 - 30, min))
  const h = Math.floor(clamped / 60)
  const m = Math.round((clamped % 60) / 15) * 15
  return `${String(h).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}

function fmt12(t: string): string {
  if (!t) return ''
  const [h, m] = t.split(':').map(Number)
  const suffix = h >= 12 ? 'pm' : 'am'
  const hh = h % 12 || 12
  return m === 0 ? `${hh}${suffix}` : `${hh}:${String(m).padStart(2, '0')}${suffix}`
}

function fmtDayShort(iso: string) {
  const d = new Date(iso + 'T00:00:00')
  return {
    day: d.toLocaleDateString([], { weekday: 'short' }).toUpperCase(),
    num: d.getDate(),
  }
}

function fmtMonthYear(iso: string) {
  const d = new Date(iso + 'T00:00:00')
  return d.toLocaleDateString([], { month: 'long', year: 'numeric' })
}

function fmtLong(iso: string) {
  const d = new Date(iso + 'T00:00:00')
  return d.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' })
}

function fmtListDate(iso: string) {
  const d = new Date(iso + 'T00:00:00')
  const today = todayISO()
  const tomorrow = addDays(today, 1)
  if (iso === today) return { label: 'Today', sub: d.toLocaleDateString([], { day: 'numeric', month: 'short' }) }
  if (iso === tomorrow) return { label: 'Tomorrow', sub: d.toLocaleDateString([], { day: 'numeric', month: 'short' }) }
  return {
    label: d.toLocaleDateString([], { weekday: 'short' }),
    sub: d.toLocaleDateString([], { day: 'numeric', month: 'short' }),
  }
}

function nowY(): number {
  const now = new Date()
  return minToY(now.getHours() * 60 + now.getMinutes())
}

// ─── shared seg button ────────────────────────────────────────────────────────
function SegBtn({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        height: 34,
        flex: 1,
        borderRadius: 12,
        border: active ? '1px solid rgba(158,255,87,0.35)' : '1px solid var(--lf-border)',
        background: active ? 'rgba(158,255,87,0.08)' : 'var(--lf-surface)',
        color: active ? 'var(--lf-green)' : 'var(--lf-text3)',
        fontFamily: 'inherit',
        fontSize: 12,
        fontWeight: 700,
        cursor: 'pointer',
        transition: 'all 0.15s',
      }}
    >
      {label}
    </button>
  )
}

// ─── Event block (used in day & week) ────────────────────────────────────────
function EventBlock({
  event,
  style,
  onEdit,
  onDragStart,
  hasConflict = false,
}: {
  event: LFEvent
  style: React.CSSProperties
  onEdit: () => void
  onDragStart: (e: React.PointerEvent) => void
  hasConflict?: boolean
}) {
  const color = categoryColor[event.category] || 'var(--lf-purple)'
  const bg    = CAT_BG[event.category]   || 'rgba(174,123,255,0.18)'
  const bdr   = hasConflict ? 'var(--lf-red)' : (CAT_BORDER[event.category] || 'rgba(174,123,255,0.5)')
  const durationMin = event.start && event.end
    ? timeToMin(event.end) - timeToMin(event.start)
    : 60
  const compact = durationMin < 45

  return (
    <div
      onClick={onEdit}
      onPointerDown={onDragStart}
      style={{
        position: 'absolute',
        left: 3,
        right: 3,
        borderRadius: 8,
        background: hasConflict ? 'rgba(255,91,91,0.12)' : bg,
        borderLeft: `3px solid ${bdr}`,
        padding: compact ? '2px 6px' : '5px 8px',
        cursor: 'grab',
        overflow: 'hidden',
        userSelect: 'none',
        zIndex: 2,
        transition: 'opacity 0.1s',
        ...style,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        {hasConflict && (
          <span style={{ fontSize: 9, fontWeight: 800, color: 'var(--lf-red)', background: 'rgba(255,91,91,0.25)', borderRadius: 4, padding: '1px 4px', flexShrink: 0, lineHeight: 1.4 }}>
            !!
          </span>
        )}
        <div style={{ fontSize: 11, fontWeight: 700, color: hasConflict ? 'var(--lf-red)' : color, lineHeight: 1.2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {event.title}
        </div>
      </div>
      {!compact && (
        <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.45)', marginTop: 2 }}>
          {fmt12(event.start)}{event.end ? ` – ${fmt12(event.end)}` : ''}
        </div>
      )}
    </div>
  )
}

// ─── Time grid (shared by Day and Week) ──────────────────────────────────────
function TimeGrid({ children, totalH, onSlotClick }: {
  children: React.ReactNode
  totalH: number
  onSlotClick?: (y: number) => void
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'row', position: 'relative', height: totalH }}>
      {/* Time labels */}
      <div style={{ width: TIME_COL, flexShrink: 0, position: 'relative' }}>
        {HOURS.map((h, i) => (
          <div
            key={h}
            style={{
              position: 'absolute',
              top: i * HOUR_H - 7,
              right: 8,
              fontSize: 10,
              color: 'var(--lf-text3)',
              fontWeight: 600,
              whiteSpace: 'nowrap',
            }}
          >
            {String(h).padStart(2, '0')}:00
          </div>
        ))}
      </div>
      {/* Grid area */}
      <div
        style={{ flex: 1, position: 'relative', borderLeft: '1px solid rgba(255,255,255,0.06)' }}
        onClick={onSlotClick ? e => {
          const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect()
          onSlotClick(e.clientY - rect.top)
        } : undefined}
      >
        {HOURS.map((_, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              top: i * HOUR_H,
              left: 0,
              right: 0,
              borderTop: '1px solid rgba(255,255,255,0.05)',
              pointerEvents: 'none',
            }}
          />
        ))}
        {children}
      </div>
    </div>
  )
}

// ─── Day View ────────────────────────────────────────────────────────────────
function DayView({
  date, events, onEdit, onAddAt, onDrop, conflictIds,
}: {
  date: string
  events: LFEvent[]
  onEdit: (id: string) => void
  onAddAt: (date: string, time: string) => void
  onDrop: (id: string, date: string, newStart: string) => void
  conflictIds: Set<string>
}) {
  const dayEvs = events.filter(e => e.date === date && e.start).sort((a, b) => a.start.localeCompare(b.start))
  const totalH = HOURS.length * HOUR_H
  const isToday = date === todayISO()
  const dragging = useRef<{ id: string; startY: number; origTop: number } | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const handleDragStart = useCallback((ev: React.PointerEvent, id: string, top: number) => {
    ev.preventDefault()
    dragging.current = { id, startY: ev.clientY, origTop: top }
    const el = ev.currentTarget as HTMLElement
    el.setPointerCapture(ev.pointerId)

    const handleMove = (me: PointerEvent) => {
      if (!dragging.current || !containerRef.current) return
      const dy = me.clientY - dragging.current.startY
      const newTop = Math.max(0, Math.min(totalH - 30, dragging.current.origTop + dy))
      const snap = Math.round(newTop / (HOUR_H / 4)) * (HOUR_H / 4)
      el.style.top = snap + 'px'
    }

    const handleUp = (me: PointerEvent) => {
      if (!dragging.current) return
      const dy = me.clientY - dragging.current.startY
      const newTop = Math.max(0, Math.min(totalH - 30, dragging.current.origTop + dy))
      const snap = Math.round(newTop / (HOUR_H / 4)) * (HOUR_H / 4)
      onDrop(dragging.current.id, date, pxToTime(snap))
      dragging.current = null
      el.style.top = ''
      el.releasePointerCapture(me.pointerId)
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerup', handleUp)
    }

    window.addEventListener('pointermove', handleMove)
    window.addEventListener('pointerup', handleUp)
  }, [date, onDrop, totalH])

  return (
    <div ref={containerRef} style={{ overflowY: 'auto', maxHeight: 480, scrollbarWidth: 'none' }}>
      <TimeGrid totalH={totalH} onSlotClick={y => onAddAt(date, pxToTime(y))}>
        {/* Now line */}
        {isToday && (
          <div style={{
            position: 'absolute',
            top: nowY(),
            left: 0,
            right: 0,
            height: 2,
            background: 'var(--lf-red)',
            zIndex: 5,
            pointerEvents: 'none',
          }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--lf-red)', position: 'absolute', left: -4, top: -3 }} />
          </div>
        )}
        {/* Events */}
        {dayEvs.map(ev => {
          const top = minToY(timeToMin(ev.start))
          const endMin = ev.end ? timeToMin(ev.end) : timeToMin(ev.start) + 60
          const height = Math.max((endMin - timeToMin(ev.start)) / 60 * HOUR_H - 2, 28)
          return (
            <EventBlock
              key={ev.id}
              event={ev}
              style={{ top, height }}
              onEdit={() => onEdit(ev.id)}
              onDragStart={e => handleDragStart(e, ev.id, top)}
              hasConflict={conflictIds.has(ev.id)}
            />
          )
        })}
      </TimeGrid>
    </div>
  )
}

// ─── Week View ────────────────────────────────────────────────────────────────
function WeekView({
  weekDates, events, onEdit, onAddAt, onDrop, onDayClick, conflictIds,
}: {
  weekDates: string[]
  events: LFEvent[]
  onEdit: (id: string) => void
  onAddAt: (date: string, time: string) => void
  onDrop: (id: string, date: string, newStart: string) => void
  onDayClick: (date: string) => void
  conflictIds: Set<string>
}) {
  const today = todayISO()
  const totalH = HOURS.length * HOUR_H

  return (
    <div>
      {/* Day header row */}
      <div style={{ display: 'flex', paddingLeft: TIME_COL, marginBottom: 6, gap: 2 }}>
        {weekDates.map(d => {
          const { day, num } = fmtDayShort(d)
          const isToday = d === today
          return (
            <div
              key={d}
              onClick={() => onDayClick(d)}
              style={{
                flex: 1,
                textAlign: 'center',
                cursor: 'pointer',
                paddingBottom: 6,
              }}
            >
              <div style={{ fontSize: 10, fontWeight: 700, color: isToday ? 'var(--lf-green)' : 'var(--lf-text3)', letterSpacing: '0.06em', marginBottom: 4 }}>
                {day}
              </div>
              <div style={{
                width: 28, height: 28, borderRadius: '50%',
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                background: isToday ? 'var(--lf-green)' : 'transparent',
                color: isToday ? '#071500' : 'var(--lf-text)',
                fontSize: 13, fontWeight: 800,
              }}>
                {num}
              </div>
            </div>
          )
        })}
      </div>

      {/* Time grid + columns */}
      <div style={{ overflowY: 'auto', maxHeight: 460, scrollbarWidth: 'none' }}>
        <div style={{ display: 'flex', height: totalH }}>
          {/* Time labels */}
          <div style={{ width: TIME_COL, flexShrink: 0, position: 'relative' }}>
            {HOURS.map((h, i) => (
              <div key={h} style={{
                position: 'absolute', top: i * HOUR_H - 7, right: 8,
                fontSize: 10, color: 'var(--lf-text3)', fontWeight: 600, whiteSpace: 'nowrap',
              }}>
                {String(h).padStart(2, '0')}:00
              </div>
            ))}
          </div>

          {/* Day columns */}
          {weekDates.map(date => {
            const dayEvs = events.filter(e => e.date === date && e.start)
            const isToday = date === today

            return (
              <div
                key={date}
                style={{
                  flex: 1,
                  position: 'relative',
                  borderLeft: '1px solid rgba(255,255,255,0.05)',
                  background: isToday ? 'rgba(158,255,87,0.025)' : 'transparent',
                }}
                onClick={e => {
                  const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect()
                  onAddAt(date, pxToTime(e.clientY - rect.top))
                }}
              >
                {/* Hour lines */}
                {HOURS.map((_, i) => (
                  <div key={i} style={{
                    position: 'absolute', top: i * HOUR_H, left: 0, right: 0,
                    borderTop: '1px solid rgba(255,255,255,0.04)', pointerEvents: 'none',
                  }} />
                ))}

                {/* Now line */}
                {isToday && (
                  <div style={{
                    position: 'absolute', top: nowY(), left: 0, right: 0,
                    height: 2, background: 'var(--lf-red)', zIndex: 5, pointerEvents: 'none',
                  }}>
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--lf-red)', position: 'absolute', left: -3, top: -2 }} />
                  </div>
                )}

                {/* Events */}
                {dayEvs.map(ev => {
                  const top = minToY(timeToMin(ev.start))
                  const endMin = ev.end ? timeToMin(ev.end) : timeToMin(ev.start) + 60
                  const height = Math.max((endMin - timeToMin(ev.start)) / 60 * HOUR_H - 2, 22)
                  const clash = conflictIds.has(ev.id)
                  const color = clash ? 'var(--lf-red)' : (categoryColor[ev.category] || 'var(--lf-purple)')
                  const bg = clash ? 'rgba(255,91,91,0.12)' : (CAT_BG[ev.category] || 'rgba(174,123,255,0.18)')
                  const bdr = clash ? 'var(--lf-red)' : (CAT_BORDER[ev.category] || 'rgba(174,123,255,0.5)')
                  const compact = height < 38

                  return (
                    <div
                      key={ev.id}
                      onClick={e => { e.stopPropagation(); onEdit(ev.id) }}
                      style={{
                        position: 'absolute', top, left: 2, right: 2, height,
                        borderRadius: 6, background: bg,
                        borderLeft: `2px solid ${bdr}`,
                        padding: compact ? '1px 4px' : '3px 5px',
                        cursor: 'pointer', overflow: 'hidden', zIndex: 2,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                        {clash && <span style={{ fontSize: 8, fontWeight: 800, color: 'var(--lf-red)', background: 'rgba(255,91,91,0.25)', borderRadius: 3, padding: '1px 3px', flexShrink: 0, lineHeight: 1.4 }}>!!</span>}
                        <div style={{ fontSize: 10, fontWeight: 700, color, lineHeight: 1.2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {ev.title}
                        </div>
                      </div>
                      {!compact && (
                        <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.4)', marginTop: 1 }}>
                          {fmt12(ev.start)}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// ─── Month View ───────────────────────────────────────────────────────────────
function MonthView({
  cursor, events, onDayClick, onEdit,
}: {
  cursor: string
  events: LFEvent[]
  onDayClick: (date: string) => void
  onEdit: (id: string) => void
}) {
  const today = todayISO()
  const d = new Date(cursor + 'T00:00:00')
  const year = d.getFullYear()
  const month = d.getMonth()
  const firstDay = new Date(year, month, 1)
  // Mon-first offset
  const offset = (firstDay.getDay() + 6) % 7
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells: Array<string | null> = [
    ...Array(offset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => {
      const dd = new Date(year, month, i + 1)
      return dd.toISOString().split('T')[0]
    }),
  ]
  // Pad to complete last row
  while (cells.length % 7 !== 0) cells.push(null)
  const WDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

  return (
    <div>
      {/* Weekday headers */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 2, marginBottom: 4 }}>
        {WDAYS.map((wd, i) => (
          <div key={i} style={{ textAlign: 'center', fontSize: 10, fontWeight: 700, color: 'var(--lf-text3)', padding: '4px 0' }}>
            {wd}
          </div>
        ))}
      </div>

      {/* Day cells */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 2 }}>
        {cells.map((iso, idx) => {
          if (!iso) return <div key={idx} style={{ minHeight: 64, borderRadius: 8, background: 'rgba(255,255,255,0.015)', opacity: 0.3 }} />
          const dayEvs = events.filter(e => e.date === iso)
          const isToday = iso === today
          const isCurrentMonth = new Date(iso + 'T00:00:00').getMonth() === month
          const num = new Date(iso + 'T00:00:00').getDate()

          return (
            <div
              key={iso}
              onClick={() => onDayClick(iso)}
              style={{
                minHeight: 64,
                borderRadius: 8,
                border: isToday ? '1.5px solid rgba(158,255,87,0.4)' : '1px solid rgba(255,255,255,0.04)',
                background: isToday ? 'rgba(158,255,87,0.06)' : 'rgba(255,255,255,0.015)',
                padding: '5px 4px 4px',
                cursor: 'pointer',
                opacity: isCurrentMonth ? 1 : 0.4,
              }}
            >
              <div style={{
                fontSize: 11, fontWeight: 800, marginBottom: 3, textAlign: 'center',
                color: isToday ? 'var(--lf-green)' : 'var(--lf-text)',
              }}>
                {num}
              </div>
              {dayEvs.slice(0, 3).map(ev => (
                <div
                  key={ev.id}
                  onClick={e => { e.stopPropagation(); onEdit(ev.id) }}
                  style={{
                    fontSize: 9, fontWeight: 700, borderRadius: 3, marginBottom: 2,
                    padding: '1px 3px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                    background: CAT_BG[ev.category] || 'rgba(174,123,255,0.18)',
                    color: categoryColor[ev.category] || 'var(--lf-purple)',
                    borderLeft: `2px solid ${CAT_BORDER[ev.category] || 'rgba(174,123,255,0.5)'}`,
                  }}
                >
                  {ev.title}
                </div>
              ))}
              {dayEvs.length > 3 && (
                <div style={{ fontSize: 9, color: 'var(--lf-text3)', paddingLeft: 3 }}>
                  +{dayEvs.length - 3}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ─── List View ────────────────────────────────────────────────────────────────
function ListView({
  events, onEdit,
}: {
  events: LFEvent[]
  onEdit: (id: string) => void
}) {
  const today = todayISO()
  const upcoming = [...events]
    .filter(e => e.date >= today)
    .sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start))

  // Group by date
  const groups: Record<string, LFEvent[]> = {}
  for (const ev of upcoming) {
    if (!groups[ev.date]) groups[ev.date] = []
    groups[ev.date].push(ev)
  }

  if (upcoming.length === 0) {
    return (
      <div style={{ color: 'var(--lf-text3)', fontSize: 13, padding: '12px 0', textAlign: 'center' }}>
        No upcoming events.
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
      {Object.entries(groups).map(([date, dayEvs]) => {
        const { label, sub } = fmtListDate(date)
        return (
          <div key={date} style={{ display: 'flex', gap: 12, marginBottom: 18 }}>
            {/* Date bubble */}
            <div style={{ width: 44, flexShrink: 0, textAlign: 'center', paddingTop: 2 }}>
              <div style={{ fontSize: 10, fontWeight: 800, color: date === today ? 'var(--lf-green)' : 'var(--lf-text3)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                {label}
              </div>
              <div style={{ fontSize: 18, fontWeight: 800, color: date === today ? 'var(--lf-green)' : 'var(--lf-text)', lineHeight: 1.1 }}>
                {sub.split(' ')[0]}
              </div>
              <div style={{ fontSize: 10, color: 'var(--lf-text3)' }}>
                {sub.split(' ')[1]}
              </div>
            </div>

            {/* Events */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
              {dayEvs.map(ev => {
                const color = categoryColor[ev.category] || 'var(--lf-purple)'
                const bg = CAT_BG[ev.category] || 'rgba(174,123,255,0.18)'
                const bdr = CAT_BORDER[ev.category] || 'rgba(174,123,255,0.5)'
                return (
                  <div
                    key={ev.id}
                    onClick={() => onEdit(ev.id)}
                    style={{
                      borderRadius: 10,
                      background: bg,
                      borderLeft: `3px solid ${bdr}`,
                      padding: '10px 12px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--lf-text)', marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {ev.title}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--lf-text3)' }}>
                        {ev.start ? `${fmt12(ev.start)}${ev.end ? ` – ${fmt12(ev.end)}` : ''}` : 'All day'}
                      </div>
                    </div>
                    <div style={{
                      fontSize: 10, fontWeight: 700, color,
                      background: 'rgba(255,255,255,0.05)',
                      borderRadius: 6, padding: '3px 7px', flexShrink: 0,
                    }}>
                      {ev.category}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ─── Main CalendarScreen ──────────────────────────────────────────────────────
export function CalendarScreen({ onOpenModal }: Props) {
  const { state, saveEvent } = useLifeFlow()
  const [view, setView] = useState<CalView>('week')
  const [cursor, setCursor] = useState(todayISO())

  const today = todayISO()
  const ws = weekStart(new Date(cursor + 'T00:00:00'))
  const weekDates = Array.from({ length: 7 }, (_, i) => addDays(ws.toISOString().split('T')[0], i))

  // Conflict detection
  const allConflicts = detectConflicts(state.events)
  const conflictIds = new Set(allConflicts.flatMap(c => [c.eventA.id, c.eventB.id]))
  // Conflicts visible in the current view window
  const visibleConflicts = view === 'day'
    ? allConflicts.filter(c => c.date === cursor)
    : view === 'week'
      ? allConflicts.filter(c => weekDates.includes(c.date))
      : allConflicts

  // Navigation
  function shift(dir: 1 | -1) {
    if (view === 'day')   setCursor(prev => addDays(prev, dir))
    if (view === 'week')  setCursor(prev => addDays(prev, dir * 7))
    if (view === 'month') {
      const d = new Date(cursor + 'T00:00:00')
      d.setMonth(d.getMonth() + dir)
      setCursor(d.toISOString().split('T')[0])
    }
    if (view === 'list')  setCursor(prev => addDays(prev, dir * 7))
  }

  function navLabel() {
    if (view === 'day')   return fmtLong(cursor)
    if (view === 'week')  return `${fmtMonthYear(weekDates[0])}`
    if (view === 'month') return fmtMonthYear(cursor)
    return 'Upcoming'
  }

  function handleAddAt(date: string, time: string) {
    onOpenModal('event', { date, start: time })
  }

  function handleEdit(id: string) {
    onOpenModal('event', { id })
  }

  function handleDrop(id: string, date: string, newStart: string) {
    const ev = state.events.find(e => e.id === id)
    if (!ev) return
    const durationMin = ev.start && ev.end ? timeToMin(ev.end) - timeToMin(ev.start) : 60
    const newStartMin = timeToMin(newStart)
    const newEndMin = newStartMin + durationMin
    const eh = Math.floor(newEndMin / 60)
    const em = newEndMin % 60
    const newEnd = `${String(eh).padStart(2, '0')}:${String(em).padStart(2, '0')}`
    saveEvent({ id, date, start: newStart, end: newEnd })
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, gap: 10 }}>
        <div>
          <div style={{ fontSize: 12, color: 'var(--lf-text3)', marginBottom: 2 }}>Planner</div>
          <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.03em', color: 'var(--lf-text)' }}>Calendar</div>
        </div>
        <PrimaryBtn onClick={() => onOpenModal('event', { date: cursor })}>+ Add</PrimaryBtn>
      </div>

      {/* View switcher */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
        {(['week', 'day', 'month', 'list'] as CalView[]).map(v => (
          <SegBtn key={v} label={v.charAt(0).toUpperCase() + v.slice(1)} active={view === v} onClick={() => setView(v)} />
        ))}
      </div>

      {/* Conflict banner */}
      {visibleConflicts.length > 0 && (
        <div style={{
          marginBottom: 10,
          borderRadius: 14,
          border: '1px solid rgba(255,91,91,0.28)',
          background: 'rgba(255,91,91,0.08)',
          padding: '10px 14px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: visibleConflicts.length > 0 ? 8 : 0 }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--lf-red)' }}>
              {visibleConflicts.length} scheduling conflict{visibleConflicts.length > 1 ? 's' : ''} detected
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {visibleConflicts.slice(0, 3).map((c, i) => (
              <div key={i} style={{ fontSize: 12, color: 'var(--lf-text2)', lineHeight: 1.4 }}>
                <span style={{ color: 'var(--lf-red)', fontWeight: 700 }}>{c.eventA.title}</span>
                <span style={{ color: 'var(--lf-text3)' }}> overlaps with </span>
                <span style={{ color: 'var(--lf-red)', fontWeight: 700 }}>{c.eventB.title}</span>
                <span style={{ color: 'var(--lf-text3)' }}> — {c.eventA.start}–{c.eventA.end} vs {c.eventB.start}–{c.eventB.end}</span>
              </div>
            ))}
            {visibleConflicts.length > 3 && (
              <div style={{ fontSize: 11, color: 'var(--lf-text3)' }}>+{visibleConflicts.length - 3} more</div>
            )}
          </div>
        </div>
      )}

      {/* Nav row */}
      {view !== 'list' && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
          <button
            type="button"
            onClick={() => shift(-1)}
            style={{
              width: 34, height: 34, borderRadius: 10, border: '1px solid var(--lf-border)',
              background: 'var(--lf-surface)', color: 'var(--lf-text)', cursor: 'pointer',
              display: 'grid', placeItems: 'center', fontSize: 16, fontFamily: 'inherit',
            }}
          >‹</button>
          <div style={{ flex: 1, textAlign: 'center', fontSize: 13, fontWeight: 700, color: 'var(--lf-text)' }}>
            {navLabel()}
          </div>
          <button
            type="button"
            onClick={() => shift(1)}
            style={{
              width: 34, height: 34, borderRadius: 10, border: '1px solid var(--lf-border)',
              background: 'var(--lf-surface)', color: 'var(--lf-text)', cursor: 'pointer',
              display: 'grid', placeItems: 'center', fontSize: 16, fontFamily: 'inherit',
            }}
          >›</button>
          {cursor !== today && (
            <button
              type="button"
              onClick={() => setCursor(today)}
              style={{
                height: 34, padding: '0 10px', borderRadius: 10, border: '1px solid rgba(158,255,87,0.3)',
                background: 'rgba(158,255,87,0.08)', color: 'var(--lf-green)', cursor: 'pointer',
                fontSize: 11, fontWeight: 700, fontFamily: 'inherit',
              }}
            >Today</button>
          )}
        </div>
      )}

      {/* Calendar card */}
      <div style={{
        background: 'linear-gradient(180deg, rgba(255,255,255,0.03), rgba(255,255,255,0.015))',
        border: '1px solid var(--lf-border)',
        borderRadius: 22,
        padding: view === 'month' ? 12 : '12px 12px 0',
        boxShadow: '0 10px 30px rgba(0,0,0,0.35)',
        overflow: 'hidden',
      }}>
        {view === 'week' && (
          <WeekView
            weekDates={weekDates}
            events={state.events}
            onEdit={handleEdit}
            onAddAt={handleAddAt}
            onDrop={handleDrop}
            onDayClick={d => { setCursor(d); setView('day') }}
            conflictIds={conflictIds}
          />
        )}
        {view === 'day' && (
          <DayView
            date={cursor}
            events={state.events}
            onEdit={handleEdit}
            onAddAt={handleAddAt}
            onDrop={handleDrop}
            conflictIds={conflictIds}
          />
        )}
        {view === 'month' && (
          <MonthView
            cursor={cursor}
            events={state.events}
            onDayClick={d => { setCursor(d); setView('day') }}
            onEdit={handleEdit}
          />
        )}
        {view === 'list' && (
          <div style={{ padding: '0 0 12px' }}>
            <ListView events={state.events} onEdit={handleEdit} />
          </div>
        )}
      </div>
    </div>
  )
}

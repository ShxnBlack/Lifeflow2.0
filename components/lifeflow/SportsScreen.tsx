'use client'

import { useState } from 'react'
import { useLifeFlow } from '@/lib/lifeflow-context'
import { formatLongDate, formatTime, weekStart, addDays } from '@/lib/lifeflow-utils'
import {
  LFCard, LFCardTitleRow, LFCardTitle, Tiny, Chip, StatCard,
  LFRow, MainLine, SubLine, ScreenHeader, PrimaryBtn, PriorityBadge,
} from './ui'
import type { ModalType } from './modals'

interface Props {
  onOpenModal: (type: ModalType, payload?: Record<string, string>) => void
}

type SportTab = 'gym' | 'martial'

export function SportsScreen({ onOpenModal }: Props) {
  const { state, update } = useLifeFlow()
  const [tab, setTab] = useState<SportTab>('gym')

  const weekDates = Array.from({ length: 7 }, (_, i) =>
    addDays(weekStart().toISOString().split('T')[0], i)
  )

  const filtered = state.workouts.filter(w => w.area === tab)
  const weekWorkouts = state.workouts.filter(w => weekDates.includes(w.date))
  const weekMins = weekWorkouts.reduce((s, w) => s + w.duration, 0)

  const planned = [...state.events]
    .filter(e => e.category === 'sports')
    .sort((a, b) => (a.date + (a.start || '')).localeCompare(b.date + (b.start || '')))
    .slice(0, 5)

  return (
    <div>
      <ScreenHeader
        eyebrow="Training"
        title="Sports"
        actions={<PrimaryBtn onClick={() => onOpenModal('workout')}>Log</PrimaryBtn>}
      />

      {/* Tabs */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
        {(['gym', 'martial'] as SportTab[]).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              height: 40, borderRadius: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', fontSize: 13,
              border: `1px solid ${tab === t ? 'rgba(90,168,255,0.28)' : 'var(--lf-border)'}`,
              background: tab === t ? 'rgba(90,168,255,0.06)' : 'var(--lf-surface)',
              color: tab === t ? 'var(--lf-text)' : 'var(--lf-text2)',
            }}
          >
            {t === 'gym' ? 'Gym' : 'Martial Arts'}
          </button>
        ))}
      </div>

      {/* Log */}
      <LFCard>
        <LFCardTitleRow>
          <LFCardTitle>Training Log</LFCardTitle>
          <Tiny>{filtered.length} session{filtered.length === 1 ? '' : 's'}</Tiny>
        </LFCardTitleRow>
        {filtered.length === 0 ? (
          <div style={{ color: 'var(--lf-text3)', fontSize: 13, padding: '6px 0' }}>No sessions for this section yet.</div>
        ) : (
          <div className="flex flex-col">
            {filtered.map((w, i) => (
              <LFRow
                key={w.id}
                last={i === filtered.length - 1}
                left={
                  <div className="min-w-0">
                    <MainLine>{w.sport}</MainLine>
                    <SubLine>{formatLongDate(w.date)} • {w.duration}m • {w.intensity}</SubLine>
                  </div>
                }
                right={
                  <Chip color={tab === 'gym' ? 'var(--lf-green)' : 'var(--lf-blue)'}>
                    {tab === 'gym' ? 'Gym' : 'Martial'}
                  </Chip>
                }
              />
            ))}
          </div>
        )}
      </LFCard>

      {/* Progress */}
      <LFCard>
        <LFCardTitleRow>
          <LFCardTitle>Progress</LFCardTitle>
          <Tiny>This week</Tiny>
        </LFCardTitleRow>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <StatCard label="Sessions" value={weekWorkouts.length} color="var(--lf-green)" />
          <StatCard label="Minutes" value={weekMins} color="var(--lf-text)" />
        </div>
      </LFCard>

      {/* Training plan */}
      <LFCard>
        <LFCardTitleRow>
          <LFCardTitle>Training Plan</LFCardTitle>
          <Tiny>Calendar linked</Tiny>
        </LFCardTitleRow>
        {planned.length === 0 ? (
          <div style={{ color: 'var(--lf-text3)', fontSize: 13, padding: '6px 0' }}>No training plans yet.</div>
        ) : (
          <div className="flex flex-col">
            {planned.map((p, i) => (
              <LFRow
                key={p.id}
                last={i === planned.length - 1}
                left={
                  <div className="min-w-0">
                    <MainLine>{p.title}</MainLine>
                    <SubLine>
                      {formatLongDate(p.date)} • {formatTime(p.start)}
                      {p.linkedTaskId ? ' • Linked task' : ''}
                    </SubLine>
                  </div>
                }
                right={<PriorityBadge priority={p.priority} />}
              />
            ))}
          </div>
        )}
      </LFCard>

      {/* Notes */}
      <LFCard>
        <LFCardTitleRow>
          <LFCardTitle>Notes</LFCardTitle>
          <Tiny>Quick reference</Tiny>
        </LFCardTitleRow>
        <textarea
          defaultValue={state.settings.sportsNotes || ''}
          onChange={e => update({ ...state, settings: { ...state.settings, sportsNotes: e.target.value } })}
          placeholder="Technique notes, class reminders, things to improve..."
          style={{
            width: '100%', minHeight: 88, padding: '10px 12px', borderRadius: 14, resize: 'vertical',
            border: '1px solid var(--lf-border)', background: 'var(--lf-surface)', color: 'var(--lf-text)',
            fontFamily: 'inherit', fontSize: 14, outline: 'none',
          }}
        />
      </LFCard>
    </div>
  )
}

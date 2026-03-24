'use client'

import { useState, useRef, type ReactNode } from 'react'
import { useLifeFlow } from '@/lib/lifeflow-context'
import {
  Field, Inline2, ModalActions, LFInput, LFSelect, LFTextarea,
  PrimaryBtn, GhostBtn, DangerBtn,
} from './ui'
import { todayISO, uid, formatDate } from '@/lib/lifeflow-utils'
import type { LFEvent, LFTask, LFLecture, LFMoodEntry } from '@/lib/lifeflow-types'

export type ModalType =
  | 'event' | 'task' | 'module' | 'lecture' | 'study'
  | 'workout' | 'habit' | 'supplement' | 'mood' | 'meal'
  | 'shop' | 'review' | 'modulePicker' | 'email' | null

interface ModalProps {
  type: ModalType
  payload?: Record<string, string>
  onClose: () => void
}

// ─────────────────────────────────────────────────────────────────────────────
// Shell
// ─────────────────────────────────────────────────────────────────────────────

function ModalShell({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex justify-between items-center mb-1">
        <div className="text-xl font-extrabold" style={{ color: 'var(--lf-text)' }}>{title}</div>
        <button
          type="button"
          onClick={onClose}
          className="w-10 h-10 rounded-[14px] grid place-items-center cursor-pointer text-lg"
          style={{ border: '1px solid var(--lf-border)', background: 'var(--lf-surface)', color: 'var(--lf-text)', fontFamily: 'inherit' }}
        >
          ×
        </button>
      </div>
      {children}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Event Form
// ─────────────────────────────────────────────────────────────────────────────

function EventForm({ eventId, onClose }: { eventId?: string; onClose: () => void }) {
  const { state, saveEvent, deleteEvent } = useLifeFlow()
  const existing = eventId ? state.events.find(e => e.id === eventId) : null

  const titleRef = useRef<HTMLInputElement>(null)
  const dateRef = useRef<HTMLInputElement>(null)
  const catRef = useRef<HTMLSelectElement>(null)
  const startRef = useRef<HTMLInputElement>(null)
  const endRef = useRef<HTMLInputElement>(null)
  const prioRef = useRef<HTMLSelectElement>(null)
  const flaggedRef = useRef<HTMLSelectElement>(null)
  const linkedRef = useRef<HTMLSelectElement>(null)
  const notesRef = useRef<HTMLTextAreaElement>(null)
  const recurrenceRef = useRef<HTMLSelectElement>(null)

  const handleSave = () => {
    const data: Partial<LFEvent> = {
      id: existing?.id,
      title: titleRef.current?.value || 'Untitled Event',
      date: dateRef.current?.value || todayISO(),
      start: startRef.current?.value || '',
      end: endRef.current?.value || '',
      category: (catRef.current?.value as LFEvent['category']) || 'custom',
      linkedTaskId: linkedRef.current?.value || null,
      moduleId: existing?.moduleId || null,
      priority: (prioRef.current?.value as LFEvent['priority']) || 'medium',
      flagged: flaggedRef.current?.value === 'true',
      notes: notesRef.current?.value.trim() || '',
      recurrence: (recurrenceRef.current?.value as LFEvent['recurrence']) || 'none',
    }
    saveEvent(data)
    onClose()
  }

  return (
    <ModalShell title={existing ? 'Edit Event' : 'Add Event'} onClose={onClose}>
      <Field label="Title">
        <LFInput ref={titleRef} defaultValue={existing?.title || ''} placeholder="Lecture, training, meal prep..." />
      </Field>
      <Inline2>
        <Field label="Date">
          <LFInput ref={dateRef} type="date" defaultValue={existing?.date || todayISO()} />
        </Field>
        <Field label="Category">
          <LFSelect ref={catRef} defaultValue={existing?.category || 'custom'}>
            <option value="university">University</option>
            <option value="sports">Sports</option>
            <option value="meals">Meals</option>
            <option value="lifestyle">Lifestyle</option>
            <option value="custom">Custom</option>
          </LFSelect>
        </Field>
      </Inline2>
      <Inline2>
        <Field label="Start">
          <LFInput ref={startRef} type="time" defaultValue={existing?.start || '10:00'} />
        </Field>
        <Field label="End">
          <LFInput ref={endRef} type="time" defaultValue={existing?.end || '11:00'} />
        </Field>
      </Inline2>
      <Inline2>
        <Field label="Priority">
          <LFSelect ref={prioRef} defaultValue={existing?.priority || 'medium'}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </LFSelect>
        </Field>
        <Field label="Flagged">
          <LFSelect ref={flaggedRef} defaultValue={existing?.flagged ? 'true' : 'false'}>
            <option value="false">No</option>
            <option value="true">Yes</option>
          </LFSelect>
        </Field>
      </Inline2>

      <Inline2>
        <Field label="Repeat">
          <LFSelect ref={recurrenceRef} defaultValue={existing?.recurrence || 'none'}>
            <option value="none">Does not repeat</option>
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="biweekly">Every 2 weeks</option>
            <option value="monthly">Monthly</option>
          </LFSelect>
        </Field>
        <Field label="Linked task">
          <LFSelect ref={linkedRef} defaultValue={existing?.linkedTaskId || ''}>
            <option value="">None</option>
            {state.tasks.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
          </LFSelect>
        </Field>
      </Inline2>
      <Field label="Notes">
        <LFTextarea ref={notesRef} defaultValue={existing?.notes || ''} />
      </Field>
      <ModalActions>
        <GhostBtn onClick={onClose}>Cancel</GhostBtn>
        <PrimaryBtn onClick={handleSave}>{existing ? 'Update Event' : 'Save Event'}</PrimaryBtn>
      </ModalActions>
      {existing && <div className="mt-2"><DangerBtn onClick={() => { deleteEvent(existing.id); onClose() }}>Delete Event</DangerBtn></div>}
    </ModalShell>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Task Form
// ─────────────────────────────────────────────────────────────────────────────

function TaskForm({ taskId, onClose }: { taskId?: string; onClose: () => void }) {
  const { state, saveTask, deleteTask } = useLifeFlow()
  const existing = taskId ? state.tasks.find(t => t.id === taskId) : null

  const titleRef = useRef<HTMLInputElement>(null)
  const dateRef = useRef<HTMLInputElement>(null)
  const catRef = useRef<HTMLSelectElement>(null)
  const prioRef = useRef<HTMLSelectElement>(null)
  const flaggedRef = useRef<HTMLSelectElement>(null)
  const linkedRef = useRef<HTMLSelectElement>(null)

  const handleSave = () => {
    const data: Partial<LFTask> = {
      id: existing?.id,
      title: titleRef.current?.value || 'Untitled Task',
      dueDate: dateRef.current?.value || todayISO(),
      category: (catRef.current?.value as LFTask['category']) || 'university',
      priority: (prioRef.current?.value as LFTask['priority']) || 'medium',
      flagged: flaggedRef.current?.value === 'true',
      completed: existing?.completed || false,
      moduleId: existing?.moduleId || state.selectedModuleId,
      linkedEventId: linkedRef.current?.value || null,
    }
    saveTask(data)
    onClose()
  }

  return (
    <ModalShell title={existing ? 'Edit Task' : 'Add Task'} onClose={onClose}>
      <Field label="Task title">
        <LFInput ref={titleRef} defaultValue={existing?.title || ''} placeholder="Reading, admin, prep..." />
      </Field>
      <Inline2>
        <Field label="Due date">
          <LFInput ref={dateRef} type="date" defaultValue={existing?.dueDate || todayISO()} />
        </Field>
        <Field label="Category">
          <LFSelect ref={catRef} defaultValue={existing?.category || 'university'}>
            <option value="university">University</option>
            <option value="sports">Sports</option>
            <option value="meals">Meals</option>
            <option value="lifestyle">Lifestyle</option>
          </LFSelect>
        </Field>
      </Inline2>
      <Inline2>
        <Field label="Priority">
          <LFSelect ref={prioRef} defaultValue={existing?.priority || 'medium'}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </LFSelect>
        </Field>
        <Field label="Flagged">
          <LFSelect ref={flaggedRef} defaultValue={existing?.flagged ? 'true' : 'false'}>
            <option value="false">No</option>
            <option value="true">Yes</option>
          </LFSelect>
        </Field>
      </Inline2>
      <Field label="Linked event">
        <LFSelect ref={linkedRef} defaultValue={existing?.linkedEventId || ''}>
          <option value="">None</option>
          {state.events.map(e => <option key={e.id} value={e.id}>{e.title} • {formatDate(e.date)}</option>)}
        </LFSelect>
      </Field>
      <ModalActions>
        <GhostBtn onClick={onClose}>Cancel</GhostBtn>
        <PrimaryBtn onClick={handleSave}>{existing ? 'Update Task' : 'Save Task'}</PrimaryBtn>
      </ModalActions>
      {existing && <div className="mt-2"><DangerBtn onClick={() => { deleteTask(existing.id); onClose() }}>Delete Task</DangerBtn></div>}
    </ModalShell>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Module Form
// ─────────────────────────────────────────────────────────────────────────────

function ModuleForm({ onClose }: { onClose: () => void }) {
  const { state, update } = useLifeFlow()
  const nameRef = useRef<HTMLInputElement>(null)
  const colorRef = useRef<HTMLSelectElement>(null)
  const handleSave = () => {
    const mod = { id: uid('mod'), name: nameRef.current?.value || 'New Module', color: colorRef.current?.value || 'var(--lf-blue)' }
    update({ ...state, modules: [...state.modules, mod], selectedModuleId: mod.id })
    onClose()
  }
  return (
    <ModalShell title="Add Module" onClose={onClose}>
      <Field label="Module name">
        <LFInput ref={nameRef} placeholder="Land Law, EU Law..." />
      </Field>
      <Field label="Colour">
        <LFSelect ref={colorRef} defaultValue="var(--lf-blue)">
          <option value="var(--lf-blue)">Blue</option>
          <option value="var(--lf-purple)">Purple</option>
          <option value="var(--lf-green)">Green</option>
          <option value="var(--lf-orange)">Orange</option>
          <option value="var(--lf-teal)">Teal</option>
        </LFSelect>
      </Field>
      <ModalActions>
        <GhostBtn onClick={onClose}>Cancel</GhostBtn>
        <PrimaryBtn onClick={handleSave}>Save Module</PrimaryBtn>
      </ModalActions>
    </ModalShell>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Module Picker
// ─────────────────────────────────────────────────────────────────────────────

function ModulePickerForm({ onClose }: { onClose: () => void }) {
  const { state, update } = useLifeFlow()
  const [showCreate, setShowCreate] = useState(false)

  if (showCreate) return <ModuleForm onClose={onClose} />

  return (
    <ModalShell title="Select Module" onClose={onClose}>
      {state.modules.map(m => (
        <button
          key={m.id}
          type="button"
          onClick={() => { update({ ...state, selectedModuleId: m.id }); onClose() }}
          className="w-full h-[42px] px-3.5 rounded-[14px] font-bold cursor-pointer text-sm flex items-center justify-between mb-2"
          style={{ border: '1px solid var(--lf-border)', background: 'var(--lf-surface)', color: 'var(--lf-text)', fontFamily: 'inherit' }}
        >
          <span>{m.name}</span>
          <span style={{ color: m.color }}>●</span>
        </button>
      ))}
      <PrimaryBtn onClick={() => setShowCreate(true)} className="w-full">Add Module</PrimaryBtn>
    </ModalShell>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Lecture Form
// ─────────────────────────────────────────────────────────────────────────────

function LectureForm({ lectureId, onClose }: { lectureId?: string; onClose: () => void }) {
  const { state, update } = useLifeFlow()
  const existing = lectureId ? state.lectures.find(l => l.id === lectureId) : null

  const moduleRef = useRef<HTMLSelectElement>(null)
  const topicRef = useRef<HTMLInputElement>(null)
  const dateRef = useRef<HTMLInputElement>(null)
  const typeRef = useRef<HTMLSelectElement>(null)
  const startRef = useRef<HTMLInputElement>(null)
  const endRef = useRef<HTMLInputElement>(null)

  const handleSave = () => {
    const moduleId = moduleRef.current?.value || null
    const topic = topicRef.current?.value || 'New Lecture'
    const date = dateRef.current?.value || todayISO()
    const type = (typeRef.current?.value as LFLecture['type']) || 'Lecture'
    const start = startRef.current?.value || '10:00'
    const end = endRef.current?.value || '11:30'

    let lectures = [...state.lectures]
    let events = [...state.events]

    if (existing) {
      lectures = lectures.map(l => l.id === existing.id ? { ...l, moduleId, topic, date, type, start, end } : l)
      const matchingEvent = events.find(e => e.notes === `Lecture:${existing.id}`)
      if (matchingEvent) {
        events = events.map(e => e.id === matchingEvent.id ? { ...e, title: topic, date, start, end, category: 'university' as const, moduleId } : e)
      }
    } else {
      const lecId = uid('lec')
      lectures.unshift({ id: lecId, moduleId, topic, date, type, start, end })
      events.unshift({ id: uid('ev'), title: topic, date, start, end, category: 'university', linkedTaskId: null, moduleId, priority: 'medium', flagged: false, notes: `Lecture:${lecId}` })
    }

    update({ ...state, lectures, events })
    onClose()
  }

  const handleDelete = () => {
    if (!existing) return
    update({
      ...state,
      lectures: state.lectures.filter(l => l.id !== existing.id),
      events: state.events.filter(e => e.notes !== `Lecture:${existing.id}`),
    })
    onClose()
  }

  return (
    <ModalShell title={existing ? 'Edit Lecture' : 'Add Lecture'} onClose={onClose}>
      <Field label="Module">
        <LFSelect ref={moduleRef} defaultValue={existing?.moduleId || state.selectedModuleId || ''}>
          {state.modules.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
        </LFSelect>
      </Field>
      <Field label="Topic">
        <LFInput ref={topicRef} defaultValue={existing?.topic || ''} placeholder="Lecture topic" />
      </Field>
      <Inline2>
        <Field label="Date">
          <LFInput ref={dateRef} type="date" defaultValue={existing?.date || todayISO()} />
        </Field>
        <Field label="Type">
          <LFSelect ref={typeRef} defaultValue={existing?.type || 'Lecture'}>
            <option>Lecture</option>
            <option>Seminar</option>
            <option>Workshop</option>
          </LFSelect>
        </Field>
      </Inline2>
      <Inline2>
        <Field label="Start">
          <LFInput ref={startRef} type="time" defaultValue={existing?.start || '10:00'} />
        </Field>
        <Field label="End">
          <LFInput ref={endRef} type="time" defaultValue={existing?.end || '11:30'} />
        </Field>
      </Inline2>
      <ModalActions>
        <GhostBtn onClick={onClose}>Cancel</GhostBtn>
        <PrimaryBtn onClick={handleSave}>{existing ? 'Update Lecture' : 'Save Lecture'}</PrimaryBtn>
      </ModalActions>
      {existing && <div className="mt-2"><DangerBtn onClick={handleDelete}>Delete Lecture</DangerBtn></div>}
    </ModalShell>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Study Session
// ─────────────────────────────────────────────────────────────────────────────

function StudyForm({ onClose }: { onClose: () => void }) {
  const { state, update } = useLifeFlow()
  const moduleRef = useRef<HTMLSelectElement>(null)
  const dateRef = useRef<HTMLInputElement>(null)
  const durationRef = useRef<HTMLInputElement>(null)
  const typeRef = useRef<HTMLSelectElement>(null)
  const focusRef = useRef<HTMLInputElement>(null)
  const notesRef = useRef<HTMLTextAreaElement>(null)

  const handleSave = () => {
    const moduleId = moduleRef.current?.value || null
    const date = dateRef.current?.value || todayISO()
    const duration = Number(durationRef.current?.value || 0)
    const type = typeRef.current?.value || 'Reading'
    update({
      ...state,
      studySessions: [{ id: uid('study'), moduleId, date, duration, type, focus: Number(focusRef.current?.value || 0), notes: notesRef.current?.value.trim() || '' }, ...state.studySessions],
      events: [{ id: uid('ev'), title: `${type} Study`, date, start: '13:00', end: '14:00', category: 'university', linkedTaskId: null, moduleId, priority: 'low', flagged: false, notes: 'Auto-created from study log' }, ...state.events],
    })
    onClose()
  }

  return (
    <ModalShell title="Log Study Session" onClose={onClose}>
      <Field label="Module">
        <LFSelect ref={moduleRef} defaultValue={state.selectedModuleId || ''}>
          {state.modules.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
        </LFSelect>
      </Field>
      <Inline2>
        <Field label="Date"><LFInput ref={dateRef} type="date" defaultValue={todayISO()} /></Field>
        <Field label="Duration (mins)"><LFInput ref={durationRef} type="number" defaultValue="60" /></Field>
      </Inline2>
      <Inline2>
        <Field label="Type">
          <LFSelect ref={typeRef}>
            <option>Reading</option><option>Lecture review</option><option>Note-making</option>
            <option>Problem question</option><option>Revision</option>
          </LFSelect>
        </Field>
        <Field label="Focus /10"><LFInput ref={focusRef} type="number" defaultValue="8" min="1" max="10" /></Field>
      </Inline2>
      <Field label="Notes"><LFTextarea ref={notesRef} /></Field>
      <ModalActions>
        <GhostBtn onClick={onClose}>Cancel</GhostBtn>
        <PrimaryBtn onClick={handleSave}>Save Study</PrimaryBtn>
      </ModalActions>
    </ModalShell>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Workout Form
// ─────────────────────────────────────────────────────────────────────────────

function WorkoutForm({ onClose }: { onClose: () => void }) {
  const { state, update } = useLifeFlow()
  const areaRef = useRef<HTMLSelectElement>(null)
  const typeRef = useRef<HTMLInputElement>(null)
  const dateRef = useRef<HTMLInputElement>(null)
  const durationRef = useRef<HTMLInputElement>(null)
  const intensityRef = useRef<HTMLSelectElement>(null)
  const notesRef = useRef<HTMLTextAreaElement>(null)

  const handleSave = () => {
    const area = (areaRef.current?.value as 'gym' | 'martial') || 'gym'
    const sport = typeRef.current?.value || 'Workout'
    const date = dateRef.current?.value || todayISO()
    const duration = Number(durationRef.current?.value || 0)
    const intensity = (intensityRef.current?.value as 'Low' | 'Medium' | 'High') || 'Medium'
    update({
      ...state,
      workouts: [{ id: uid('wo'), area, sport, date, duration, intensity, notes: notesRef.current?.value.trim() || '' }, ...state.workouts],
      events: [{ id: uid('ev'), title: sport, date, start: '18:00', end: '19:00', category: 'sports', linkedTaskId: null, moduleId: null, priority: 'medium', flagged: false, notes: 'Auto-created from workout log' }, ...state.events],
    })
    onClose()
  }

  return (
    <ModalShell title="Log Workout" onClose={onClose}>
      <Inline2>
        <Field label="Area">
          <LFSelect ref={areaRef} defaultValue="gym">
            <option value="gym">Gym</option>
            <option value="martial">Martial Arts</option>
          </LFSelect>
        </Field>
        <Field label="Type"><LFInput ref={typeRef} placeholder="BJJ, Kickboxing, Push Day..." /></Field>
      </Inline2>
      <Inline2>
        <Field label="Date"><LFInput ref={dateRef} type="date" defaultValue={todayISO()} /></Field>
        <Field label="Duration (mins)"><LFInput ref={durationRef} type="number" defaultValue="60" /></Field>
      </Inline2>
      <Field label="Intensity">
        <LFSelect ref={intensityRef} defaultValue="Medium">
          <option>Low</option><option>Medium</option><option>High</option>
        </LFSelect>
      </Field>
      <Field label="Notes"><LFTextarea ref={notesRef} /></Field>
      <ModalActions>
        <GhostBtn onClick={onClose}>Cancel</GhostBtn>
        <PrimaryBtn onClick={handleSave}>Save Workout</PrimaryBtn>
      </ModalActions>
    </ModalShell>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Habit / Supplement / Mood / Meal / Shop
// ─────────────────────────────────────────────────────────────────────────────

function HabitForm({ onClose }: { onClose: () => void }) {
  const { state, update } = useLifeFlow()
  const nameRef = useRef<HTMLInputElement>(null)
  return (
    <ModalShell title="Add Habit" onClose={onClose}>
      <Field label="Habit name"><LFInput ref={nameRef} placeholder="Reading, run, stretch..." /></Field>
      <ModalActions>
        <GhostBtn onClick={onClose}>Cancel</GhostBtn>
        <PrimaryBtn onClick={() => { update({ ...state, habits: [...state.habits, { id: uid('hab'), name: nameRef.current?.value || 'New Habit', streak: 0, completedToday: false }] }); onClose() }}>Save Habit</PrimaryBtn>
      </ModalActions>
    </ModalShell>
  )
}

function SupplementForm({ supplementId, onClose }: { supplementId?: string; onClose: () => void }) {
  const { state, update } = useLifeFlow()
  const existing = supplementId ? state.supplements.find(s => s.id === supplementId) : null
  const nameRef = useRef<HTMLInputElement>(null)
  const timingRef = useRef<HTMLSelectElement>(null)
  const amountRef = useRef<HTMLInputElement>(null)
  const unitRef = useRef<HTMLSelectElement>(null)

  const handleSave = () => {
    const name = nameRef.current?.value || 'New Supplement'
    const timing = (timingRef.current?.value as 'morning' | 'midday' | 'evening') || 'morning'
    const amount = amountRef.current?.value || ''
    const unit = (unitRef.current?.value as import('@/lib/lifeflow-types').LFSupplementUnit) || 'g'
    if (existing) {
      update({ ...state, supplements: state.supplements.map(s => s.id === existing.id ? { ...s, name, timing, amount, unit } : s) })
    } else {
      update({ ...state, supplements: [...state.supplements, { id: uid('sup'), name, timing, amount, unit, takenToday: false }] })
    }
    onClose()
  }

  return (
    <ModalShell title={existing ? 'Edit Supplement' : 'Add Supplement'} onClose={onClose}>
      <Field label="Supplement name">
        <LFInput ref={nameRef} defaultValue={existing?.name || ''} placeholder="Creatine, Omega-3..." />
      </Field>
      {/* Amount + unit side by side */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <Field label="Amount">
          <LFInput ref={amountRef} defaultValue={existing?.amount || ''} placeholder="5" type="number" min="0" />
        </Field>
        <Field label="Unit">
          <LFSelect ref={unitRef} defaultValue={existing?.unit || 'g'}>
            <option value="g">g</option>
            <option value="mg">mg</option>
            <option value="mcg">mcg</option>
            <option value="ml">ml</option>
            <option value="servings">servings</option>
            <option value="capsules">capsules</option>
            <option value="tablets">tablets</option>
          </LFSelect>
        </Field>
      </div>
      <Field label="When to take it">
        <LFSelect ref={timingRef} defaultValue={existing?.timing || 'morning'}>
          <option value="morning">Morning</option>
          <option value="midday">Midday</option>
          <option value="evening">Evening</option>
        </LFSelect>
      </Field>
      <ModalActions>
        <GhostBtn onClick={onClose}>Cancel</GhostBtn>
        <PrimaryBtn onClick={handleSave}>{existing ? 'Update' : 'Save Supplement'}</PrimaryBtn>
      </ModalActions>
      {existing && (
        <div className="mt-2">
          <DangerBtn onClick={() => { update({ ...state, supplements: state.supplements.filter(s => s.id !== existing.id) }); onClose() }}>Delete</DangerBtn>
        </div>
      )}
    </ModalShell>
  )
}

function MoodForm({ onClose }: { onClose: () => void }) {
  const { state, saveMoodEntry } = useLifeFlow()
  const current = (state.moodHistory || []).find(x => x.date === todayISO()) || state.moodSleep
  const moodRef = useRef<HTMLInputElement>(null)
  const moodNoteRef = useRef<HTMLTextAreaElement>(null)
  const sleepHoursRef = useRef<HTMLInputElement>(null)
  const sleepLabelRef = useRef<HTMLInputElement>(null)

  const handleSave = () => {
    const entry: LFMoodEntry = {
      id: uid('mood'),
      date: todayISO(),
      mood: Number(moodRef.current?.value || 0),
      moodNote: moodNoteRef.current?.value.trim() || '',
      sleepHours: Number(sleepHoursRef.current?.value || 0),
      sleepLabel: sleepLabelRef.current?.value.trim() || '',
    }
    saveMoodEntry(entry)
    onClose()
  }

  return (
    <ModalShell title="Log Mood & Sleep" onClose={onClose}>
      <Field label="Mood (1 to 10)"><LFInput ref={moodRef} type="number" min="1" max="10" defaultValue={String(current.mood)} /></Field>
      <Field label="Mood note"><LFTextarea ref={moodNoteRef} defaultValue={current.moodNote || ''} /></Field>
      <Inline2>
        <Field label="Sleep hours"><LFInput ref={sleepHoursRef} type="number" step="0.1" min="0" max="24" defaultValue={String(current.sleepHours)} /></Field>
        <Field label="Sleep time"><LFInput ref={sleepLabelRef} defaultValue={current.sleepLabel || ''} placeholder="23:00 to 07:00" /></Field>
      </Inline2>
      <ModalActions>
        <GhostBtn onClick={onClose}>Cancel</GhostBtn>
        <PrimaryBtn onClick={handleSave}>Save Entry</PrimaryBtn>
      </ModalActions>
    </ModalShell>
  )
}

function MealForm({ onClose }: { onClose: () => void }) {
  const { state, update } = useLifeFlow()
  const nameRef = useRef<HTMLInputElement>(null)
  const slotRef = useRef<HTMLSelectElement>(null)
  const dateRef = useRef<HTMLInputElement>(null)
  const calRef = useRef<HTMLInputElement>(null)
  const proRef = useRef<HTMLInputElement>(null)

  const handleSave = () => {
    update({
      ...state,
      meals: [{ id: uid('meal'), name: nameRef.current?.value || 'New Meal', slot: (slotRef.current?.value as any) || 'Lunch', calories: Number(calRef.current?.value || 0), protein: Number(proRef.current?.value || 0), date: dateRef.current?.value || todayISO() }, ...state.meals],
    })
    onClose()
  }

  return (
    <ModalShell title="Add Meal" onClose={onClose}>
      <Field label="Meal name"><LFInput ref={nameRef} placeholder="Chicken rice bowl..." /></Field>
      <Inline2>
        <Field label="Slot">
          <LFSelect ref={slotRef} defaultValue="Lunch">
            <option>Breakfast</option><option>Lunch</option><option>Dinner</option><option>Snack</option>
          </LFSelect>
        </Field>
        <Field label="Date"><LFInput ref={dateRef} type="date" defaultValue={todayISO()} /></Field>
      </Inline2>
      <Inline2>
        <Field label="Calories"><LFInput ref={calRef} type="number" defaultValue="500" /></Field>
        <Field label="Protein (g)"><LFInput ref={proRef} type="number" defaultValue="30" /></Field>
      </Inline2>
      <ModalActions>
        <GhostBtn onClick={onClose}>Cancel</GhostBtn>
        <PrimaryBtn onClick={handleSave}>Save Meal</PrimaryBtn>
      </ModalActions>
    </ModalShell>
  )
}

function ShopForm({ onClose }: { onClose: () => void }) {
  const { state, update } = useLifeFlow()
  const nameRef = useRef<HTMLInputElement>(null)
  return (
    <ModalShell title="Add Shopping Item" onClose={onClose}>
      <Field label="Item"><LFInput ref={nameRef} placeholder="Eggs, yoghurt, rice..." /></Field>
      <ModalActions>
        <GhostBtn onClick={onClose}>Cancel</GhostBtn>
        <PrimaryBtn onClick={() => { update({ ...state, shopping: [...state.shopping, { id: uid('shop'), name: nameRef.current?.value || 'New Item', done: false }] }); onClose() }}>Save Item</PrimaryBtn>
      </ModalActions>
    </ModalShell>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Weekly Review
// ─────────────────────────────────────────────────────────────────────────────

function WeeklyReviewModal({ onClose }: { onClose: () => void }) {
  const { state, weekDates } = useLifeFlow()
  const weekTasks = state.tasks.filter(t => weekDates.includes(t.dueDate))
  const completedTasks = weekTasks.filter(t => t.completed).length
  const weekStudy = state.studySessions.filter(s => weekDates.includes(s.date))
  const weekWorkouts = state.workouts.filter(w => weekDates.includes(w.date))
  const flaggedOpen =
    state.tasks.filter(t => t.flagged && !t.completed).length +
    state.events.filter(e => e.flagged && weekDates.includes(e.date)).length

  const items = [
    { label: 'Tasks completed', value: `${completedTasks}/${weekTasks.length}`, color: 'var(--lf-green)' },
    { label: 'Study hours', value: (weekStudy.reduce((s, x) => s + x.duration, 0) / 60).toFixed(1), color: 'var(--lf-blue)' },
    { label: 'Training sessions', value: weekWorkouts.length, color: 'var(--lf-green)' },
    { label: 'Flagged items open', value: flaggedOpen, color: 'var(--lf-orange)' },
  ]

  return (
    <ModalShell title="Weekly Review" onClose={onClose}>
      <div className="grid gap-2.5">
        {items.map(item => (
          <div key={item.label} className="rounded-[16px] p-3" style={{ background: '#101010', border: '1px solid var(--lf-border)' }}>
            <div className="text-xs" style={{ color: 'var(--lf-text3)' }}>{item.label}</div>
            <div className="text-2xl font-extrabold mt-1.5 tracking-tight" style={{ color: item.color }}>{item.value}</div>
          </div>
        ))}
        <PrimaryBtn onClick={onClose} className="w-full">Done</PrimaryBtn>
      </div>
    </ModalShell>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Email Note Form
// ─────────────────────────────────────────────────────────────────────────────

function EmailForm({ emailId, onClose }: { emailId?: string; onClose: () => void }) {
  const { state, saveEmail, deleteEmail } = useLifeFlow()
  const existing = emailId ? (state.emails || []).find(e => e.id === emailId) : null

  const fromRef = useRef<HTMLInputElement>(null)
  const subjectRef = useRef<HTMLInputElement>(null)
  const previewRef = useRef<HTMLTextAreaElement>(null)
  const prioRef = useRef<HTMLSelectElement>(null)
  const dueDateRef = useRef<HTMLInputElement>(null)
  const notesRef = useRef<HTMLTextAreaElement>(null)

  const handleSave = () => {
    saveEmail({
      id: existing?.id,
      from: fromRef.current?.value || '',
      subject: subjectRef.current?.value || 'No subject',
      preview: previewRef.current?.value.trim() || '',
      priority: (prioRef.current?.value as 'low' | 'medium' | 'high') || 'medium',
      dueDate: dueDateRef.current?.value || todayISO(),
      notes: notesRef.current?.value.trim() || '',
    })
    onClose()
  }

  return (
    <ModalShell title={existing ? 'Edit Email Note' : 'Log Email'} onClose={onClose}>
      <Field label="From">
        <LFInput ref={fromRef} defaultValue={existing?.from || ''} placeholder="sender@example.com" />
      </Field>
      <Field label="Subject">
        <LFInput ref={subjectRef} defaultValue={existing?.subject || ''} placeholder="Email subject line" />
      </Field>
      <Field label="Email preview / summary">
        <LFTextarea ref={previewRef} defaultValue={existing?.preview || ''} placeholder="Paste a snippet or write a summary..." />
      </Field>
      <Inline2>
        <Field label="Priority">
          <LFSelect ref={prioRef} defaultValue={existing?.priority || 'medium'}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </LFSelect>
        </Field>
        <Field label="Reply by">
          <LFInput ref={dueDateRef} type="date" defaultValue={existing?.dueDate || todayISO()} />
        </Field>
      </Inline2>
      <Field label="What I need to do">
        <LFTextarea ref={notesRef} defaultValue={existing?.notes || ''} placeholder="Reply with X, attach Y, ask about Z..." />
      </Field>
      <ModalActions>
        <GhostBtn onClick={onClose}>Cancel</GhostBtn>
        <PrimaryBtn onClick={handleSave}>{existing ? 'Update' : 'Save Email'}</PrimaryBtn>
      </ModalActions>
      {existing && (
        <div className="mt-2">
          <DangerBtn onClick={() => { deleteEmail(existing.id); onClose() }}>Delete</DangerBtn>
        </div>
      )}
    </ModalShell>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Backdrop dispatcher
// ─────────────────────────────────────────────────────────────────────────────

export function ModalBackdrop({ type, payload, onClose }: ModalProps) {
  if (!type) return null
  return (
    <div
      onClick={e => { if (e.currentTarget === e.target) onClose() }}
      className="absolute inset-0 z-30 flex items-end"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
    >
      <div
        className="w-full rounded-tl-[26px] rounded-tr-[26px] overflow-y-auto p-4 pb-6"
        style={{ background: '#0d0d0d', border: '1px solid var(--lf-border)', maxHeight: '78vh' }}
      >
        <div className="mx-auto mb-3.5 rounded-full" style={{ width: 46, height: 4, background: 'rgba(255,255,255,0.18)' }} />
        {type === 'event' && <EventForm eventId={payload?.id} onClose={onClose} />}
        {type === 'task' && <TaskForm taskId={payload?.id} onClose={onClose} />}
        {type === 'module' && <ModuleForm onClose={onClose} />}
        {type === 'modulePicker' && <ModulePickerForm onClose={onClose} />}
        {type === 'lecture' && <LectureForm lectureId={payload?.id} onClose={onClose} />}
        {type === 'study' && <StudyForm onClose={onClose} />}
        {type === 'workout' && <WorkoutForm onClose={onClose} />}
        {type === 'habit' && <HabitForm onClose={onClose} />}
        {type === 'supplement' && <SupplementForm supplementId={payload?.id} onClose={onClose} />}
        {type === 'mood' && <MoodForm onClose={onClose} />}
        {type === 'meal' && <MealForm onClose={onClose} />}
        {type === 'shop' && <ShopForm onClose={onClose} />}
        {type === 'review' && <WeeklyReviewModal onClose={onClose} />}
        {type === 'email' && <EmailForm emailId={payload?.id} onClose={onClose} />}
      </div>
    </div>
  )
}

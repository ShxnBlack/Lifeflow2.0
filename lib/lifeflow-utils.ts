import type { LFState } from './lifeflow-types'

export const STORAGE_KEY = 'lifeflow-matte-black-v3-fixed'

export function todayISO(): string {
  return new Date().toISOString().split('T')[0]
}

export function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr + 'T00:00:00')
  d.setDate(d.getDate() + days)
  return d.toISOString().split('T')[0]
}

export function weekStart(date = new Date()): Date {
  const d = new Date(date)
  const day = d.getDay()
  const diff = day === 0 ? -6 : 1 - day
  d.setDate(d.getDate() + diff)
  d.setHours(0, 0, 0, 0)
  return d
}

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString([], { day: 'numeric', month: 'short' })
}

export function formatLongDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' })
}

export function formatShortWeekday(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString([], { weekday: 'short' })
}

export function formatMonthYear(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString([], { month: 'long', year: 'numeric' })
}

export function formatTime(time: string): string {
  return time || 'All day'
}

export function uid(prefix: string): string {
  return prefix + '-' + Math.random().toString(36).slice(2, 9)
}

export const priorityClass: Record<string, string> = {
  high: 'pr-high',
  medium: 'pr-med',
  low: 'pr-low',
}

export const categoryColor: Record<string, string> = {
  university: 'var(--lf-blue)',
  sports: 'var(--lf-green)',
  meals: 'var(--lf-orange)',
  lifestyle: 'var(--lf-teal)',
  task: 'var(--lf-yellow)',
  custom: 'var(--lf-purple)',
}

export function buildStarterData(): LFState {
  const today = todayISO()
  const mods = [
    { id: uid('mod'), name: 'Tort Law', color: 'var(--lf-blue)' },
    { id: uid('mod'), name: 'EU Law', color: 'var(--lf-purple)' },
  ]
  return {
    settings: {
      nutritionTargets: { calories: 2400, protein: 160 },
      sportsNotes:
        'Focus on posture breaking, framing, and cleaner guard retention this week.',
    },
    modules: mods,
    selectedModuleId: mods[0].id,
    events: [
      { id: uid('ev'), title: 'EU Law Lecture', date: today, start: '10:00', end: '11:30', category: 'university', linkedTaskId: null, moduleId: mods[1].id, priority: 'medium', flagged: false, notes: '', recurrence: 'weekly' },
      { id: uid('ev'), title: 'BJJ Session', date: today, start: '17:30', end: '19:00', category: 'sports', linkedTaskId: null, moduleId: null, priority: 'medium', flagged: true, notes: '', recurrence: 'weekly' },
      { id: uid('ev'), title: 'Meal Prep', date: today, start: '20:00', end: '20:45', category: 'meals', linkedTaskId: null, moduleId: null, priority: 'low', flagged: false, notes: '', recurrence: 'none' },
      { id: uid('ev'), title: 'Mentor Session', date: addDays(today, 2), start: '14:00', end: '15:00', category: 'lifestyle', linkedTaskId: null, moduleId: null, priority: 'medium', flagged: true, notes: '', recurrence: 'none' },
      { id: uid('ev'), title: 'Land Law Deadline', date: addDays(today, 4), start: '09:00', end: '10:00', category: 'university', linkedTaskId: null, moduleId: null, priority: 'high', flagged: true, notes: '', recurrence: 'none' },
    ],
    tasks: [
      { id: uid('task'), title: 'Finish Tort reading notes', dueDate: today, category: 'university', priority: 'high', flagged: true, completed: false, moduleId: mods[0].id, linkedEventId: null },
      { id: uid('task'), title: 'Pack gi and gloves', dueDate: today, category: 'sports', priority: 'medium', flagged: false, completed: false, moduleId: null, linkedEventId: null },
      { id: uid('task'), title: 'Buy spinach and chicken', dueDate: today, category: 'meals', priority: 'low', flagged: false, completed: false, moduleId: null, linkedEventId: null },
      { id: uid('task'), title: 'Complete essay plan', dueDate: addDays(today, 4), category: 'university', priority: 'high', flagged: true, completed: false, moduleId: mods[0].id, linkedEventId: null },
    ],
    lectures: [
      { id: uid('lec'), moduleId: mods[0].id, topic: 'Occupiers Liability', date: addDays(today, 1), start: '10:00', end: '11:30', type: 'Lecture' },
      { id: uid('lec'), moduleId: mods[0].id, topic: 'Negligence and Duty', date: addDays(today, 3), start: '14:00', end: '15:00', type: 'Seminar' },
    ],
    studySessions: [
      { id: uid('study'), moduleId: mods[0].id, date: today, duration: 90, type: 'Reading', focus: 8, notes: 'Cases and lecture notes' },
      { id: uid('study'), moduleId: mods[0].id, date: addDays(today, -1), duration: 45, type: 'Problem question', focus: 7, notes: 'Short answer plan' },
    ],
    workouts: [
      { id: uid('wo'), area: 'martial', sport: 'BJJ', date: today, duration: 90, intensity: 'High', notes: 'Drilling + sparring' },
      { id: uid('wo'), area: 'gym', sport: 'Push Day', date: addDays(today, -2), duration: 55, intensity: 'Medium', notes: 'Chest, shoulders, triceps' },
      { id: uid('wo'), area: 'martial', sport: 'Kickboxing', date: addDays(today, 5), duration: 60, intensity: 'Medium', notes: 'Planned session' },
    ],
    habits: [
      { id: uid('hab'), name: 'Morning run', streak: 3, completedToday: true },
      { id: uid('hab'), name: 'Reading', streak: 5, completedToday: true },
      { id: uid('hab'), name: 'Supplements', streak: 8, completedToday: true },
    ],
    supplements: [
      { id: uid('sup'), name: 'Creatine', timing: 'morning', amount: '5', unit: 'g', takenToday: true },
      { id: uid('sup'), name: 'Omega-3', timing: 'morning', amount: '2', unit: 'capsules', takenToday: true },
      { id: uid('sup'), name: 'Vitamin D', timing: 'midday', amount: '1000', unit: 'mcg', takenToday: false },
      { id: uid('sup'), name: 'Magnesium', timing: 'evening', amount: '400', unit: 'mg', takenToday: false },
    ],
    moodSleep: { mood: 7, moodNote: 'Good, calm and focused', sleepHours: 7.5, sleepLabel: '23:45 to 07:15' },
    moodHistory: [
      { id: uid('mood'), date: addDays(today, -6), mood: 6, moodNote: 'A bit tired but okay', sleepHours: 6.5, sleepLabel: '00:30 to 07:00' },
      { id: uid('mood'), date: addDays(today, -5), mood: 7, moodNote: 'Steady day', sleepHours: 7.2, sleepLabel: '23:50 to 07:05' },
      { id: uid('mood'), date: addDays(today, -4), mood: 8, moodNote: 'Sharp and productive', sleepHours: 8.0, sleepLabel: '23:10 to 07:10' },
      { id: uid('mood'), date: addDays(today, -3), mood: 5, moodNote: 'Low energy', sleepHours: 5.8, sleepLabel: '01:00 to 06:45' },
      { id: uid('mood'), date: addDays(today, -2), mood: 7, moodNote: 'Better after training', sleepHours: 7.0, sleepLabel: '00:00 to 07:00' },
      { id: uid('mood'), date: addDays(today, -1), mood: 8, moodNote: 'Calm and locked in', sleepHours: 7.8, sleepLabel: '23:20 to 07:05' },
      { id: uid('mood'), date: today, mood: 7, moodNote: 'Good, calm and focused', sleepHours: 7.5, sleepLabel: '23:45 to 07:15' },
    ],
    meals: [
      { id: uid('meal'), name: 'Oats + whey + berries', slot: 'Breakfast', calories: 520, protein: 38, date: today },
      { id: uid('meal'), name: 'Chicken rice bowl', slot: 'Lunch', calories: 680, protein: 51, date: today },
      { id: uid('meal'), name: 'Pasta and mince', slot: 'Dinner', calories: 620, protein: 39, date: today },
    ],
    shopping: [
      { id: uid('shop'), name: 'Chicken breast', done: false },
      { id: uid('shop'), name: 'Spinach', done: false },
      { id: uid('shop'), name: 'Greek yoghurt', done: false },
    ],
    emails: [
      { id: uid('email'), from: 'prof.smith@uni.ac.uk', subject: 'Re: Essay submission deadline', preview: 'Just confirming the deadline has moved to Friday at 5pm...', priority: 'high', done: false, dueDate: addDays(today, 1), notes: 'Need to confirm I received this and ask about word count', createdAt: today },
      { id: uid('email'), from: 'bjjcoach@gym.com', subject: 'Grading event next month', preview: 'Hey, grading is scheduled for the 15th. Let me know if you are competing...', priority: 'medium', done: false, dueDate: addDays(today, 3), notes: 'Reply yes and ask about weigh-in time', createdAt: today },
      { id: uid('email'), from: 'landlord@property.co.uk', subject: 'Rent review notice', preview: 'Please find attached the annual rent review notice...', priority: 'high', done: false, dueDate: addDays(today, 5), notes: 'Read attachment and reply with acknowledgement', createdAt: today },
    ],
  }
}

/**
 * Expand recurring events into virtual copies for a given date window.
 * Returns the base events plus generated occurrences (with synthetic IDs).
 */
export function expandRecurringEvents(events: import('./lifeflow-types').LFEvent[], rangeStart: string, rangeEnd: string): import('./lifeflow-types').LFEvent[] {
  const result: import('./lifeflow-types').LFEvent[] = []
  const start = new Date(rangeStart + 'T00:00:00')
  const end = new Date(rangeEnd + 'T23:59:59')

  for (const ev of events) {
    // Always include the original if it falls in range
    const evDate = new Date(ev.date + 'T00:00:00')
    if (evDate >= start && evDate <= end) result.push(ev)

    if (!ev.recurrence || ev.recurrence === 'none') continue

    const stepDays: Record<string, number> = {
      daily: 1,
      weekly: 7,
      biweekly: 14,
      monthly: 28,
    }
    const step = stepDays[ev.recurrence]
    if (!step) continue

    // Generate up to 52 occurrences forward from the base date
    let cur = new Date(ev.date + 'T00:00:00')
    for (let i = 0; i < 52; i++) {
      cur = new Date(cur.getTime() + step * 86400000)
      if (cur > end) break
      if (cur >= start) {
        const dateStr = cur.toISOString().split('T')[0]
        // Don't duplicate if already added above
        if (dateStr !== ev.date) {
          result.push({ ...ev, id: `${ev.id}_r${dateStr}`, date: dateStr, recurrenceGroupId: ev.id })
        }
      }
    }
  }

  // Sort by date then start time
  return result.sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start))
}

export interface LFConflict {
  date: string
  eventA: import('./lifeflow-types').LFEvent
  eventB: import('./lifeflow-types').LFEvent
}

/**
 * Returns all pairs of events on the same day whose time ranges overlap.
 * Events without a start time are skipped (all-day events don't conflict).
 */
export function detectConflicts(events: import('./lifeflow-types').LFEvent[]): LFConflict[] {
  const conflicts: LFConflict[] = []

  // Group by date
  const byDate: Record<string, import('./lifeflow-types').LFEvent[]> = {}
  for (const ev of events) {
    if (!ev.start || !ev.end) continue
    if (!byDate[ev.date]) byDate[ev.date] = []
    byDate[ev.date].push(ev)
  }

  for (const [date, dayEvents] of Object.entries(byDate)) {
    for (let i = 0; i < dayEvents.length; i++) {
      for (let j = i + 1; j < dayEvents.length; j++) {
        const a = dayEvents[i]
        const b = dayEvents[j]
        const aStart = a.start.replace(':', '')
        const aEnd   = a.end.replace(':', '')
        const bStart = b.start.replace(':', '')
        const bEnd   = b.end.replace(':', '')
        // Overlap when one starts before the other ends
        const overlaps = aStart < bEnd && bStart < aEnd
        if (overlaps) conflicts.push({ date, eventA: a, eventB: b })
      }
    }
  }

  return conflicts.sort((a, b) => a.date.localeCompare(b.date))
}

export function loadState(): LFState {
  if (typeof window === 'undefined') return buildStarterData()
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) {
    const seeded = buildStarterData()
    saveState(seeded)
    return seeded
  }
  try {
    return JSON.parse(raw) as LFState
  } catch {
    const seeded = buildStarterData()
    saveState(seeded)
    return seeded
  }
}

export function saveState(s: LFState): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(s))
}

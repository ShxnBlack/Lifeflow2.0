/**
 * Supabase sync layer for LifeFlow.
 * All reads/writes go through here. The context stays localStorage-first
 * and calls these functions in the background to keep Supabase in sync.
 */
import { createClient } from './client'
import type { LFState, LFEvent, LFTask, LFLecture, LFStudySession, LFWorkout, LFHabit, LFSupplement, LFMoodEntry, LFMeal, LFShoppingItem, LFEmailNote, LFModule } from '../lifeflow-types'

// ─── Load full state from Supabase ───────────────────────────────────────────

export async function loadFromSupabase(): Promise<Partial<LFState>> {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return {}

  const uid = user.id

  const [
    { data: settings },
    { data: modules },
    { data: events },
    { data: tasks },
    { data: lectures },
    { data: studySessions },
    { data: workouts },
    { data: habits },
    { data: supplements },
    { data: moodEntries },
    { data: meals },
    { data: shopping },
    { data: emails },
  ] = await Promise.all([
    supabase.from('settings').select('*').eq('user_id', uid).single(),
    supabase.from('modules').select('*').eq('user_id', uid),
    supabase.from('events').select('*').eq('user_id', uid),
    supabase.from('tasks').select('*').eq('user_id', uid),
    supabase.from('lectures').select('*').eq('user_id', uid),
    supabase.from('study_sessions').select('*').eq('user_id', uid),
    supabase.from('workouts').select('*').eq('user_id', uid),
    supabase.from('habits').select('*').eq('user_id', uid),
    supabase.from('supplements').select('*').eq('user_id', uid),
    supabase.from('mood_entries').select('*').eq('user_id', uid),
    supabase.from('meals').select('*').eq('user_id', uid),
    supabase.from('shopping').select('*').eq('user_id', uid),
    supabase.from('emails').select('*').eq('user_id', uid),
  ])

  const partial: Partial<LFState> = {}

  if (settings) {
    partial.settings = {
      nutritionTargets: { calories: settings.calories_target, protein: settings.protein_target },
      sportsNotes: settings.sports_notes,
    }
  }

  if (modules) {
    partial.modules = modules.map((m: Record<string, string>) => ({ id: m.id, name: m.name, color: m.color })) as LFModule[]
  }

  if (events) {
    partial.events = events.map((e: Record<string, string | boolean | null>) => ({
      id: e.id, title: e.title, date: e.date,
      start: e.start_time, end: e.end_time,
      category: e.category, linkedTaskId: e.linked_task_id,
      moduleId: e.module_id, priority: e.priority,
      flagged: e.flagged, notes: e.notes,
      recurrence: e.recurrence, recurrenceGroupId: e.recurrence_group_id,
    })) as LFEvent[]
  }

  if (tasks) {
    partial.tasks = tasks.map((t: Record<string, string | boolean | null>) => ({
      id: t.id, title: t.title, dueDate: t.due_date,
      category: t.category, priority: t.priority,
      flagged: t.flagged, completed: t.completed,
      moduleId: t.module_id, linkedEventId: t.linked_event_id,
    })) as LFTask[]
  }

  if (lectures) {
    partial.lectures = lectures.map((l: Record<string, string | null>) => ({
      id: l.id, moduleId: l.module_id, topic: l.topic,
      date: l.date, start: l.start_time, end: l.end_time, type: l.type,
    })) as LFLecture[]
  }

  if (studySessions) {
    partial.studySessions = studySessions.map((s: Record<string, string | number | null>) => ({
      id: s.id, moduleId: s.module_id, date: s.date,
      duration: s.duration, type: s.type, focus: s.focus, notes: s.notes,
    })) as LFStudySession[]
  }

  if (workouts) {
    partial.workouts = workouts.map((w: Record<string, string | number>) => ({
      id: w.id, area: w.area, sport: w.sport, date: w.date,
      duration: w.duration, intensity: w.intensity, notes: w.notes,
    })) as LFWorkout[]
  }

  if (habits) {
    partial.habits = habits.map((h: Record<string, string | number | boolean>) => ({
      id: h.id, name: h.name, streak: h.streak, completedToday: h.completed_today,
    })) as LFHabit[]
  }

  if (supplements) {
    partial.supplements = supplements.map((s: Record<string, string | boolean>) => ({
      id: s.id, name: s.name,
      timing: (s.timing as string) || 'morning',
      amount: (s.amount as string) || '',
      unit: (s.unit as string) || 'g',
      takenToday: s.taken_today,
    })) as LFSupplement[]
  }

  if (moodEntries && moodEntries.length > 0) {
    const latest = moodEntries[moodEntries.length - 1]
    partial.moodSleep = {
      mood: latest.mood, moodNote: latest.mood_note,
      sleepHours: latest.sleep_hours, sleepLabel: latest.sleep_label,
    }
    partial.moodHistory = moodEntries.map((m: Record<string, string | number>) => ({
      id: m.id, date: m.date, mood: m.mood, moodNote: m.mood_note,
      sleepHours: m.sleep_hours, sleepLabel: m.sleep_label,
    })) as LFMoodEntry[]
  }

  if (meals) {
    partial.meals = meals.map((m: Record<string, string | number>) => ({
      id: m.id, name: m.name, slot: m.slot,
      calories: m.calories, protein: m.protein, date: m.date,
    })) as LFMeal[]
  }

  if (shopping) {
    partial.shopping = shopping.map((s: Record<string, string | boolean>) => ({
      id: s.id, name: s.name, done: s.done,
    })) as LFShoppingItem[]
  }

  if (emails) {
    partial.emails = emails.map((e: Record<string, string | boolean>) => ({
      id: e.id, from: e.from_address, subject: e.subject,
      preview: e.preview, priority: e.priority, done: e.done,
      dueDate: e.due_date, notes: e.notes, createdAt: e.created_at,
    })) as LFEmailNote[]
  }

  return partial
}

// ─── Push full state to Supabase (upsert everything) ─────────────────────────

export async function pushStateToSupabase(state: LFState): Promise<void> {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return
  const uid = user.id

  await Promise.all([
    supabase.from('settings').upsert({
      user_id: uid,
      calories_target: state.settings.nutritionTargets.calories,
      protein_target: state.settings.nutritionTargets.protein,
      sports_notes: state.settings.sportsNotes,
    }, { onConflict: 'user_id' }),

    supabase.from('modules').upsert(
      state.modules.map(m => ({ id: m.id, user_id: uid, name: m.name, color: m.color })),
      { onConflict: 'id' }
    ),

    supabase.from('events').upsert(
      state.events.map(e => ({
        id: e.id, user_id: uid, title: e.title, date: e.date,
        start_time: e.start, end_time: e.end, category: e.category,
        linked_task_id: e.linkedTaskId, module_id: e.moduleId,
        priority: e.priority, flagged: e.flagged, notes: e.notes,
        recurrence: e.recurrence, recurrence_group_id: e.recurrenceGroupId || null,
      })),
      { onConflict: 'id' }
    ),

    supabase.from('tasks').upsert(
      state.tasks.map(t => ({
        id: t.id, user_id: uid, title: t.title, due_date: t.dueDate,
        category: t.category, priority: t.priority,
        flagged: t.flagged, completed: t.completed,
        module_id: t.moduleId, linked_event_id: t.linkedEventId,
      })),
      { onConflict: 'id' }
    ),

    supabase.from('lectures').upsert(
      state.lectures.map(l => ({
        id: l.id, user_id: uid, module_id: l.moduleId, topic: l.topic,
        date: l.date, start_time: l.start, end_time: l.end, type: l.type,
      })),
      { onConflict: 'id' }
    ),

    supabase.from('study_sessions').upsert(
      state.studySessions.map(s => ({
        id: s.id, user_id: uid, module_id: s.moduleId, date: s.date,
        duration: s.duration, type: s.type, focus: s.focus, notes: s.notes,
      })),
      { onConflict: 'id' }
    ),

    supabase.from('workouts').upsert(
      state.workouts.map(w => ({
        id: w.id, user_id: uid, area: w.area, sport: w.sport, date: w.date,
        duration: w.duration, intensity: w.intensity, notes: w.notes,
      })),
      { onConflict: 'id' }
    ),

    supabase.from('habits').upsert(
      state.habits.map(h => ({
        id: h.id, user_id: uid, name: h.name,
        streak: h.streak, completed_today: h.completedToday,
      })),
      { onConflict: 'id' }
    ),

    supabase.from('supplements').upsert(
      state.supplements.map(s => ({
        id: s.id, user_id: uid, name: s.name,
        timing: s.timing || 'morning',
        amount: s.amount || '',
        unit: s.unit || 'g',
        taken_today: s.takenToday,
      })),
      { onConflict: 'id' }
    ),

    supabase.from('mood_entries').upsert(
      (state.moodHistory || []).map(m => ({
        id: m.id, user_id: uid, date: m.date, mood: m.mood,
        mood_note: m.moodNote, sleep_hours: m.sleepHours, sleep_label: m.sleepLabel,
      })),
      { onConflict: 'id' }
    ),

    supabase.from('meals').upsert(
      state.meals.map(m => ({
        id: m.id, user_id: uid, name: m.name, slot: m.slot,
        calories: m.calories, protein: m.protein, date: m.date,
      })),
      { onConflict: 'id' }
    ),

    supabase.from('shopping').upsert(
      state.shopping.map(s => ({
        id: s.id, user_id: uid, name: s.name, done: s.done,
      })),
      { onConflict: 'id' }
    ),

    supabase.from('emails').upsert(
      (state.emails || []).map(e => ({
        id: e.id, user_id: uid, from_address: e.from, subject: e.subject,
        preview: e.preview, priority: e.priority, done: e.done,
        due_date: e.dueDate, notes: e.notes, created_at: e.createdAt,
      })),
      { onConflict: 'id' }
    ),
  ])
}

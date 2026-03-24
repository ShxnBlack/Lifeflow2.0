'use client'

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from 'react'
import type { LFState, LFEvent, LFTask, LFMoodEntry, LFEmailNote } from './lifeflow-types'
import {
  loadState,
  saveState,
  buildStarterData,
  todayISO,
  uid,
  addDays,
  weekStart,
} from './lifeflow-utils'
import { loadFromSupabase, pushStateToSupabase } from './supabase/sync'

interface LifeFlowCtx {
  state: LFState
  update: (next: LFState) => void
  reset: () => void
  toggleTask: (id: string) => void
  toggleHabit: (id: string) => void
  toggleSupplement: (id: string) => void
  toggleShop: (id: string) => void
  saveEvent: (data: Partial<LFEvent> & { id?: string }) => void
  deleteEvent: (id: string) => void
  saveTask: (data: Partial<LFTask> & { id?: string }) => void
  deleteTask: (id: string) => void
  saveMoodEntry: (entry: LFMoodEntry) => void
  saveEmail: (data: Partial<LFEmailNote> & { id?: string }) => void
  deleteEmail: (id: string) => void
  toggleEmailDone: (id: string) => void
  weekDates: string[]
}

const Ctx = createContext<LifeFlowCtx | null>(null)

export function LifeFlowProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<LFState>(() => buildStarterData())
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    if (!hydrated) {
      // Load from localStorage first (instant)
      const local = loadState()
      setState(local)
      setHydrated(true)
      // Then overlay with Supabase data if available (cross-device sync)
      loadFromSupabase().then(remote => {
        if (Object.keys(remote).length > 0) {
          setState(prev => ({ ...prev, ...remote }))
        }
      }).catch(() => {
        // Supabase unavailable — localStorage data is already loaded
      })
    }
  }, [hydrated])

  const update = useCallback((next: LFState) => {
    setState(next)
    saveState(next)
  }, [])

  const reset = useCallback(() => {
    const fresh = buildStarterData()
    setState(fresh)
    saveState(fresh)
  }, [])

  // Persist to localStorage + Supabase on every state change after hydration
  useEffect(() => {
    if (hydrated) {
      saveState(state)
      pushStateToSupabase(state).catch(() => {
        // Supabase push failed silently — localStorage is the fallback
      })
    }
  }, [state, hydrated])

  const weekDates = Array.from({ length: 7 }, (_, i) =>
    addDays(weekStart().toISOString().split('T')[0], i)
  )

  const toggleTask = useCallback((id: string) => {
    setState(prev => {
      const next = { ...prev, tasks: prev.tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t) }
      return next
    })
  }, [])

  const toggleHabit = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      habits: prev.habits.map(h =>
        h.id === id
          ? { ...h, completedToday: !h.completedToday, streak: !h.completedToday ? h.streak + 1 : Math.max(0, h.streak - 1) }
          : h
      ),
    }))
  }, [])

  const toggleSupplement = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      supplements: prev.supplements.map(s => s.id === id ? { ...s, takenToday: !s.takenToday } : s),
    }))
  }, [])

  const toggleShop = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      shopping: prev.shopping.map(s => s.id === id ? { ...s, done: !s.done } : s),
    }))
  }, [])

  const saveEvent = useCallback((data: Partial<LFEvent> & { id?: string }) => {
    setState(prev => {
      const existing = prev.events.find(e => e.id === data.id)
      if (existing) {
        return { ...prev, events: prev.events.map(e => e.id === data.id ? { ...e, ...data } as LFEvent : e) }
      }
      return { ...prev, events: [{ id: uid('ev'), title: 'Untitled', date: todayISO(), start: '', end: '', category: 'custom', linkedTaskId: null, moduleId: null, priority: 'medium', flagged: false, notes: '', ...data } as LFEvent, ...prev.events] }
    })
  }, [])

  const deleteEvent = useCallback((id: string) => {
    setState(prev => ({ ...prev, events: prev.events.filter(e => e.id !== id) }))
  }, [])

  const saveTask = useCallback((data: Partial<LFTask> & { id?: string }) => {
    setState(prev => {
      const existing = prev.tasks.find(t => t.id === data.id)
      if (existing) {
        return { ...prev, tasks: prev.tasks.map(t => t.id === data.id ? { ...t, ...data } as LFTask : t) }
      }
      return { ...prev, tasks: [{ id: uid('task'), title: 'Untitled', dueDate: todayISO(), category: 'university', priority: 'medium', flagged: false, completed: false, moduleId: null, linkedEventId: null, ...data } as LFTask, ...prev.tasks] }
    })
  }, [])

  const deleteTask = useCallback((id: string) => {
    setState(prev => ({ ...prev, tasks: prev.tasks.filter(t => t.id !== id) }))
  }, [])

  const saveEmail = useCallback((data: Partial<LFEmailNote> & { id?: string }) => {
    setState(prev => {
      const emails = prev.emails || []
      const existing = emails.find(e => e.id === data.id)
      if (existing) {
        return { ...prev, emails: emails.map(e => e.id === data.id ? { ...e, ...data } as LFEmailNote : e) }
      }
      const newEmail: LFEmailNote = {
        id: uid('email'),
        from: '',
        subject: '',
        preview: '',
        priority: 'medium',
        done: false,
        dueDate: todayISO(),
        notes: '',
        createdAt: todayISO(),
        ...data,
      }
      return { ...prev, emails: [newEmail, ...emails] }
    })
  }, [])

  const deleteEmail = useCallback((id: string) => {
    setState(prev => ({ ...prev, emails: (prev.emails || []).filter(e => e.id !== id) }))
  }, [])

  const toggleEmailDone = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      emails: (prev.emails || []).map(e => e.id === id ? { ...e, done: !e.done } : e),
    }))
  }, [])

  const saveMoodEntry = useCallback((entry: LFMoodEntry) => {
    setState(prev => {
      const history = prev.moodHistory || []
      const idx = history.findIndex(x => x.date === entry.date)
      const newHistory = idx >= 0
        ? history.map((x, i) => i === idx ? entry : x)
        : [...history, entry]
      newHistory.sort((a, b) => a.date.localeCompare(b.date))
      return {
        ...prev,
        moodSleep: { mood: entry.mood, moodNote: entry.moodNote, sleepHours: entry.sleepHours, sleepLabel: entry.sleepLabel },
        moodHistory: newHistory,
      }
    })
  }, [])

  return (
    <Ctx.Provider value={{ state, update, reset, toggleTask, toggleHabit, toggleSupplement, toggleShop, saveEvent, deleteEvent, saveTask, deleteTask, saveMoodEntry, saveEmail, deleteEmail, toggleEmailDone, weekDates }}>
      {children}
    </Ctx.Provider>
  )
}

export function useLifeFlow(): LifeFlowCtx {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useLifeFlow must be inside LifeFlowProvider')
  return ctx
}

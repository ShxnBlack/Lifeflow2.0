import { useEffect, useRef } from 'react'
import type { LFEvent } from '@/lib/lifeflow-types'
import { expandRecurringEvents, addDays, todayISO } from '@/lib/lifeflow-utils'

const NOTIFIED_KEY = 'lifeflow-notified-events'
const REMIND_MINS = 30 // how many minutes before an event to fire the notification

function getNotifiedSet(): Set<string> {
  try {
    const raw = localStorage.getItem(NOTIFIED_KEY)
    return new Set(raw ? JSON.parse(raw) : [])
  } catch {
    return new Set()
  }
}

function markNotified(key: string) {
  const set = getNotifiedSet()
  set.add(key)
  // Keep the set lean — only store today's keys
  const todayPrefix = todayISO()
  const pruned = new Set([...set].filter(k => k.startsWith(todayPrefix)))
  pruned.add(key)
  localStorage.setItem(NOTIFIED_KEY, JSON.stringify([...pruned]))
}

export function useNotifications(events: LFEvent[]) {
  const permissionRef = useRef<NotificationPermission | null>(null)

  // Request permission once
  useEffect(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return
    if (Notification.permission === 'default') {
      Notification.requestPermission().then(p => { permissionRef.current = p })
    } else {
      permissionRef.current = Notification.permission
    }
  }, [])

  // Check every minute
  useEffect(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return

    function check() {
      if (Notification.permission !== 'granted') return

      const today = todayISO()
      const tomorrow = addDays(today, 1)
      const expanded = expandRecurringEvents(events, today, tomorrow)
      const now = new Date()
      const nowMins = now.getHours() * 60 + now.getMinutes()
      const notified = getNotifiedSet()

      for (const ev of expanded) {
        if (!ev.start) continue
        const [h, m] = ev.start.split(':').map(Number)
        if (isNaN(h) || isNaN(m)) continue

        // Only fire for today's events
        if (ev.date !== today) continue

        const eventMins = h * 60 + m
        const diff = eventMins - nowMins

        // Within the reminder window (0-30 mins before)
        if (diff > 0 && diff <= REMIND_MINS) {
          const key = `${today}_${ev.id}_${ev.start}`
          if (!notified.has(key)) {
            try {
              new Notification(`LifeFlow: ${ev.title}`, {
                body: `Starting at ${ev.start} — ${diff} min${diff !== 1 ? 's' : ''} away`,
                icon: '/favicon.ico',
                tag: key,
              })
            } catch {
              // Notifications blocked or unavailable
            }
            markNotified(key)
          }
        }
      }
    }

    check()
    const id = setInterval(check, 60000)
    return () => clearInterval(id)
  }, [events])
}

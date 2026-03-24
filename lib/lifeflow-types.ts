export interface LFModule {
  id: string
  name: string
  color: string
}

export type LFRecurrence = 'none' | 'daily' | 'weekly' | 'biweekly' | 'monthly'

export interface LFEvent {
  id: string
  title: string
  date: string
  start: string
  end: string
  category: 'university' | 'sports' | 'meals' | 'lifestyle' | 'custom'
  linkedTaskId: string | null
  moduleId: string | null
  priority: 'low' | 'medium' | 'high'
  flagged: boolean
  notes: string
  recurrence: LFRecurrence
  recurrenceGroupId?: string
}

export interface LFEmailNote {
  id: string
  from: string
  subject: string
  preview: string
  priority: 'low' | 'medium' | 'high'
  done: boolean
  dueDate: string
  notes: string
  createdAt: string
}

export interface LFTask {
  id: string
  title: string
  dueDate: string
  category: 'university' | 'sports' | 'meals' | 'lifestyle'
  priority: 'low' | 'medium' | 'high'
  flagged: boolean
  completed: boolean
  moduleId: string | null
  linkedEventId: string | null
}

export interface LFLecture {
  id: string
  moduleId: string | null
  topic: string
  date: string
  start: string
  end: string
  type: 'Lecture' | 'Seminar' | 'Workshop'
}

export interface LFStudySession {
  id: string
  moduleId: string | null
  date: string
  duration: number
  type: string
  focus: number
  notes: string
}

export interface LFWorkout {
  id: string
  area: 'gym' | 'martial'
  sport: string
  date: string
  duration: number
  intensity: 'Low' | 'Medium' | 'High'
  notes: string
}

export interface LFHabit {
  id: string
  name: string
  streak: number
  completedToday: boolean
}

export type LFSupplementTiming = 'morning' | 'midday' | 'evening'

export type LFSupplementUnit = 'g' | 'mg' | 'mcg' | 'ml' | 'servings' | 'capsules' | 'tablets'

export interface LFSupplement {
  id: string
  name: string
  timing: LFSupplementTiming
  amount: string
  unit: LFSupplementUnit
  takenToday: boolean
}

export interface LFMoodSleep {
  mood: number
  moodNote: string
  sleepHours: number
  sleepLabel: string
}

export interface LFMoodEntry extends LFMoodSleep {
  id: string
  date: string
}

export interface LFMeal {
  id: string
  name: string
  slot: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack'
  calories: number
  protein: number
  date: string
}

export interface LFShoppingItem {
  id: string
  name: string
  done: boolean
}

export interface LFSettings {
  nutritionTargets: { calories: number; protein: number }
  sportsNotes: string
}

export interface LFState {
  settings: LFSettings
  modules: LFModule[]
  selectedModuleId: string | null
  events: LFEvent[]
  tasks: LFTask[]
  lectures: LFLecture[]
  studySessions: LFStudySession[]
  workouts: LFWorkout[]
  habits: LFHabit[]
  supplements: LFSupplement[]
  moodSleep: LFMoodSleep
  moodHistory: LFMoodEntry[]
  meals: LFMeal[]
  shopping: LFShoppingItem[]
  emails: LFEmailNote[]
}

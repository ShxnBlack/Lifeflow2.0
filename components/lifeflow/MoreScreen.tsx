'use client'

import { useLifeFlow } from '@/lib/lifeflow-context'
import { todayISO, formatLongDate, weekStart, addDays } from '@/lib/lifeflow-utils'
import {
  LFCard, LFCardTitleRow, LFCardTitle, Tiny, Chip, StatCard,
  CheckBox, LFRow, MainLine, SubLine, ScreenHeader, GhostBtn, PrimaryBtn, DangerBtn, CircleOk,
} from './ui'
import type { ModalType } from './modals'

type MoreTab = 'lifestyle' | 'meals' | 'settings'

interface Props {
  onOpenModal: (type: ModalType, payload?: Record<string, string>) => void
  activeTab: MoreTab
  setActiveTab: (t: MoreTab) => void
  onReset: () => void
  onExport: () => void
  onSignOut?: () => void
  userEmail?: string | null
}

export function MoreScreen({ onOpenModal, activeTab, setActiveTab, onReset, onExport, onSignOut, userEmail }: Props) {
  const { state, toggleHabit, toggleSupplement, toggleShop } = useLifeFlow()

  const today = todayISO()
  const weekDates = Array.from({ length: 7 }, (_, i) =>
    addDays(weekStart().toISOString().split('T')[0], i)
  )

  const tabs: { id: MoreTab; label: string }[] = [
    { id: 'lifestyle', label: 'Lifestyle' },
    { id: 'meals', label: 'Meals' },
    { id: 'settings', label: 'Settings' },
  ]

  const addBtnLabel = activeTab === 'settings' ? 'Tools' : 'Add'
  const addBtnAction = () => {
    if (activeTab === 'lifestyle') onOpenModal('mood')
    else if (activeTab === 'meals') onOpenModal('meal')
  }

  return (
    <div>
      <ScreenHeader
        eyebrow="More"
        title={activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
        actions={
          activeTab !== 'settings'
            ? <PrimaryBtn onClick={addBtnAction}>{addBtnLabel}</PrimaryBtn>
            : undefined
        }
      />

      {/* Tab switcher */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8, marginBottom: 12 }}>
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            style={{
              height: 40, borderRadius: 14, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', fontSize: 13,
              border: `1px solid ${activeTab === t.id ? 'rgba(158,255,87,0.28)' : 'var(--lf-border)'}`,
              background: activeTab === t.id ? 'rgba(158,255,87,0.06)' : 'var(--lf-surface)',
              color: activeTab === t.id ? 'var(--lf-text)' : 'var(--lf-text2)',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* LIFESTYLE */}
      {activeTab === 'lifestyle' && (
        <>
          {/* Habits */}
          <LFCard>
            <LFCardTitleRow>
              <LFCardTitle>Habits</LFCardTitle>
              <div style={{ display: 'flex', gap: 8 }}>
                <GhostBtn onClick={() => onOpenModal('habit')}>Add Habit</GhostBtn>
                <Tiny>Daily streaks</Tiny>
              </div>
            </LFCardTitleRow>
            {state.habits.length === 0 ? (
              <div style={{ color: 'var(--lf-text3)', fontSize: 13 }}>No habits yet.</div>
            ) : (
              <div className="flex flex-col">
                {state.habits.map((h, i) => (
                  <LFRow
                    key={h.id}
                    last={i === state.habits.length - 1}
                    left={
                      <div>
                        <MainLine>{h.name}</MainLine>
                        <SubLine>{h.streak} day streak</SubLine>
                      </div>
                    }
                    right={<CircleOk done={h.completedToday} onClick={() => toggleHabit(h.id)} />}
                  />
                ))}
              </div>
            )}
          </LFCard>

          {/* Supplements */}
          <LFCard>
            <LFCardTitleRow>
              <LFCardTitle>Supplements</LFCardTitle>
              <GhostBtn onClick={() => onOpenModal('supplement')}>Add</GhostBtn>
            </LFCardTitleRow>
            {state.supplements.length === 0 ? (
              <div style={{ color: 'var(--lf-text3)', fontSize: 13 }}>No supplements yet.</div>
            ) : (
              <div className="flex flex-col" style={{ gap: 16 }}>
                {(['morning', 'midday', 'evening'] as const).map(timing => {
                  const group = state.supplements.filter(s => (s.timing || 'morning') === timing)
                  if (group.length === 0) return null
                  const timingLabel = { morning: 'Morning', midday: 'Midday', evening: 'Evening' }[timing]
                  const timingColor = { morning: 'var(--lf-yellow)', midday: 'var(--lf-orange)', evening: 'var(--lf-blue)' }[timing]
                  const allTaken = group.every(s => s.takenToday)
                  return (
                    <div key={timing}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                        <div style={{ fontSize: 11, fontWeight: 700, color: timingColor, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                          {timingLabel}
                        </div>
                        <Tiny>{group.filter(s => s.takenToday).length}/{group.length} taken</Tiny>
                      </div>
                      <div className="flex flex-col">
                        {group.map((s, i) => (
                          <LFRow
                            key={s.id}
                            last={i === group.length - 1}
                            left={
                              <div onClick={() => onOpenModal('supplement', { id: s.id })} style={{ cursor: 'pointer' }}>
                                <MainLine>{s.name}</MainLine>
                                <SubLine>{s.amount ? `${s.amount} ${s.unit}` : timingLabel}</SubLine>
                              </div>
                            }
                            right={<CircleOk done={s.takenToday} onClick={() => toggleSupplement(s.id)} />}
                          />
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </LFCard>

          {/* Mood & Sleep */}
          <LFCard>
            <LFCardTitleRow>
              <LFCardTitle>Mood &amp; Sleep</LFCardTitle>
              <div style={{ display: 'flex', gap: 8 }}>
                <GhostBtn onClick={() => onOpenModal('mood')}>Log</GhostBtn>
                <Tiny>Today + trends</Tiny>
              </div>
            </LFCardTitleRow>
            {(() => {
              const mood = state.moodSleep
              const todayStudy = state.studySessions.filter(s => s.date === today).reduce((sum, s) => sum + s.duration, 0)
              const todayTraining = state.workouts.filter(w => w.date === today).reduce((sum, w) => sum + w.duration, 0)
              return (
                <div className="flex flex-col">
                  <LFRow
                    left={<div><MainLine>Mood</MainLine><SubLine>{mood.moodNote}</SubLine></div>}
                    right={<Chip color="var(--lf-orange)" bg="var(--lf-orange-soft)">{mood.mood}/10</Chip>}
                  />
                  <LFRow
                    left={<div><MainLine>Sleep</MainLine><SubLine>{mood.sleepLabel}</SubLine></div>}
                    right={<Chip color={mood.sleepHours >= 7 ? 'var(--lf-teal)' : 'var(--lf-orange)'} bg="var(--lf-teal-soft)">{mood.sleepHours}h</Chip>}
                  />
                  <LFRow
                    last
                    left={<div><MainLine>Today context</MainLine><SubLine>Study {todayStudy} mins • Training {todayTraining} mins</SubLine></div>}
                    right={<Chip color="var(--lf-purple)" bg="var(--lf-purple-soft)">{mood.mood >= 7 ? 'Good rhythm' : 'Check recovery'}</Chip>}
                  />
                </div>
              )
            })()}
          </LFCard>

          {/* Weekly Wellness Stats */}
          <LFCard>
            <LFCardTitleRow>
              <LFCardTitle>Weekly Wellness Stats</LFCardTitle>
              <Tiny>Mood, sleep, training, study</Tiny>
            </LFCardTitleRow>
            {(() => {
              const weekMood = (state.moodHistory || []).filter(x => weekDates.includes(x.date))
              const avgMood = weekMood.length ? weekMood.reduce((s, x) => s + x.mood, 0) / weekMood.length : 0
              const avgSleep = weekMood.length ? weekMood.reduce((s, x) => s + x.sleepHours, 0) / weekMood.length : 0
              const trainingDays = state.workouts.filter(w => weekDates.includes(w.date)).length
              const studyHours = state.studySessions.filter(s => weekDates.includes(s.date)).reduce((sum, s) => sum + s.duration, 0) / 60
              return (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <StatCard label="Avg mood" value={avgMood ? avgMood.toFixed(1) : '0.0'} color="var(--lf-orange)" />
                  <StatCard label="Avg sleep" value={`${avgSleep ? avgSleep.toFixed(1) : '0.0'}h`} color="var(--lf-teal)" />
                  <StatCard label="Training days" value={trainingDays} color="var(--lf-green)" />
                  <StatCard label="Study hours" value={studyHours.toFixed(1)} color="var(--lf-blue)" />
                </div>
              )
            })()}
          </LFCard>

          {/* Mood history timeline */}
          <LFCard>
            <LFCardTitleRow>
              <LFCardTitle>Mood &amp; Sleep Timeline</LFCardTitle>
              <Tiny>Last 7 days</Tiny>
            </LFCardTitleRow>
            {(() => {
              const history = [...(state.moodHistory || [])].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 7)
              return history.length === 0 ? (
                <div style={{ color: 'var(--lf-text3)', fontSize: 13 }}>No mood history yet.</div>
              ) : (
                <div className="flex flex-col">
                  {history.map((entry, i) => {
                    const dayTraining = state.workouts.filter(w => w.date === entry.date).reduce((s, w) => s + w.duration, 0)
                    const dayStudy = state.studySessions.filter(s => s.date === entry.date).reduce((s, ss) => s + ss.duration, 0)
                    const insight = dayTraining >= 60 || dayStudy >= 60 ? 'High output day' : 'Lighter day'
                    return (
                      <LFRow
                        key={entry.id}
                        last={i === history.length - 1}
                        left={
                          <div className="min-w-0">
                            <MainLine>{formatLongDate(entry.date)}</MainLine>
                            <SubLine>Mood {entry.mood}/10 • Sleep {entry.sleepHours}h • {insight}</SubLine>
                          </div>
                        }
                        right={
                          <Chip
                            color={entry.mood >= 7 ? 'var(--lf-green)' : 'var(--lf-orange)'}
                            bg={entry.mood >= 7 ? 'var(--lf-green-soft)' : 'var(--lf-orange-soft)'}
                          >
                            {entry.mood >= 7 ? 'Strong' : 'Monitor'}
                          </Chip>
                        }
                      />
                    )
                  })}
                </div>
              )
            })()}
          </LFCard>
        </>
      )}

      {/* MEALS */}
      {activeTab === 'meals' && (
        <>
          <LFCard>
            <LFCardTitleRow>
              <LFCardTitle>Meal Planner</LFCardTitle>
              <Tiny>Macros included</Tiny>
            </LFCardTitleRow>
            {(() => {
              const meals = state.meals.filter(m => m.date === today)
              return meals.length === 0 ? (
                <div style={{ color: 'var(--lf-text3)', fontSize: 13 }}>No meals logged today.</div>
              ) : (
                <div className="flex flex-col">
                  {meals.map((m, i) => (
                    <LFRow
                      key={m.id}
                      last={i === meals.length - 1}
                      left={
                        <div className="min-w-0">
                          <MainLine>{m.slot} • {m.name}</MainLine>
                          <SubLine>{m.calories} kcal • {m.protein}g protein</SubLine>
                        </div>
                      }
                      right={<Chip color="var(--lf-orange)" bg="var(--lf-orange-soft)">{m.slot}</Chip>}
                    />
                  ))}
                </div>
              )
            })()}
          </LFCard>

          <LFCard>
            <LFCardTitleRow>
              <LFCardTitle>Shopping List</LFCardTitle>
              <div style={{ display: 'flex', gap: 8 }}>
                <GhostBtn onClick={() => onOpenModal('shop')}>Add Item</GhostBtn>
                <Tiny>Generated + manual</Tiny>
              </div>
            </LFCardTitleRow>
            {state.shopping.length === 0 ? (
              <div style={{ color: 'var(--lf-text3)', fontSize: 13 }}>No shopping items yet.</div>
            ) : (
              <div className="flex flex-col">
                {state.shopping.map((s, i) => (
                  <LFRow
                    key={s.id}
                    last={i === state.shopping.length - 1}
                    left={
                      <>
                        <CheckBox done={s.done} onClick={() => toggleShop(s.id)} />
                        <MainLine>{s.name}</MainLine>
                      </>
                    }
                  />
                ))}
              </div>
            )}
          </LFCard>
        </>
      )}

      {/* SETTINGS */}
      {activeTab === 'settings' && (
        <>
          {/* Account */}
          {(userEmail || onSignOut) && (
            <LFCard>
              <LFCardTitleRow>
                <LFCardTitle>Account</LFCardTitle>
                <Tiny>Synced across devices</Tiny>
              </LFCardTitleRow>
              <div className="flex flex-col">
                {userEmail && (
                  <LFRow
                    left={<div><MainLine>Signed in as</MainLine><SubLine>{userEmail}</SubLine></div>}
                    right={<Chip color="var(--lf-green)" bg="var(--lf-green-soft)">Active</Chip>}
                  />
                )}
                {onSignOut && (
                  <LFRow
                    last
                    left={<div><MainLine>Sign out</MainLine><SubLine>You can sign back in any time</SubLine></div>}
                    right={<DangerBtn onClick={onSignOut}>Sign out</DangerBtn>}
                  />
                )}
              </div>
            </LFCard>
          )}

          <LFCard>
            <LFCardTitleRow>
              <LFCardTitle>Customisation</LFCardTitle>
              <Tiny>Matte black</Tiny>
            </LFCardTitleRow>
            <div className="flex flex-col">
              {[
                { label: 'Theme', sub: 'Dark / Light', chip: 'Dark' },
                { label: 'Category colours', sub: 'Custom palette later', chip: 'Ready' },
                { label: 'Event types', sub: 'Editable in full build', chip: 'Base' },
              ].map((row, i, arr) => (
                <LFRow
                  key={row.label}
                  last={i === arr.length - 1}
                  left={<div><MainLine>{row.label}</MainLine><SubLine>{row.sub}</SubLine></div>}
                  right={<Chip>{row.chip}</Chip>}
                />
              ))}
            </div>
          </LFCard>

          <LFCard>
            <LFCardTitleRow>
              <LFCardTitle>System</LFCardTitle>
              <Tiny>Core options</Tiny>
            </LFCardTitleRow>
            <div className="flex flex-col">
              <LFRow
                left={<div><MainLine>Weekly review</MainLine><SubLine>Open from dashboard</SubLine></div>}
                right={<Chip>On</Chip>}
              />
              <LFRow
                left={<div><MainLine>Export data</MainLine><SubLine>Save JSON backup</SubLine></div>}
                right={<GhostBtn onClick={onExport}>Export</GhostBtn>}
              />
              <LFRow
                last
                left={<div><MainLine>Reset demo data</MainLine><SubLine>Restore starter content</SubLine></div>}
                right={<DangerBtn onClick={onReset}>Reset</DangerBtn>}
              />
            </div>
          </LFCard>
        </>
      )}
    </div>
  )
}

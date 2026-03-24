'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { LifeFlowProvider, useLifeFlow } from '@/lib/lifeflow-context'
import { ModalBackdrop, type ModalType } from '@/components/lifeflow/modals'
import { DashboardScreen } from '@/components/lifeflow/DashboardScreen'
import { CalendarScreen } from '@/components/lifeflow/CalendarScreen'
import { UniversityScreen } from '@/components/lifeflow/UniversityScreen'
import { SportsScreen } from '@/components/lifeflow/SportsScreen'
import { MoreScreen } from '@/components/lifeflow/MoreScreen'
import { useNotifications } from '@/hooks/use-notifications'
import { InstallPrompt } from '@/components/lifeflow/InstallPrompt'

type Screen = 'dashboard' | 'calendar' | 'university' | 'sports' | 'more'

function App() {
  const [screen, setScreen] = useState<Screen>('dashboard')
  const [modal, setModal] = useState<{ type: ModalType; payload?: Record<string, string> }>({ type: null })
  const [moreTab, setMoreTab] = useState<'lifestyle' | 'meals' | 'settings'>('lifestyle')
  const [clock, setClock] = useState('')
  const { reset, state } = useLifeFlow()
  const [userEmail, setUserEmail] = useState<string | null>(null)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data }) => {
      setUserEmail(data.user?.email ?? null)
    })
  }, [])

  const handleSignOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    window.location.href = '/auth/login'
  }

  useNotifications(state.events)

  useEffect(() => {
    const tick = () => setClock(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))
    tick()
    const id = setInterval(tick, 10000)
    return () => clearInterval(id)
  }, [])

  const openModal = (type: ModalType, payload?: Record<string, string>) => setModal({ type, payload })
  const closeModal = () => setModal({ type: null })

  const fabAction: Record<Screen, ModalType> = {
    dashboard: 'task',
    calendar: 'event',
    university: 'study',
    sports: 'workout',
    more: moreTab === 'lifestyle' ? 'mood' : moreTab === 'meals' ? 'meal' : 'task',
  }

  const navItems: { id: Screen; label: string }[] = [
    { id: 'dashboard', label: 'Home' },
    { id: 'calendar', label: 'Calendar' },
    { id: 'university', label: 'Uni' },
    { id: 'sports', label: 'Sports' },
    { id: 'more', label: 'More' },
  ]

  return (
    <div
      style={{
        width: '100%',
        maxWidth: 430,
        minHeight: '100dvh',
        background: 'linear-gradient(180deg, #050505 0%, #090909 100%)',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'hidden',
        margin: '0 auto',
      }}
    >
      {/* Status bar */}
      <div
        style={{
          height: 30,
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          padding: '8px 18px 4px',
          fontSize: 12,
          color: 'var(--lf-text2)',
          flexShrink: 0,
        }}
      >
        <div>{clock}</div>
        <div style={{ fontWeight: 700, letterSpacing: '0.05em' }}>LifeFlow</div>
      </div>

      {/* Main screen content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px 16px 92px', scrollbarWidth: 'none' }}>
        {screen === 'dashboard' && <DashboardScreen onOpenModal={openModal} />}
        {screen === 'calendar' && <CalendarScreen onOpenModal={openModal} />}
        {screen === 'university' && <UniversityScreen onOpenModal={openModal} />}
        {screen === 'sports' && <SportsScreen onOpenModal={openModal} />}
        {screen === 'more' && <MoreScreen onOpenModal={openModal} activeTab={moreTab} setActiveTab={setMoreTab} onReset={reset} onSignOut={handleSignOut} userEmail={userEmail} onExport={() => {
          const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
          const url = URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = url
          a.download = 'lifeflow-backup.json'
          a.click()
          URL.revokeObjectURL(url)
        }} />}
      </div>

      {/* FAB */}
      <button
        onClick={() => openModal(fabAction[screen])}
        style={{
          position: 'absolute',
          right: 18,
          bottom: 84,
          width: 52,
          height: 52,
          borderRadius: 16,
          border: 'none',
          cursor: 'pointer',
          background: 'linear-gradient(135deg, #233d16, var(--lf-green))',
          color: '#071500',
          fontSize: 26,
          fontWeight: 700,
          boxShadow: '0 10px 26px rgba(158,255,87,0.26)',
          display: 'grid',
          placeItems: 'center',
          zIndex: 20,
        }}
      >
        +
      </button>

      {/* Bottom nav */}
      <nav
        style={{
          position: 'absolute',
          left: 10,
          right: 10,
          bottom: 10,
          background: 'rgba(18,18,18,0.92)',
          border: '1px solid var(--lf-border)',
          borderRadius: 22,
          display: 'grid',
          gridTemplateColumns: 'repeat(5, 1fr)',
          padding: 6,
          backdropFilter: 'blur(18px)',
          zIndex: 10,
        }}
      >
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => setScreen(item.id)}
            style={{
              height: 52,
              border: 'none',
              borderRadius: 14,
              background: screen === item.id ? 'rgba(158,255,87,0.08)' : 'transparent',
              color: screen === item.id ? 'var(--lf-green)' : 'var(--lf-text3)',
              cursor: 'pointer',
              display: 'grid',
              placeItems: 'center',
              fontSize: 11,
              fontWeight: 700,
            }}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {/* Modal */}
      {modal.type && (
        <ModalBackdrop type={modal.type} payload={modal.payload} onClose={closeModal} />
      )}

      {/* PWA install prompt */}
      <InstallPrompt />
    </div>
  )
}

export default function Page() {
  return (
    <LifeFlowProvider>
      <App />
    </LifeFlowProvider>
  )
}

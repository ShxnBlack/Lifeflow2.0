'use client'

import { useState, useEffect } from 'react'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export function InstallPrompt() {
  const [prompt, setPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [dismissed, setDismissed] = useState(false)
  const [isIOS, setIsIOS] = useState(false)
  const [isStandalone, setIsStandalone] = useState(false)
  const [iosVisible, setIosVisible] = useState(false)

  useEffect(() => {
    // Already installed as standalone
    const standalone = window.matchMedia('(display-mode: standalone)').matches
    setIsStandalone(standalone)
    if (standalone) return

    // iOS detection
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !(window as any).MSStream
    setIsIOS(ios)

    // Check if already dismissed in this session
    const stored = sessionStorage.getItem('lf-install-dismissed')
    if (stored) { setDismissed(true); return }

    if (ios) {
      // Show iOS instructions after a short delay
      const t = setTimeout(() => setIosVisible(true), 3000)
      return () => clearTimeout(t)
    }

    // Android/Chrome: listen for the native prompt event
    const handler = (e: Event) => {
      e.preventDefault()
      setPrompt(e as BeforeInstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const handleDismiss = () => {
    setDismissed(true)
    setIosVisible(false)
    sessionStorage.setItem('lf-install-dismissed', '1')
  }

  const handleInstall = async () => {
    if (!prompt) return
    await prompt.prompt()
    const { outcome } = await prompt.userChoice
    if (outcome === 'accepted') setPrompt(null)
    handleDismiss()
  }

  if (isStandalone || dismissed) return null

  // Android / Chrome install banner
  if (prompt) {
    return (
      <div style={{
        position: 'fixed', bottom: 82, left: 12, right: 12, zIndex: 50,
        borderRadius: 18,
        border: '1px solid rgba(158,255,87,0.28)',
        background: 'rgba(10,10,10,0.96)',
        backdropFilter: 'blur(18px)',
        padding: '14px 16px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
      }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--lf-text)', marginBottom: 2 }}>
            Install LifeFlow
          </div>
          <div style={{ fontSize: 12, color: 'var(--lf-text3)', lineHeight: 1.4 }}>
            Add to your home screen for the full app experience
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
          <button
            type="button"
            onClick={handleDismiss}
            style={{
              height: 36, padding: '0 12px', borderRadius: 10, fontWeight: 700,
              fontSize: 12, cursor: 'pointer', fontFamily: 'inherit',
              border: '1px solid var(--lf-border)', background: 'var(--lf-surface)',
              color: 'var(--lf-text2)',
            }}
          >
            Later
          </button>
          <button
            type="button"
            onClick={handleInstall}
            style={{
              height: 36, padding: '0 14px', borderRadius: 10, fontWeight: 800,
              fontSize: 12, cursor: 'pointer', fontFamily: 'inherit',
              border: 'none',
              background: 'linear-gradient(135deg, #233d16, var(--lf-green))',
              color: '#071500',
              boxShadow: '0 6px 18px rgba(158,255,87,0.22)',
            }}
          >
            Install
          </button>
        </div>
      </div>
    )
  }

  // iOS share-sheet instructions
  if (isIOS && iosVisible) {
    return (
      <div style={{
        position: 'fixed', bottom: 82, left: 12, right: 12, zIndex: 50,
        borderRadius: 18,
        border: '1px solid rgba(90,168,255,0.28)',
        background: 'rgba(10,10,10,0.96)',
        backdropFilter: 'blur(18px)',
        padding: '14px 16px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
      }}>
        <div style={{ display: 'flex', alignItems: 'start', justifyContent: 'space-between', marginBottom: 8 }}>
          <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--lf-text)' }}>Install on iPhone</div>
          <button
            type="button"
            onClick={handleDismiss}
            style={{ background: 'none', border: 'none', color: 'var(--lf-text3)', cursor: 'pointer', fontSize: 18, lineHeight: 1, padding: 0 }}
          >
            ×
          </button>
        </div>
        <div style={{ fontSize: 12, color: 'var(--lf-text2)', lineHeight: 1.6 }}>
          Tap the <span style={{ fontWeight: 700, color: 'var(--lf-blue)' }}>Share</span> button in Safari, then tap{' '}
          <span style={{ fontWeight: 700, color: 'var(--lf-blue)' }}>Add to Home Screen</span> to install LifeFlow as an app.
        </div>
      </div>
    )
  }

  return null
}

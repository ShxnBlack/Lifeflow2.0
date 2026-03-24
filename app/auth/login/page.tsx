'use client'

import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      router.push('/')
    }
  }

  return (
    <div style={{
      minHeight: '100vh', background: '#050505', display: 'flex',
      alignItems: 'center', justifyContent: 'center', padding: 24,
      fontFamily: 'Inter, sans-serif',
    }}>
      <div style={{ width: '100%', maxWidth: 400 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 56, height: 56, borderRadius: 18,
            background: 'linear-gradient(135deg, #233d16, #9EFF57)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 24, fontWeight: 800, color: '#071500',
            margin: '0 auto 14px',
          }}>L</div>
          <div style={{ fontSize: 26, fontWeight: 800, color: '#f5f5f5', letterSpacing: '-0.03em' }}>LifeFlow</div>
          <div style={{ fontSize: 14, color: '#7b7b7b', marginTop: 4 }}>Sign in to your account</div>
        </div>

        {/* Card */}
        <div style={{
          background: 'linear-gradient(180deg, rgba(255,255,255,0.03), rgba(255,255,255,0.015))',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: 22, padding: 24,
          boxShadow: '0 10px 30px rgba(0,0,0,0.35)',
        }}>
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontSize: 12, color: '#b6b6b6' }}>Email</label>
              <input
                type="email" required value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                style={inputStyle}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontSize: 12, color: '#b6b6b6' }}>Password</label>
              <input
                type="password" required value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                style={inputStyle}
              />
            </div>

            {error && (
              <div style={{ fontSize: 13, color: '#FF5B5B', background: 'rgba(255,91,91,0.1)', border: '1px solid rgba(255,91,91,0.22)', borderRadius: 10, padding: '10px 12px' }}>
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} style={{
              height: 46, borderRadius: 14, border: 0, fontWeight: 700, fontSize: 15,
              cursor: loading ? 'not-allowed' : 'pointer', fontFamily: 'inherit',
              background: loading ? 'rgba(158,255,87,0.4)' : 'linear-gradient(135deg, #233d16, #9EFF57)',
              color: '#071500', boxShadow: '0 10px 26px rgba(158,255,87,0.22)',
              opacity: loading ? 0.7 : 1,
            }}>
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: 18, fontSize: 13, color: '#7b7b7b' }}>
            No account?{' '}
            <Link href="/auth/sign-up" style={{ color: '#9EFF57', fontWeight: 700, textDecoration: 'none' }}>
              Create one
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

const inputStyle: React.CSSProperties = {
  width: '100%', height: 44, padding: '0 12px', borderRadius: 12,
  border: '1px solid rgba(255,255,255,0.08)',
  background: '#111111', color: '#f5f5f5',
  fontSize: 14, fontFamily: 'inherit', outline: 'none',
  boxSizing: 'border-box',
}

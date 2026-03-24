import Link from 'next/link'

export default function SignUpSuccessPage() {
  return (
    <div style={{
      minHeight: '100vh', background: '#050505', display: 'flex',
      alignItems: 'center', justifyContent: 'center', padding: 24,
      fontFamily: 'Inter, sans-serif',
    }}>
      <div style={{ width: '100%', maxWidth: 400, textAlign: 'center' }}>
        <div style={{
          width: 64, height: 64, borderRadius: 20,
          background: 'rgba(158,255,87,0.12)', border: '1px solid rgba(158,255,87,0.28)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 20px', fontSize: 28,
        }}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#9EFF57" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        <div style={{ fontSize: 24, fontWeight: 800, color: '#f5f5f5', letterSpacing: '-0.03em', marginBottom: 10 }}>
          Check your email
        </div>
        <div style={{ fontSize: 14, color: '#7b7b7b', lineHeight: 1.6, marginBottom: 28 }}>
          We sent a confirmation link to your email address. Click the link to activate your account and start using LifeFlow.
        </div>
        <Link href="/auth/login" style={{
          display: 'inline-block', height: 44, lineHeight: '44px', padding: '0 28px',
          borderRadius: 14, background: 'rgba(255,255,255,0.06)',
          border: '1px solid rgba(255,255,255,0.08)',
          color: '#f5f5f5', fontWeight: 700, fontSize: 14, textDecoration: 'none',
        }}>
          Back to login
        </Link>
      </div>
    </div>
  )
}

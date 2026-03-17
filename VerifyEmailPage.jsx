import { useState, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import axios from 'axios'

export default function VerifyEmailPage() {
  const [params] = useSearchParams()
  const token = params.get('token')
  const [status, setStatus] = useState(token ? 'verifying' : 'noToken')

  useEffect(() => {
    if (token) {
      axios.post('/api/auth/verify-email', { token })
        .then(() => setStatus('success'))
        .catch(() => setStatus('error'))
    }
  }, [token])

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
      <div className="card" style={{ maxWidth: 400, width: '100%', margin: 20 }}>
        <div className="card-body" style={{ padding: 40, textAlign: 'center' }}>
          {status === 'verifying' && (<><div className="spinner" style={{ margin: '0 auto 16px' }} /><p>Verifying your email...</p></>)}
          {status === 'success' && (<><div style={{ fontSize: 56 }}>✅</div><h2 style={{ marginTop: 12, fontFamily: 'var(--font-display)' }}>Email Verified!</h2><p style={{ color: 'var(--text-muted)', marginTop: 8 }}>Your email has been verified successfully.</p><Link to="/" className="btn btn-primary" style={{ marginTop: 20 }}>Go to Homepage</Link></>)}
          {status === 'error' && (<><div style={{ fontSize: 56 }}>❌</div><h2 style={{ marginTop: 12 }}>Verification Failed</h2><p style={{ color: 'var(--text-muted)', marginTop: 8 }}>The link may have expired. Please register again or contact support.</p><Link to="/" className="btn btn-outline" style={{ marginTop: 20 }}>Go Home</Link></>)}
          {status === 'noToken' && (<><div style={{ fontSize: 56 }}>📧</div><h2 style={{ marginTop: 12, fontFamily: 'var(--font-display)' }}>Check Your Email</h2><p style={{ color: 'var(--text-muted)', marginTop: 8 }}>We sent a verification link to your email. Click it to activate your account.</p></>)}
        </div>
      </div>
    </div>
  )
}

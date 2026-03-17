import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div style={{ textAlign: 'center', padding: '80px 24px' }}>
      <div style={{ fontSize: 80, marginBottom: 16 }}>🎓</div>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 48, fontWeight: 800, color: 'var(--primary)', marginBottom: 8 }}>404</h1>
      <h2 style={{ fontSize: 22, marginBottom: 12 }}>Page Not Found</h2>
      <p style={{ color: 'var(--text-muted)', marginBottom: 28, maxWidth: 400, margin: '0 auto 28px' }}>
        Looks like this page doesn't exist or has been moved. Let's get you back on track.
      </p>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
        <Link to="/" className="btn btn-primary">🏠 Go Home</Link>
        <Link to="/forum" className="btn btn-outline">💬 Browse Forum</Link>
      </div>
    </div>
  )
}

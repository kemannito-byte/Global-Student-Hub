import { useState, useEffect } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'

export default function ModDashboardPage() {
  const [tab, setTab] = useState('tickets')
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({})

  useEffect(() => {
    Promise.all([
      axios.get('/api/mod/tickets').catch(() => ({ data: { tickets: [] } })),
      axios.get('/api/mod/stats').catch(() => ({ data: {} })),
    ]).then(([tRes, sRes]) => {
      setTickets(tRes.data.tickets || [])
      setStats(sRes.data)
    }).finally(() => setLoading(false))
  }, [])

  const statCards = [
    { label: 'Open Tickets', value: stats.openTickets || 0, color: '#0ea5e9' },
    { label: 'Pending Verifications', value: stats.pendingVerification || 0, color: '#f59e0b' },
    { label: 'Total Users', value: stats.totalUsers || 0, color: 'var(--primary)' },
    { label: 'Resolved Today', value: stats.resolvedToday || 0, color: 'var(--secondary)' },
  ]

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto' }}>
      <div style={{ marginBottom: 20 }}>
        <div className="badge badge-primary" style={{ marginBottom: 8 }}>🛡️ Moderator Dashboard</div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800 }}>Mod Dashboard</h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 24 }}>
        {statCards.map(s => (
          <div key={s.label} className="card">
            <div className="card-body" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 26, fontWeight: 800, color: s.color, fontFamily: 'var(--font-display)' }}>{s.value}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="tabs" style={{ marginBottom: 16 }}>
        {['tickets', 'verification', 'reports'].map(t => (
          <button key={t} className={`tab-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)} style={{ textTransform: 'capitalize' }}>{t}</button>
        ))}
      </div>

      {tab === 'tickets' && (
        <div>
          {loading ? <div style={{ textAlign: 'center', padding: 40 }}><div className="spinner" style={{ margin: '0 auto' }} /></div> :
            tickets.length === 0 ? (
              <div className="empty-state"><div className="empty-state-icon">🎉</div><h3>All caught up!</h3><p>No open tickets to review.</p></div>
            ) : tickets.map(t => (
              <Link key={t._id} to={`/tickets/${t._id}`} style={{ textDecoration: 'none', display: 'block' }}>
                <div className="card" style={{ marginBottom: 8 }}>
                  <div className="card-body" style={{ padding: '14px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
                        <span className="badge badge-gray">{t.category}</span>
                        <span className="badge badge-warning" style={{ textTransform: 'capitalize' }}>{t.priority}</span>
                      </div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{t.title}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{t.isAnonymous ? 'Anonymous' : t.author?.username}</div>
                    </div>
                    <span className="btn btn-primary btn-sm">Claim & Respond</span>
                  </div>
                </div>
              </Link>
            ))}
        </div>
      )}

      {tab === 'verification' && (
        <div className="card">
          <div className="card-body" style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>✅</div>
            <h3>No pending verifications</h3>
            <p>All student ID submissions have been reviewed</p>
          </div>
        </div>
      )}

      {tab === 'reports' && (
        <div className="card">
          <div className="card-body" style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>🛡️</div>
            <h3>No active reports</h3>
            <p>Community is all clear!</p>
          </div>
        </div>
      )}
    </div>
  )
}

import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import Avatar from '../components/ui/Avatar'
import { formatDistanceToNow } from 'date-fns'

const STATS = [
  { value: '12,400+', label: 'Students' },
  { value: '850+', label: 'Universities' },
  { value: '48', label: 'Countries' },
  { value: '3,200+', label: 'Threads' },
]

const TRENDING_TAGS = ['UCAS', 'Visa Help', 'GRE Tips', 'Study Abroad', 'Scholarships', 'Mental Health', 'Part-time Jobs', 'IELTS']

export default function HomePage() {
  const { user } = useAuth()
  const [threads, setThreads] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    axios.get('/api/threads?limit=12&sort=hot').then(r => {
      setThreads(r.data.threads || [])
    }).catch(() => setThreads([])).finally(() => setLoading(false))
  }, [])

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto' }}>
      {/* Hero */}
      {!user && (
        <div style={{ background: 'linear-gradient(135deg, #1a56db 0%, #2563eb 60%, #0ea5e9 100%)', borderRadius: 'var(--radius-lg)', padding: '40px 36px', marginBottom: 24, color: 'white', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: -40, right: -40, width: 200, height: 200, borderRadius: '50%', background: 'rgba(255,255,255,0.07)' }} />
          <div style={{ position: 'absolute', bottom: -20, right: 80, width: 120, height: 120, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
          <div style={{ position: 'relative' }}>
            <div className="badge" style={{ background: 'rgba(255,255,255,0.2)', color: 'white', marginBottom: 12 }}>🌍 Global Student Community</div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 800, marginBottom: 10, lineHeight: 1.2 }}>
              Welcome. Whatever brought<br />you here — <em>you are in the right place.</em>
            </h1>
            <p style={{ opacity: 0.88, maxWidth: 500, fontSize: 15, marginBottom: 24, lineHeight: 1.6 }}>
              This is a place without judgment. Ask your question. Tell your story. Reach out for help. Someone here has been exactly where you are — and they are ready to show up for you.
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              <Link to="/register" className="btn btn-lg" style={{ background: 'white', color: 'var(--primary)', fontWeight: 700 }}>Join Free Today</Link>
              <Link to="/forum" className="btn btn-lg" style={{ background: 'rgba(255,255,255,0.15)', color: 'white', border: '1.5px solid rgba(255,255,255,0.3)' }}>Browse Discussions</Link>
            </div>
          </div>
        </div>
      )}

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 24 }}>
        {STATS.map(s => (
          <div key={s.label} className="card">
            <div className="card-body" style={{ textAlign: 'center', padding: '16px 12px' }}>
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="layout-content">
        {/* Main feed */}
        <div>
          {/* Trending tags */}
          <div className="card" style={{ marginBottom: 16 }}>
            <div className="card-header">
              <span style={{ fontWeight: 700, fontSize: 14 }}>🔥 Trending Topics</span>
              <Link to="/forum" style={{ fontSize: 12 }}>See all →</Link>
            </div>
            <div className="card-body">
              <div className="category-pills">
                {TRENDING_TAGS.map(t => (
                  <Link key={t} to={`/forum?tag=${encodeURIComponent(t)}`} className="category-pill">{t}</Link>
                ))}
              </div>
            </div>
          </div>

          {/* Quick actions */}
          {user && (
            <div className="card" style={{ marginBottom: 16 }}>
              <div className="card-body" style={{ display: 'flex', gap: 8 }}>
                <Link to="/forum/new" className="btn btn-outline btn-sm">✏️ Start Discussion</Link>
                <Link to="/tickets/new" className="btn btn-secondary btn-sm">🎫 Request Help</Link>
                <Link to="/communities" className="btn btn-ghost btn-sm">🎓 Find Community</Link>
              </div>
            </div>
          )}

          {/* Latest threads */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700 }}>Latest Discussions</h2>
            <Link to="/forum" style={{ fontSize: 13 }}>View all →</Link>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: 40 }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
          ) : threads.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">💬</div>
              <h3>No discussions yet</h3>
              <p>Be the first to start a conversation!</p>
              <Link to="/forum/new" className="btn btn-primary" style={{ marginTop: 12 }}>Start Discussion</Link>
            </div>
          ) : (
            threads.map(thread => <ThreadCard key={thread._id} thread={thread} />)
          )}
        </div>

        {/* Right sidebar */}
        <div className="sidebar-right">
          <div className="sidebar-sticky">
            {/* Featured professionals */}
            <div className="card" style={{ marginBottom: 16 }}>
              <div className="card-header">
                <span style={{ fontWeight: 700, fontSize: 14 }}>🌟 Top Helpers</span>
              </div>
              <div style={{ padding: '8px 0' }}>
                {[
                  { name: 'Dr. Sarah K.', role: 'Academic Advisor', count: 142 },
                  { name: 'James Liu', role: 'Career Counselor', count: 98 },
                  { name: 'Priya Nair', role: 'Visa Expert', count: 76 },
                  { name: 'Tom Fischer', role: 'Moderator', count: 234 },
                ].map(h => (
                  <div key={h.name} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 14px' }}>
                    <Avatar user={{ username: h.name }} size="sm" />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{h.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{h.role}</div>
                    </div>
                    <span className="badge badge-primary">{h.count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Popular communities */}
            <div className="card" style={{ marginBottom: 16 }}>
              <div className="card-header">
                <span style={{ fontWeight: 700, fontSize: 14 }}>🏫 Top Communities</span>
                <Link to="/communities" style={{ fontSize: 12 }}>All →</Link>
              </div>
              <div style={{ padding: '8px 0' }}>
                {[
                  { name: 'MIT', members: 3420, flag: '🇺🇸' },
                  { name: 'Oxford', members: 2870, flag: '🇬🇧' },
                  { name: 'University of Toronto', members: 1940, flag: '🇨🇦' },
                  { name: 'NUS Singapore', members: 1560, flag: '🇸🇬' },
                  { name: 'TU Munich', members: 1230, flag: '🇩🇪' },
                ].map(c => (
                  <Link key={c.name} to={`/communities/${c.name.toLowerCase().replace(/\s+/g,'-')}`}
                    style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '7px 14px', textDecoration: 'none', color: 'var(--text)' }}>
                    <span style={{ fontSize: 18 }}>{c.flag}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{c.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{c.members.toLocaleString()} members</div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Help categories */}
            <div className="card">
              <div className="card-header">
                <span style={{ fontWeight: 700, fontSize: 14 }}>🎫 Get Help With</span>
              </div>
              <div className="card-body" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                {[
                  { icon: '📚', label: 'Academics' },
                  { icon: '💼', label: 'Career' },
                  { icon: '🧠', label: 'Wellness' },
                  { icon: '🛂', label: 'Visa Help' },
                  { icon: '💻', label: 'Technical' },
                  { icon: '🏢', label: 'Admin' },
                ].map(h => (
                  <Link key={h.label} to={`/tickets/new?category=${h.label}`}
                    style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 10px', background: 'var(--bg)', borderRadius: 'var(--radius-sm)', fontSize: 12, fontWeight: 500, color: 'var(--text)', textDecoration: 'none', border: '1px solid var(--border)' }}>
                    <span>{h.icon}</span>{h.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function ThreadCard({ thread }) {
  return (
    <div className="thread-card fade-in">
      <div className="thread-card-inner">
        <div style={{ paddingTop: 2 }}>
          <Avatar user={thread.author} size="sm" />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="thread-meta">
            <span style={{ fontWeight: 600 }}>{thread.author?.username || 'Anonymous'}</span>
            {thread.author?.verificationLevel >= 2 && <span className="badge badge-success" style={{ fontSize: 9 }}>✓</span>}
            <span>•</span>
            <span>{thread.category}</span>
            <span>•</span>
            <span>{thread.createdAt ? formatDistanceToNow(new Date(thread.createdAt), { addSuffix: true }) : 'recently'}</span>
          </div>
          <Link to={`/forum/${thread._id}`} className="thread-title" style={{ display: 'block', textDecoration: 'none' }}>
            {thread.isAnonymous ? '[Anonymous]' : thread.title}
          </Link>
          <p className="thread-preview" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {thread.content}
          </p>
          <div className="thread-footer">
            <span className="thread-stat">👍 {thread.upvotes || 0}</span>
            <span className="thread-stat">💬 {thread.replyCount || 0}</span>
            <span className="thread-stat">👁 {thread.views || 0}</span>
            {thread.tags?.slice(0,3).map(tag => <span key={tag} className="tag">{tag}</span>)}
          </div>
        </div>
      </div>
    </div>
  )
}

import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import Avatar from '../components/ui/Avatar'
import { formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'

export default function ProfilePage() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)
  const [threads, setThreads] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('posts')

  const isOwn = user?._id === id

  useEffect(() => {
    setLoading(true)
    Promise.all([
      axios.get(`/api/users/${id}`),
      axios.get(`/api/users/${id}/threads`)
    ]).then(([uRes, tRes]) => {
      setProfile(uRes.data)
      setThreads(tRes.data.threads || [])
    }).catch(() => {}).finally(() => setLoading(false))
  }, [id])

  const handleMessage = () => {
    if (!user) { toast.error('Please log in'); return }
    navigate(`/messages/${id}`)
  }

  if (loading) return <div style={{ textAlign: 'center', padding: 60 }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
  if (!profile) return <div className="empty-state"><h3>User not found</h3></div>

  const roleColors = { moderator: 'var(--primary)', professional: 'var(--secondary)', admin: '#8b5cf6' }
  const roleColor = roleColors[profile.role] || 'var(--text-muted)'

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      {/* Profile card */}
      <div className="card" style={{ marginBottom: 20, overflow: 'hidden' }}>
        <div style={{ height: 80, background: 'linear-gradient(135deg, var(--primary-light), #c7d7ff)' }} />
        <div style={{ padding: '0 24px 20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: -24, marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
            <div style={{ border: '3px solid white', borderRadius: '50%', background: 'white' }}>
              <Avatar user={profile} size="xl" />
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              {isOwn ? (
                <Link to="/settings" className="btn btn-outline btn-sm">⚙️ Edit Profile</Link>
              ) : (
                <>
                  <button onClick={handleMessage} className="btn btn-primary btn-sm">💬 Message</button>
                </>
              )}
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800 }}>{profile.username}</h1>
              {profile.verificationLevel >= 2 && <span className="badge badge-success">✓ Verified Student</span>}
              {profile.role && profile.role !== 'user' && (
                <span className="badge" style={{ background: `${roleColor}22`, color: roleColor, textTransform: 'capitalize' }}>{profile.role}</span>
              )}
            </div>
            {profile.university && <div style={{ color: 'var(--text-muted)', fontSize: 14, marginTop: 4 }}>🎓 {profile.university}</div>}
            {profile.fieldOfStudy && <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>📖 {profile.fieldOfStudy}</div>}
            {profile.country && <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>📍 {profile.country}</div>}
            {profile.bio && <p style={{ marginTop: 10, fontSize: 14, lineHeight: 1.6, maxWidth: 500 }}>{profile.bio}</p>}

            {profile.expertise?.length > 0 && (
              <div style={{ marginTop: 12 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', marginRight: 8 }}>Expertise:</span>
                {profile.expertise.map(e => <span key={e} className="badge badge-primary" style={{ marginRight: 4 }}>{e}</span>)}
              </div>
            )}
          </div>

          {/* Stats row */}
          <div style={{ display: 'flex', gap: 24, marginTop: 16, padding: '14px 0', borderTop: '1px solid var(--border)' }}>
            {[
              { label: 'Posts', value: profile.postCount || 0 },
              { label: 'Replies', value: profile.replyCount || 0 },
              { label: 'Helpful', value: profile.helpfulCount || 0 },
              { label: 'Joined', value: profile.createdAt ? formatDistanceToNow(new Date(profile.createdAt), { addSuffix: true }) : '' },
            ].map(s => (
              <div key={s.label} className="stat-box">
                <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--text)', fontFamily: 'var(--font-display)' }}>{s.value}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="tabs" style={{ padding: '0 24px', borderTop: '1px solid var(--border)' }}>
          {['posts', 'about'].map(t => (
            <button key={t} className={`tab-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)} style={{ textTransform: 'capitalize' }}>{t}</button>
          ))}
        </div>
      </div>

      {tab === 'posts' && (
        <div>
          {threads.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📝</div>
              <h3>No posts yet</h3>
            </div>
          ) : threads.map(t => (
            <div key={t._id} className="thread-card">
              <div className="thread-card-inner">
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="thread-meta">
                    <span className="badge badge-gray">{t.category}</span>
                    <span>•</span>
                    <span>{t.createdAt ? formatDistanceToNow(new Date(t.createdAt), { addSuffix: true }) : ''}</span>
                  </div>
                  <Link to={`/forum/${t._id}`} className="thread-title" style={{ display: 'block', textDecoration: 'none' }}>{t.title}</Link>
                  <div className="thread-footer">
                    <span className="thread-stat">👍 {t.upvotes || 0}</span>
                    <span className="thread-stat">💬 {t.replyCount || 0}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'about' && (
        <div className="card">
          <div className="card-body" style={{ padding: 20 }}>
            {[
              { label: 'University', value: profile.university },
              { label: 'Field of Study', value: profile.fieldOfStudy },
              { label: 'Country', value: profile.country },
              { label: 'Role', value: profile.role, capitalize: true },
              { label: 'Verification', value: profile.verificationLevel >= 2 ? 'Verified Student' : profile.verificationLevel === 1 ? 'Email Verified' : 'Unverified' },
            ].filter(f => f.value).map(f => (
              <div key={f.label} style={{ display: 'flex', gap: 16, padding: '10px 0', borderBottom: '1px solid var(--border-light)' }}>
                <div style={{ width: 120, fontWeight: 600, fontSize: 13, color: 'var(--text-muted)', flexShrink: 0 }}>{f.label}</div>
                <div style={{ fontSize: 14, textTransform: f.capitalize ? 'capitalize' : undefined }}>{f.value}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

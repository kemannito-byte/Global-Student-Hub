import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import Avatar from '../components/ui/Avatar'
import { formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'

export default function CommunityPage() {
  const { slug } = useParams()
  const { user } = useAuth()
  const [community, setCommunity] = useState(null)
  const [threads, setThreads] = useState([])
  const [loading, setLoading] = useState(true)
  const [joined, setJoined] = useState(false)
  const [tab, setTab] = useState('discussions')

  useEffect(() => {
    setLoading(true)
    Promise.all([
      axios.get(`/api/communities/${slug}`).catch(() => ({ data: mockCommunity(slug) })),
      axios.get(`/api/communities/${slug}/threads`).catch(() => ({ data: { threads: [] } }))
    ]).then(([cRes, tRes]) => {
      setCommunity(cRes.data)
      setThreads(tRes.data.threads || [])
      setJoined(cRes.data.isMember || false)
    }).finally(() => setLoading(false))
  }, [slug])

  const handleJoin = async () => {
    if (!user) { toast.error('Please log in to join communities'); return }
    try {
      await axios.post(`/api/communities/${slug}/join`)
      setJoined(j => !j)
      setCommunity(c => ({ ...c, memberCount: (c.memberCount || 0) + (joined ? -1 : 1) }))
      toast.success(joined ? 'Left community' : 'Joined community!')
    } catch { toast.error('Failed to update membership') }
  }

  if (loading) return <div style={{ textAlign: 'center', padding: 60 }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
  if (!community) return <div className="empty-state"><h3>Community not found</h3><Link to="/communities">← All Communities</Link></div>

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto' }}>
      {/* Community header */}
      <div className="card" style={{ marginBottom: 20, overflow: 'hidden' }}>
        <div style={{ height: 100, background: 'linear-gradient(135deg, var(--primary) 0%, #2563eb 100%)', position: 'relative' }}>
          <div style={{ position: 'absolute', bottom: -30, left: 24, width: 60, height: 60, background: 'white', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, boxShadow: 'var(--shadow)' }}>
            {community.flag || '🎓'}
          </div>
        </div>
        <div style={{ padding: '40px 24px 20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800 }}>{community.name}</h1>
              <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>{community.country} {community.type && `• ${community.type}`}</p>
              {community.description && <p style={{ fontSize: 14, marginTop: 6, maxWidth: 500 }}>{community.description}</p>}
            </div>
            <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontWeight: 800, fontSize: 18, color: 'var(--primary)' }}>{(community.memberCount || 0).toLocaleString()}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Members</div>
              </div>
              <div style={{ width: 1, background: 'var(--border)', margin: '0 12px' }} />
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontWeight: 800, fontSize: 18, color: 'var(--secondary)' }}>{(community.threadCount || 0).toLocaleString()}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Threads</div>
              </div>
              <div style={{ width: 1, background: 'var(--border)', margin: '0 12px' }} />
              <button onClick={handleJoin} className={`btn ${joined ? 'btn-outline' : 'btn-primary'}`}>
                {joined ? '✓ Joined' : '+ Join'}
              </button>
            </div>
          </div>
        </div>
        <div className="tabs" style={{ padding: '0 24px', borderTop: '1px solid var(--border)' }}>
          {['discussions', 'events', 'members'].map(t => (
            <button key={t} className={`tab-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)} style={{ textTransform: 'capitalize' }}>{t}</button>
          ))}
        </div>
      </div>

      <div className="layout-content">
        <div>
          {tab === 'discussions' && (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <span style={{ fontWeight: 600, fontSize: 14 }}>{threads.length} discussions</span>
                {user && <Link to={`/forum/new?community=${slug}`} className="btn btn-primary btn-sm">+ New Discussion</Link>}
              </div>
              {threads.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon">💬</div>
                  <h3>No discussions yet</h3>
                  <p>Start a conversation for {community.name} students</p>
                  {user && <Link to={`/forum/new?community=${slug}`} className="btn btn-primary" style={{ marginTop: 12 }}>Start Discussion</Link>}
                </div>
              ) : threads.map(t => (
                <div key={t._id} className="thread-card">
                  <div className="thread-card-inner">
                    <Avatar user={t.isAnonymous ? null : t.author} size="sm" />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="thread-meta">
                        <span style={{ fontWeight: 600 }}>{t.isAnonymous ? 'Anonymous' : t.author?.username}</span>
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
            </>
          )}

          {tab === 'events' && (
            <div className="empty-state">
              <div className="empty-state-icon">📅</div>
              <h3>No upcoming events</h3>
              <p>Events posted by moderators will appear here</p>
            </div>
          )}

          {tab === 'members' && (
            <div className="card">
              <div className="card-header"><span style={{ fontWeight: 700 }}>Community Members</span></div>
              <div style={{ padding: '8px 0' }}>
                {(community.recentMembers || []).map(m => (
                  <div key={m._id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 16px' }}>
                    <Avatar user={m} size="sm" />
                    <div>
                      <Link to={`/profile/${m._id}`} style={{ fontWeight: 600, fontSize: 14 }}>{m.username}</Link>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{m.fieldOfStudy || 'Student'}</div>
                    </div>
                  </div>
                ))}
                {(!community.recentMembers || community.recentMembers.length === 0) && (
                  <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 14 }}>No member data available</div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right sidebar */}
        <div className="sidebar-right">
          <div className="sidebar-sticky">
            <div className="card" style={{ marginBottom: 16 }}>
              <div className="card-header"><span style={{ fontWeight: 700 }}>About</span></div>
              <div className="card-body">
                <div style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6 }}>
                  {community.description || `Welcome to the ${community.name} community on GlobalStudentHub. Connect with fellow students, share experiences, and get help.`}
                </div>
                {community.website && (
                  <a href={community.website} target="_blank" rel="noopener noreferrer" style={{ display: 'block', marginTop: 10, fontSize: 13 }}>🌐 University Website</a>
                )}
              </div>
            </div>

            <div className="card">
              <div className="card-header"><span style={{ fontWeight: 700 }}>Moderators</span></div>
              <div style={{ padding: '8px 0' }}>
                {(community.moderators || [{ username: 'GlobalMod', role: 'Global Moderator' }]).map(mod => (
                  <div key={mod.username || mod._id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 14px' }}>
                    <Avatar user={mod} size="sm" />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{mod.username}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{mod.role || 'Moderator'}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function mockCommunity(slug) {
  const names = {
    'mit': { name: 'MIT', flag: '🇺🇸', country: 'USA', memberCount: 3420, threadCount: 892 },
    'oxford': { name: 'University of Oxford', flag: '🇬🇧', country: 'UK', memberCount: 2870, threadCount: 654 },
    'toronto': { name: 'University of Toronto', flag: '🇨🇦', country: 'Canada', memberCount: 1940, threadCount: 432 },
    'nus': { name: 'NUS Singapore', flag: '🇸🇬', country: 'Singapore', memberCount: 1560, threadCount: 378 },
  }
  return names[slug] || { name: slug.replace(/-/g, ' '), flag: '🎓', country: '', memberCount: 0, threadCount: 0 }
}

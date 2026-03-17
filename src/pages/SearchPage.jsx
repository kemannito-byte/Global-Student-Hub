import { useState, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import axios from 'axios'
import Avatar from '../components/ui/Avatar'

export default function SearchPage() {
  const [params] = useSearchParams()
  const query = params.get('q') || ''
  const [results, setResults] = useState({ threads: [], users: [], communities: [] })
  const [loading, setLoading] = useState(false)
  const [tab, setTab] = useState('threads')

  useEffect(() => {
    if (!query) return
    setLoading(true)
    axios.get(`/api/search?q=${encodeURIComponent(query)}`).then(r => {
      setResults(r.data)
    }).catch(() => {}).finally(() => setLoading(false))
  }, [query])

  if (!query) return (
    <div className="empty-state">
      <div className="empty-state-icon">🔍</div>
      <h3>Search GlobalStudentHub</h3>
      <p>Use the search bar above to find discussions, users, and communities</p>
    </div>
  )

  const total = (results.threads?.length || 0) + (results.users?.length || 0) + (results.communities?.length || 0)

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 800, marginBottom: 4 }}>
        Results for "{query}"
      </h1>
      <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 20 }}>{total} results found</p>

      <div className="tabs" style={{ marginBottom: 16 }}>
        {[
          ['threads', 'Discussions (' + (results.threads?.length || 0) + ')'],
          ['users', 'Users (' + (results.users?.length || 0) + ')'],
          ['communities', 'Communities (' + (results.communities?.length || 0) + ')']
        ].map(([k, v]) => (
          <button key={k} className={'tab-btn ' + (tab === k ? 'active' : '')} onClick={() => setTab(k)}>{v}</button>
        ))}
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 40 }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
      ) : (
        <div>
          {tab === 'threads' && (
            results.threads?.length === 0
              ? <div className="empty-state"><div className="empty-state-icon">💬</div><h3>No discussions found</h3></div>
              : results.threads?.map(t => (
                <div key={t._id} className="thread-card" style={{ marginBottom: 8 }}>
                  <div className="thread-card-inner">
                    <div style={{ flex: 1 }}>
                      <div className="thread-meta"><span className="badge badge-gray">{t.category}</span></div>
                      <Link to={'/forum/' + t._id} className="thread-title" style={{ display: 'block', textDecoration: 'none' }}>{t.title}</Link>
                      <p className="thread-preview">{t.content?.substring(0, 150)}...</p>
                      <div className="thread-footer">
                        <span className="thread-stat">👍 {t.upvotes || 0}</span>
                        <span className="thread-stat">💬 {t.replyCount || 0}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
          )}
          {tab === 'users' && (
            results.users?.length === 0
              ? <div className="empty-state"><div className="empty-state-icon">👤</div><h3>No users found</h3></div>
              : results.users?.map(u => (
                <Link key={u._id} to={'/profile/' + u._id} style={{ textDecoration: 'none', display: 'block' }}>
                  <div className="card" style={{ marginBottom: 8 }}>
                    <div className="card-body" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 14 }}>
                      <Avatar user={u} size="md" />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: 14 }}>{u.username}</div>
                        <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{u.university || 'Student'}{u.country ? ' • ' + u.country : ''}</div>
                      </div>
                      {u.verificationLevel >= 2 && <span className="badge badge-success">✓ Verified</span>}
                    </div>
                  </div>
                </Link>
              ))
          )}
          {tab === 'communities' && (
            results.communities?.length === 0
              ? <div className="empty-state"><div className="empty-state-icon">🎓</div><h3>No communities found</h3></div>
              : results.communities?.map(c => (
                <Link key={c._id || c.slug} to={'/communities/' + c.slug} style={{ textDecoration: 'none', display: 'block' }}>
                  <div className="card" style={{ marginBottom: 8 }}>
                    <div className="card-body" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 14 }}>
                      <span style={{ fontSize: 28 }}>{c.flag || '🎓'}</span>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 14 }}>{c.name}</div>
                        <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{c.country} • {(c.memberCount || 0).toLocaleString()} members</div>
                      </div>
                    </div>
                  </div>
                </Link>
              ))
          )}
        </div>
      )}
    </div>
  )
}

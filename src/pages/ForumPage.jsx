import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import Avatar from '../components/ui/Avatar'
import { formatDistanceToNow } from 'date-fns'

const CATEGORIES = ['All', 'Academic Support', 'Career Advice', 'Mental Wellness', 'Technical Issues', 'Visa & Immigration', 'Campus Life', 'Study Tips', 'Scholarships', 'General']
const SORT_OPTIONS = [{ value: 'hot', label: '🔥 Hot' }, { value: 'new', label: '🆕 New' }, { value: 'top', label: '⭐ Top' }]

export default function ForumPage() {
  const { user } = useAuth()
  const [params, setParams] = useSearchParams()
  const [threads, setThreads] = useState([])
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)

  const category = params.get('category') || 'All'
  const sort = params.get('sort') || 'hot'

  useEffect(() => {
    setLoading(true)
    setPage(1)
    const q = new URLSearchParams({ sort, limit: 20, page: 1 })
    if (category && category !== 'All') q.set('category', category)
    axios.get(`/api/threads?${q}`).then(r => {
      setThreads(r.data.threads || [])
      setTotal(r.data.total || 0)
    }).catch(() => setThreads([])).finally(() => setLoading(false))
  }, [category, sort])

  const setCategory = (c) => { params.set('category', c); params.delete('page'); setParams(params) }
  const setSort = (s) => { params.set('sort', s); setParams(params) }

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      {/* Page header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800 }}>Discussion Forum</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>{total.toLocaleString()} discussions</p>
        </div>
        {user && <Link to="/forum/new" className="btn btn-primary">✏️ New Discussion</Link>}
      </div>

      {/* Category filter */}
      <div className="card" style={{ marginBottom: 12 }}>
        <div className="card-body" style={{ padding: '10px 14px', overflowX: 'auto' }}>
          <div style={{ display: 'flex', gap: 6, minWidth: 'max-content' }}>
            {CATEGORIES.map(c => (
              <button key={c} onClick={() => setCategory(c)} className={`category-pill ${category === c ? 'active' : ''}`}>{c}</button>
            ))}
          </div>
        </div>
      </div>

      {/* Sort */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 12 }}>
        {SORT_OPTIONS.map(o => (
          <button key={o.value} onClick={() => setSort(o.value)} className={`btn btn-sm ${sort === o.value ? 'btn-primary' : 'btn-ghost'}`}>{o.label}</button>
        ))}
      </div>

      {/* Threads */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: 60 }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
      ) : threads.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">💬</div>
          <h3>No discussions yet</h3>
          <p>Start the conversation!</p>
          {user && <Link to="/forum/new" className="btn btn-primary" style={{ marginTop: 12 }}>Start Discussion</Link>}
        </div>
      ) : (
        <div>
          {threads.map(t => <ThreadCard key={t._id} thread={t} />)}
          {threads.length < total && (
            <div style={{ textAlign: 'center', marginTop: 16 }}>
              <button className="btn btn-outline" onClick={() => setPage(p => p + 1)}>Load more</button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function ThreadCard({ thread }) {
  return (
    <div className="thread-card fade-in">
      <div className="thread-card-inner">
        <div style={{ paddingTop: 2 }}>
          <Avatar user={thread.isAnonymous ? null : thread.author} size="sm" />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="thread-meta">
            <span style={{ fontWeight: 600 }}>{thread.isAnonymous ? 'Anonymous' : thread.author?.username}</span>
            {thread.author?.verificationLevel >= 2 && !thread.isAnonymous && <span className="badge badge-success" style={{ fontSize: 9 }}>✓</span>}
            <span>•</span>
            <span className="badge badge-gray">{thread.category}</span>
            <span>•</span>
            <span>{thread.createdAt ? formatDistanceToNow(new Date(thread.createdAt), { addSuffix: true }) : 'recently'}</span>
          </div>
          <Link to={`/forum/${thread._id}`} className="thread-title" style={{ display: 'block', textDecoration: 'none' }}>
            {thread.isPinned && <span style={{ color: 'var(--primary)', marginRight: 6 }}>📌</span>}
            {thread.title}
          </Link>
          <p className="thread-preview" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {thread.content}
          </p>
          <div className="thread-footer">
            <span className="thread-stat">👍 {thread.upvotes || 0}</span>
            <span className="thread-stat">💬 {thread.replyCount || 0}</span>
            <span className="thread-stat">👁 {thread.views || 0}</span>
            <div style={{ marginLeft: 'auto', display: 'flex', gap: 4 }}>
              {thread.tags?.slice(0,3).map(tag => <span key={tag} className="tag">#{tag}</span>)}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

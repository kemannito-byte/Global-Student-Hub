import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import Avatar from '../components/ui/Avatar'
import { formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'

export default function ThreadPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const [thread, setThread] = useState(null)
  const [replies, setReplies] = useState([])
  const [loading, setLoading] = useState(true)
  const [replyText, setReplyText] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [isAnon, setIsAnon] = useState(false)

  useEffect(() => {
    setLoading(true)
    Promise.all([
      axios.get(`/api/threads/${id}`),
      axios.get(`/api/threads/${id}/replies`)
    ]).then(([tRes, rRes]) => {
      setThread(tRes.data)
      setReplies(rRes.data.replies || [])
    }).catch(() => {}).finally(() => setLoading(false))
  }, [id])

  const handleVote = async (type) => {
    if (!user) { toast.error('Please log in to vote'); return }
    try {
      const { data } = await axios.post(`/api/threads/${id}/vote`, { type })
      setThread(t => ({ ...t, upvotes: data.upvotes, downvotes: data.downvotes }))
    } catch { toast.error('Failed to vote') }
  }

  const handleReplyVote = async (replyId, type) => {
    if (!user) { toast.error('Please log in to vote'); return }
    try {
      const { data } = await axios.post(`/api/replies/${replyId}/vote`, { type })
      setReplies(rs => rs.map(r => r._id === replyId ? { ...r, upvotes: data.upvotes } : r))
    } catch {}
  }

  const handleSubmitReply = async (e) => {
    e.preventDefault()
    if (!replyText.trim()) return
    setSubmitting(true)
    try {
      const { data } = await axios.post(`/api/threads/${id}/replies`, { content: replyText, isAnonymous: isAnon })
      setReplies(rs => [...rs, data])
      setReplyText('')
      toast.success('Reply posted!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post reply')
    } finally { setSubmitting(false) }
  }

  if (loading) return <div style={{ textAlign: 'center', padding: 60 }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
  if (!thread) return <div className="empty-state"><h3>Thread not found</h3><Link to="/forum">← Back to forum</Link></div>

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <div style={{ marginBottom: 12 }}>
        <Link to="/forum" style={{ fontSize: 13, color: 'var(--text-muted)' }}>← Forum</Link>
        <span style={{ color: 'var(--text-muted)', margin: '0 6px' }}>/</span>
        <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{thread.category}</span>
      </div>

      {/* Thread */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-body" style={{ padding: 24 }}>
          <div style={{ display: 'flex', gap: 16 }}>
            {/* Votes */}
            <div className="thread-votes">
              <button className={`vote-btn ${thread.userVote === 1 ? 'active' : ''}`} onClick={() => handleVote(1)}>▲</button>
              <span className="vote-count">{(thread.upvotes || 0) - (thread.downvotes || 0)}</span>
              <button className="vote-btn" onClick={() => handleVote(-1)}>▼</button>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <span className="badge badge-gray">{thread.category}</span>
                {thread.isPinned && <span className="badge badge-primary">📌 Pinned</span>}
                {thread.isSolved && <span className="badge badge-success">✅ Solved</span>}
              </div>
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800, marginBottom: 8 }}>{thread.title}</h1>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16, fontSize: 13, color: 'var(--text-muted)' }}>
                <Avatar user={thread.isAnonymous ? null : thread.author} size="sm" />
                <span style={{ fontWeight: 600 }}>{thread.isAnonymous ? 'Anonymous' : thread.author?.username}</span>
                {thread.author?.university && !thread.isAnonymous && (
                  <><span>•</span><span>🎓 {thread.author.university}</span></>
                )}
                <span>•</span>
                <span>{thread.createdAt ? formatDistanceToNow(new Date(thread.createdAt), { addSuffix: true }) : ''}</span>
                <span>•</span>
                <span>👁 {thread.views || 0} views</span>
              </div>
              <div style={{ fontSize: 15, lineHeight: 1.8, whiteSpace: 'pre-wrap', color: 'var(--text)' }}>{thread.content}</div>
              {thread.tags?.length > 0 && (
                <div style={{ display: 'flex', gap: 6, marginTop: 16, flexWrap: 'wrap' }}>
                  {thread.tags.map(t => <span key={t} className="tag">#{t}</span>)}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Replies */}
      <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 12 }}>💬 {replies.length} {replies.length === 1 ? 'Reply' : 'Replies'}</h2>

      {replies.map(reply => (
        <div key={reply._id} className="card" style={{ marginBottom: 10, border: reply.isBestAnswer ? '2px solid var(--secondary)' : undefined }}>
          {reply.isBestAnswer && (
            <div style={{ background: 'var(--secondary-light)', padding: '6px 16px', fontSize: 12, fontWeight: 600, color: 'var(--secondary)', borderRadius: 'var(--radius) var(--radius) 0 0' }}>
              ✅ Best Answer
            </div>
          )}
          <div className="card-body" style={{ padding: '16px 20px' }}>
            <div style={{ display: 'flex', gap: 12 }}>
              <div className="thread-votes">
                <button className="vote-btn" onClick={() => handleReplyVote(reply._id, 1)}>▲</button>
                <span className="vote-count">{reply.upvotes || 0}</span>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                  <Avatar user={reply.isAnonymous ? null : reply.author} size="sm" />
                  <span style={{ fontWeight: 600, fontSize: 14 }}>{reply.isAnonymous ? 'Anonymous' : reply.author?.username}</span>
                  {reply.author?.role === 'moderator' && <span className="badge badge-primary">MOD</span>}
                  {reply.author?.role === 'professional' && <span className="badge badge-success">PRO</span>}
                  {reply.author?.verificationLevel >= 2 && !reply.isAnonymous && <span className="badge badge-success" style={{ fontSize: 9 }}>✓</span>}
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{reply.createdAt ? formatDistanceToNow(new Date(reply.createdAt), { addSuffix: true }) : ''}</span>
                </div>
                <div style={{ fontSize: 14, lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{reply.content}</div>
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* Reply form */}
      {user ? (
        <div className="card" style={{ marginTop: 20 }}>
          <div className="card-header"><span style={{ fontWeight: 700 }}>💬 Post a Reply</span></div>
          <div className="card-body" style={{ padding: 20 }}>
            <form onSubmit={handleSubmitReply}>
              <textarea
                className="form-textarea"
                placeholder="Share your thoughts, advice, or ask a follow-up question..."
                value={replyText}
                onChange={e => setReplyText(e.target.value)}
                rows={5}
                required
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, cursor: 'pointer' }}>
                  <input type="checkbox" checked={isAnon} onChange={e => setIsAnon(e.target.checked)} />
                  Reply anonymously
                </label>
                <button type="submit" className="btn btn-primary" disabled={submitting || !replyText.trim()}>
                  {submitting ? 'Posting...' : 'Post Reply'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : (
        <div className="card" style={{ marginTop: 16, textAlign: 'center', padding: 24 }}>
          <p style={{ color: 'var(--text-muted)', marginBottom: 12 }}>Join the discussion — it's free!</p>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
            <Link to="/login" className="btn btn-outline">Log In</Link>
            <Link to="/register" className="btn btn-primary">Join Free</Link>
          </div>
        </div>
      )}
    </div>
  )
}

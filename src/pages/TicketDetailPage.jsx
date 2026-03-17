import { useState, useEffect, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import Avatar from '../components/ui/Avatar'
import { formatDistanceToNow, format } from 'date-fns'
import toast from 'react-hot-toast'

const STATUS_COLORS = { open: '#0ea5e9', 'in-progress': '#f59e0b', resolved: '#0e9f6e', closed: '#94a3b8' }

export default function TicketDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const [ticket, setTicket] = useState(null)
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState('')
  const [sending, setSending] = useState(false)
  const bottomRef = useRef(null)
  const isHelper = ['moderator', 'admin', 'professional'].includes(user?.role)

  useEffect(() => {
    setLoading(true)
    Promise.all([
      axios.get(`/api/tickets/${id}`),
      axios.get(`/api/tickets/${id}/messages`)
    ]).then(([tRes, mRes]) => {
      setTicket(tRes.data)
      setMessages(mRes.data.messages || [])
    }).catch(() => {}).finally(() => setLoading(false))
  }, [id])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async (e) => {
    e.preventDefault()
    if (!msg.trim()) return
    setSending(true)
    try {
      const { data } = await axios.post(`/api/tickets/${id}/messages`, { content: msg })
      setMessages(ms => [...ms, data])
      setMsg('')
      if (ticket.status === 'open' && isHelper) {
        setTicket(t => ({ ...t, status: 'in-progress' }))
      }
    } catch { toast.error('Failed to send message') }
    finally { setSending(false) }
  }

  const handleStatusChange = async (status) => {
    try {
      await axios.patch(`/api/tickets/${id}/status`, { status })
      setTicket(t => ({ ...t, status }))
      toast.success(`Ticket marked as ${status}`)
    } catch { toast.error('Failed to update status') }
  }

  const handleClaim = async () => {
    try {
      await axios.post(`/api/tickets/${id}/claim`)
      setTicket(t => ({ ...t, assignedTo: user, status: 'in-progress' }))
      toast.success('Ticket claimed!')
    } catch { toast.error('Failed to claim ticket') }
  }

  if (loading) return <div style={{ textAlign: 'center', padding: 60 }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
  if (!ticket) return <div className="empty-state"><h3>Ticket not found</h3><Link to="/tickets">← Back</Link></div>

  const statusColor = STATUS_COLORS[ticket.status] || '#94a3b8'

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <div style={{ marginBottom: 12 }}>
        <Link to="/tickets" style={{ fontSize: 13, color: 'var(--text-muted)' }}>← My Tickets</Link>
      </div>

      {/* Ticket header */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-body" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <span className="badge badge-gray">{ticket.category}</span>
                <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600, background: `${statusColor}22`, color: statusColor, textTransform: 'capitalize' }}>
                  {ticket.status}
                </span>
                <span className="badge badge-gray" style={{ textTransform: 'capitalize' }}>
                  {ticket.priority === 'urgent' ? '🚨' : ticket.priority === 'high' ? '🔴' : ticket.priority === 'medium' ? '🟡' : '🟢'} {ticket.priority}
                </span>
              </div>
              <h1 style={{ fontSize: 20, fontWeight: 800, fontFamily: 'var(--font-display)', marginBottom: 6 }}>{ticket.title}</h1>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                Submitted {ticket.createdAt ? formatDistanceToNow(new Date(ticket.createdAt), { addSuffix: true }) : ''}
                {ticket.assignedTo && <> • Assigned to <strong>{ticket.assignedTo.username}</strong></>}
              </div>
            </div>
            {isHelper && (
              <div style={{ display: 'flex', gap: 6, flexShrink: 0, flexWrap: 'wrap' }}>
                {!ticket.assignedTo && (
                  <button onClick={handleClaim} className="btn btn-primary btn-sm">Claim Ticket</button>
                )}
                <select
                  className="form-select"
                  style={{ fontSize: 12, padding: '6px 28px 6px 10px', width: 'auto' }}
                  value={ticket.status}
                  onChange={e => handleStatusChange(e.target.value)}
                >
                  <option value="open">Open</option>
                  <option value="in-progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Original description */}
        <div style={{ borderTop: '1px solid var(--border)', padding: '16px 20px' }}>
          <div style={{ display: 'flex', gap: 12 }}>
            <Avatar user={ticket.isAnonymous ? null : ticket.author} size="sm" />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 6 }}>
                {ticket.isAnonymous ? 'Anonymous' : ticket.author?.username}
                <span style={{ fontWeight: 400, color: 'var(--text-muted)', marginLeft: 8, fontSize: 12 }}>• Original message</span>
              </div>
              <div style={{ fontSize: 14, lineHeight: 1.7, whiteSpace: 'pre-wrap', color: 'var(--text)' }}>{ticket.description}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-header">
          <span style={{ fontWeight: 700 }}>💬 Conversation ({messages.length})</span>
        </div>

        <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12, minHeight: 200, maxHeight: 500, overflowY: 'auto' }}>
          {messages.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>💬</div>
              <div>No messages yet. {isHelper ? 'Be the first to respond!' : 'A helper will respond soon.'}</div>
            </div>
          ) : messages.map(m => {
            const isOwn = m.sender?._id === user?._id
            return (
              <div key={m._id} style={{ display: 'flex', gap: 10, justifyContent: isOwn ? 'flex-end' : 'flex-start', alignItems: 'flex-end' }}>
                {!isOwn && <Avatar user={m.sender} size="sm" />}
                <div style={{ maxWidth: '72%' }}>
                  {!isOwn && (
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>
                      {m.sender?.username}
                      {m.sender?.role === 'moderator' && ' 🛡️'}
                      {m.sender?.role === 'professional' && ' ⭐'}
                    </div>
                  )}
                  <div className={`msg-bubble ${isOwn ? 'own' : 'other'}`}>{m.content}</div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 3, textAlign: isOwn ? 'right' : 'left' }}>
                    {m.createdAt ? format(new Date(m.createdAt), 'HH:mm') : ''}
                  </div>
                </div>
                {isOwn && <Avatar user={user} size="sm" />}
              </div>
            )
          })}
          <div ref={bottomRef} />
        </div>

        {ticket.status !== 'closed' ? (
          <div className="card-footer">
            <form onSubmit={handleSend} style={{ display: 'flex', gap: 8 }}>
              <input
                type="text" className="form-input"
                placeholder={isHelper ? 'Write your response...' : 'Add more information or reply...'}
                value={msg} onChange={e => setMsg(e.target.value)}
                style={{ flex: 1 }}
              />
              <button type="submit" className="btn btn-primary" disabled={sending || !msg.trim()}>
                {sending ? '...' : 'Send'}
              </button>
            </form>
          </div>
        ) : (
          <div className="card-footer" style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 14 }}>
            This ticket is closed. <button onClick={() => handleStatusChange('open')} style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontWeight: 600 }}>Reopen</button>
          </div>
        )}
      </div>

      {/* Satisfaction rating if resolved */}
      {ticket.status === 'resolved' && !ticket.rated && (
        <div className="card success-box" style={{ border: '1px solid var(--secondary)', borderLeft: 'none' }}>
          <div className="card-body" style={{ padding: 16 }}>
            <div style={{ fontWeight: 700, marginBottom: 8 }}>Was this helpful?</div>
            <div style={{ display: 'flex', gap: 8 }}>
              {['😞','😐','🙂','😊','🤩'].map((emoji, i) => (
                <button key={i} onClick={async () => { await axios.post(`/api/tickets/${id}/rate`, { rating: i + 1 }); setTicket(t => ({ ...t, rated: true })); toast.success('Thanks for your feedback!') }}
                  style={{ background: 'none', border: '2px solid var(--border)', borderRadius: 8, padding: '8px 12px', fontSize: 20, cursor: 'pointer' }}>
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

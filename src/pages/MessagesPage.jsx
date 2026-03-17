import { useState, useEffect, useRef } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import Avatar from '../components/ui/Avatar'
import { format, formatDistanceToNow } from 'date-fns'

export default function MessagesPage() {
  const { userId } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [conversations, setConversations] = useState([])
  const [activeConv, setActiveConv] = useState(null)
  const [messages, setMessages] = useState([])
  const [msg, setMsg] = useState('')
  const [sending, setSending] = useState(false)
  const [loading, setLoading] = useState(true)
  const bottomRef = useRef(null)

  useEffect(() => {
    axios.get('/api/messages/conversations').then(r => {
      setConversations(r.data.conversations || [])
      if (userId && r.data.conversations) {
        const found = r.data.conversations.find(c => c.otherUser?._id === userId)
        if (found) setActiveConv(found)
      }
    }).catch(() => setConversations([])).finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (activeConv) {
      axios.get(`/api/messages/${activeConv.otherUser._id}`).then(r => {
        setMessages(r.data.messages || [])
      }).catch(() => setMessages([]))
    }
  }, [activeConv])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async (e) => {
    e.preventDefault()
    if (!msg.trim() || !activeConv) return
    setSending(true)
    try {
      const { data } = await axios.post(`/api/messages/${activeConv.otherUser._id}`, { content: msg })
      setMessages(ms => [...ms, data])
      setMsg('')
    } catch {} finally { setSending(false) }
  }

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800, marginBottom: 16 }}>Messages</h1>

      <div className="card" style={{ display: 'grid', gridTemplateColumns: '280px 1fr', minHeight: 600, overflow: 'hidden' }}>
        {/* Conversation list */}
        <div style={{ borderRight: '1px solid var(--border)' }}>
          <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--border)', fontWeight: 700, fontSize: 14 }}>
            Conversations
          </div>
          <div style={{ overflowY: 'auto', maxHeight: 560 }}>
            {loading ? (
              <div style={{ padding: 24, textAlign: 'center' }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
            ) : conversations.length === 0 ? (
              <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                No conversations yet.<br />
                <span style={{ fontSize: 12 }}>Visit a profile to start chatting.</span>
              </div>
            ) : conversations.map(conv => (
              <button
                key={conv._id}
                onClick={() => setActiveConv(conv)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10, width: '100%',
                  padding: '12px 14px', border: 'none', background: activeConv?._id === conv._id ? 'var(--primary-light)' : 'transparent',
                  cursor: 'pointer', textAlign: 'left', borderBottom: '1px solid var(--border-light)'
                }}
              >
                <div style={{ position: 'relative' }}>
                  <Avatar user={conv.otherUser} size="sm" />
                  {conv.otherUser?.isOnline && <span className="online-dot" style={{ position: 'absolute', bottom: 0, right: 0 }} />}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 13, color: activeConv?._id === conv._id ? 'var(--primary)' : 'var(--text)' }}>{conv.otherUser?.username}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{conv.lastMessage?.content || ''}</div>
                </div>
                {conv.unreadCount > 0 && (
                  <span style={{ background: 'var(--primary)', color: 'white', borderRadius: 20, fontSize: 10, fontWeight: 700, padding: '2px 6px' }}>{conv.unreadCount}</span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Chat area */}
        {activeConv ? (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {/* Chat header */}
            <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 10 }}>
              <Avatar user={activeConv.otherUser} size="sm" />
              <div>
                <Link to={`/profile/${activeConv.otherUser._id}`} style={{ fontWeight: 700, fontSize: 14 }}>{activeConv.otherUser?.username}</Link>
                {activeConv.otherUser?.role && (
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'capitalize' }}>{activeConv.otherUser.role}</div>
                )}
              </div>
            </div>

            {/* Messages */}
            <div style={{ flex: 1, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 460 }}>
              {messages.length === 0 ? (
                <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 40, fontSize: 14 }}>
                  Start your conversation with {activeConv.otherUser?.username}
                </div>
              ) : messages.map(m => {
                const isOwn = m.sender === user?._id || m.sender?._id === user?._id
                return (
                  <div key={m._id} style={{ display: 'flex', gap: 8, justifyContent: isOwn ? 'flex-end' : 'flex-start', alignItems: 'flex-end' }}>
                    {!isOwn && <Avatar user={activeConv.otherUser} size="sm" />}
                    <div>
                      <div className={`msg-bubble ${isOwn ? 'own' : 'other'}`}>{m.content}</div>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2, textAlign: isOwn ? 'right' : 'left' }}>
                        {m.createdAt ? format(new Date(m.createdAt), 'HH:mm') : ''}
                      </div>
                    </div>
                    {isOwn && <Avatar user={user} size="sm" />}
                  </div>
                )
              })}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)' }}>
              <form onSubmit={handleSend} style={{ display: 'flex', gap: 8 }}>
                <input
                  type="text" className="form-input"
                  placeholder="Type a message..."
                  value={msg} onChange={e => setMsg(e.target.value)}
                  style={{ flex: 1 }}
                />
                <button type="submit" className="btn btn-primary" disabled={sending || !msg.trim()}>Send</button>
              </form>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontSize: 40 }}>💬</div>
            <div style={{ fontWeight: 600 }}>Select a conversation</div>
            <div style={{ fontSize: 13 }}>Or visit a user's profile to start chatting</div>
          </div>
        )}
      </div>
    </div>
  )
}

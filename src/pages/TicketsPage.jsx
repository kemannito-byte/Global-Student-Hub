import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import { formatDistanceToNow } from 'date-fns'

const CATEGORIES = ['All', 'Academic Support', 'Career Advice', 'Mental Wellness', 'Technical Issues', 'Visa & Immigration', 'Administrative']
const STATUS_COLORS = { open: '#0ea5e9', 'in-progress': '#f59e0b', resolved: '#0e9f6e', closed: '#94a3b8' }

export default function TicketsPage() {
  const { user } = useAuth()
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('all')

  useEffect(() => {
    setLoading(true)
    const q = new URLSearchParams()
    if (filter !== 'All') q.set('category', filter)
    if (statusFilter !== 'all') q.set('status', statusFilter)
    axios.get(`/api/tickets?${q}`).then(r => {
      setTickets(r.data.tickets || [])
    }).catch(() => setTickets([])).finally(() => setLoading(false))
  }, [filter, statusFilter])

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800 }}>Help Tickets</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Submit a request and get help from moderators and professionals</p>
        </div>
        <Link to="/tickets/new" className="btn btn-primary">🎫 New Request</Link>
      </div>

      {/* Info cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginBottom: 20 }}>
        {[
          { icon: '📚', title: 'Academic Support', desc: 'Study help, assignments, and academic advice' },
          { icon: '💼', title: 'Career Guidance', desc: 'Resume review, job search, and interview prep' },
          { icon: '🛂', title: 'Visa & Immigration', desc: 'Visa questions and international student help' },
        ].map(c => (
          <div key={c.title} className="card" style={{ cursor: 'pointer' }} onClick={() => setFilter(c.title.includes('Career') ? 'Career Advice' : c.title.includes('Visa') ? 'Visa & Immigration' : 'Academic Support')}>
            <div className="card-body" style={{ padding: 14 }}>
              <div style={{ fontSize: 22, marginBottom: 6 }}>{c.icon}</div>
              <div style={{ fontWeight: 700, fontSize: 14 }}>{c.title}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{c.desc}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-body" style={{ padding: '12px 14px' }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)' }}>Category:</span>
            {CATEGORIES.map(c => (
              <button key={c} onClick={() => setFilter(c)} className={`category-pill ${filter === c ? 'active' : ''}`} style={{ fontSize: 12 }}>{c}</button>
            ))}
            <div style={{ width: 1, background: 'var(--border)', height: 20, margin: '0 4px' }} />
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)' }}>Status:</span>
            {['all','open','in-progress','resolved'].map(s => (
              <button key={s} onClick={() => setStatusFilter(s)} className={`category-pill ${statusFilter === s ? 'active' : ''}`} style={{ fontSize: 12, textTransform: 'capitalize' }}>{s === 'all' ? 'All' : s}</button>
            ))}
          </div>
        </div>
      </div>

      {/* Tickets list */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: 60 }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
      ) : tickets.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🎫</div>
          <h3>No tickets found</h3>
          <p>Submit a help request and our team will assist you</p>
          <Link to="/tickets/new" className="btn btn-primary" style={{ marginTop: 12 }}>Create Help Request</Link>
        </div>
      ) : (
        tickets.map(ticket => (
          <Link key={ticket._id} to={`/tickets/${ticket._id}`} style={{ textDecoration: 'none', display: 'block' }}>
            <div className="card" style={{ marginBottom: 8, transition: 'all 0.15s' }}
              onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--primary)'}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}>
              <div className="card-body" style={{ padding: '14px 16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                      <span style={{ width: 8, height: 8, borderRadius: '50%', background: STATUS_COLORS[ticket.status] || '#94a3b8', flexShrink: 0 }} />
                      <span className="badge badge-gray" style={{ fontSize: 10 }}>{ticket.category}</span>
                      {ticket.isAnonymous && <span className="badge badge-gray" style={{ fontSize: 10 }}>Anonymous</span>}
                      <span style={{ fontSize: 11, color: 'var(--text-muted)', marginLeft: 'auto' }}>
                        {ticket.createdAt ? formatDistanceToNow(new Date(ticket.createdAt), { addSuffix: true }) : ''}
                      </span>
                    </div>
                    <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 4 }}>{ticket.title}</div>
                    <div style={{ fontSize: 13, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ticket.description}</div>
                  </div>
                  <div style={{ display: 'flex', flex: 'column', alignItems: 'flex-end', gap: 6, flexShrink: 0 }}>
                    <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600, background: `${STATUS_COLORS[ticket.status]}22`, color: STATUS_COLORS[ticket.status], textTransform: 'capitalize' }}>
                      {ticket.status || 'open'}
                    </span>
                    {ticket.messageCount > 0 && (
                      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>💬 {ticket.messageCount}</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </Link>
        ))
      )}
    </div>
  )
}

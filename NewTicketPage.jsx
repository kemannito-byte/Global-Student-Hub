import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import axios from 'axios'
import toast from 'react-hot-toast'

const CATEGORIES = [
  { value: 'Academic Support', icon: '📚', desc: 'Assignment help, study strategies, subject questions' },
  { value: 'Career Advice', icon: '💼', desc: 'Resume review, job search, internships, career planning' },
  { value: 'Mental Wellness', icon: '🧠', desc: 'Stress, anxiety, study burnout, emotional support' },
  { value: 'Technical Issues', icon: '💻', desc: 'Platform issues, software problems, IT help' },
  { value: 'Visa & Immigration', icon: '🛂', desc: 'Student visa, work permits, international student help' },
  { value: 'Administrative', icon: '🏢', desc: 'University enrollment, fees, administrative processes' },
]

const PRIORITIES = ['low', 'medium', 'high', 'urgent']

export default function NewTicketPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: params.get('category') || '',
    priority: 'medium',
    isAnonymous: false
  })
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.category) { toast.error('Please select a category'); return }
    setSubmitting(true)
    try {
      const { data } = await axios.post('/api/tickets', form)
      toast.success('Help request submitted! We\'ll respond shortly.')
      navigate(`/tickets/${data._id}`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit request')
      setSubmitting(false)
    }
  }

  return (
    <div style={{ maxWidth: 700, margin: '0 auto' }}>
      <div style={{ marginBottom: 16 }}>
        <Link to="/tickets" style={{ fontSize: 13, color: 'var(--text-muted)' }}>← Back to Tickets</Link>
      </div>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800, marginBottom: 6 }}>Submit Help Request</h1>
      <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 24 }}>Our team of moderators and professionals will respond as soon as possible.</p>

      {/* Category select */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-header"><span style={{ fontWeight: 700 }}>Select Category *</span></div>
        <div className="card-body">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 8 }}>
            {CATEGORIES.map(cat => (
              <button
                key={cat.value}
                type="button"
                onClick={() => setForm({ ...form, category: cat.value })}
                style={{
                  padding: '12px', borderRadius: 'var(--radius-sm)', border: '2px solid',
                  borderColor: form.category === cat.value ? 'var(--primary)' : 'var(--border)',
                  background: form.category === cat.value ? 'var(--primary-light)' : 'var(--bg)',
                  cursor: 'pointer', textAlign: 'left', transition: 'all 0.15s'
                }}
              >
                <div style={{ fontSize: 20, marginBottom: 4 }}>{cat.icon}</div>
                <div style={{ fontWeight: 600, fontSize: 13, color: form.category === cat.value ? 'var(--primary)' : 'var(--text)' }}>{cat.value}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2, lineHeight: 1.4 }}>{cat.desc}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-body" style={{ padding: 24 }}>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Title / Subject *</label>
              <input
                type="text" className="form-input"
                placeholder="Brief summary of your issue (e.g. 'Help with UK student visa extension')"
                value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
                required minLength={10} maxLength={150}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Detailed Description *</label>
              <textarea
                className="form-textarea"
                placeholder="Describe your situation in detail. Include relevant context such as your university, country, year of study, and any steps you've already tried."
                value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                required minLength={30} rows={8}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Priority</label>
              <div style={{ display: 'flex', gap: 8 }}>
                {PRIORITIES.map(p => (
                  <button key={p} type="button" onClick={() => setForm({ ...form, priority: p })}
                    style={{
                      flex: 1, padding: '8px', border: '2px solid', borderRadius: 'var(--radius-sm)',
                      borderColor: form.priority === p ? 'var(--primary)' : 'var(--border)',
                      background: form.priority === p ? 'var(--primary-light)' : 'transparent',
                      cursor: 'pointer', fontSize: 12, fontWeight: 600, textTransform: 'capitalize',
                      color: form.priority === p ? 'var(--primary)' : 'var(--text-muted)'
                    }}>
                    {p === 'urgent' ? '🚨' : p === 'high' ? '🔴' : p === 'medium' ? '🟡' : '🟢'} {p}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ padding: '12px 14px', background: 'var(--bg)', borderRadius: 'var(--radius-sm)', border: '1.5px solid var(--border)', marginBottom: 20 }}>
              <label style={{ display: 'flex', alignItems: 'flex-start', gap: 8, cursor: 'pointer' }}>
                <input type="checkbox" checked={form.isAnonymous} onChange={e => setForm({ ...form, isAnonymous: e.target.checked })} style={{ marginTop: 2 }} />
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>Submit anonymously</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>Your username won't be visible to helpers. Recommended for sensitive topics.</div>
                </div>
              </label>
            </div>

            {form.category === 'Mental Wellness' && (
              <div className="warning-box" style={{ marginBottom: 16 }}>
                <strong>⚠️ Crisis Support:</strong> If you are in immediate danger or experiencing a mental health crisis, please contact emergency services or a crisis helpline immediately. This platform provides peer support only and is not a substitute for professional mental health care.
              </div>
            )}

            <div style={{ display: 'flex', gap: 10 }}>
              <Link to="/tickets" className="btn btn-ghost">Cancel</Link>
              <button type="submit" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }} disabled={submitting || !form.category}>
                {submitting ? 'Submitting...' : '🎫 Submit Request'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

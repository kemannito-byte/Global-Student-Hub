import { useState } from 'react'
import { useNavigate, Link, useSearchParams } from 'react-router-dom'
import axios from 'axios'
import toast from 'react-hot-toast'

const CATEGORIES = ['Academic Support','Career Advice','Mental Wellness','Technical Issues','Visa & Immigration','Campus Life','Study Tips','Scholarships','General']

export default function NewThreadPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [form, setForm] = useState({
    title: '',
    content: '',
    category: params.get('category') || 'General',
    tags: '',
    isAnonymous: false
  })
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const tags = form.tags.split(',').map(t => t.trim()).filter(Boolean)
      const { data } = await axios.post('/api/threads', { ...form, tags })
      toast.success('Discussion posted!')
      navigate(`/forum/${data._id}`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post')
      setSubmitting(false)
    }
  }

  return (
    <div style={{ maxWidth: 700, margin: '0 auto' }}>
      <div style={{ marginBottom: 16 }}>
        <Link to="/forum" style={{ fontSize: 13, color: 'var(--text-muted)' }}>← Back to Forum</Link>
      </div>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800, marginBottom: 20 }}>Start a Discussion</h1>

      <div className="card">
        <div className="card-body" style={{ padding: 28 }}>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Category *</label>
              <select className="form-select" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} required>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Title *</label>
              <input
                type="text" className="form-input"
                placeholder="Write a clear, specific title for your discussion"
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
                required minLength={10} maxLength={200}
              />
              <div className="form-hint">{form.title.length}/200 characters</div>
            </div>

            <div className="form-group">
              <label className="form-label">Description *</label>
              <textarea
                className="form-textarea"
                placeholder="Describe your question or topic in detail. The more context you provide, the better help you'll receive."
                value={form.content}
                onChange={e => setForm({ ...form, content: e.target.value })}
                required minLength={20} rows={8}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Tags</label>
              <input
                type="text" className="form-input"
                placeholder="e.g. GRE, USA, deadline, scholarship (comma separated)"
                value={form.tags}
                onChange={e => setForm({ ...form, tags: e.target.value })}
              />
              <div className="form-hint">Add up to 5 tags to help others find your discussion</div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 24, padding: '12px 14px', background: 'var(--bg)', borderRadius: 'var(--radius-sm)', border: '1.5px solid var(--border)' }}>
              <input
                type="checkbox" id="anon"
                checked={form.isAnonymous}
                onChange={e => setForm({ ...form, isAnonymous: e.target.checked })}
              />
              <label htmlFor="anon" style={{ fontSize: 14, cursor: 'pointer' }}>
                <strong>Post anonymously</strong>
                <span style={{ color: 'var(--text-muted)', fontSize: 12, display: 'block' }}>Your username won't be shown. Good for sensitive topics.</span>
              </label>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <Link to="/forum" className="btn btn-ghost">Cancel</Link>
              <button type="submit" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }} disabled={submitting}>
                {submitting ? 'Posting...' : '📝 Post Discussion'}
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="info-box" style={{ marginTop: 16 }}>
        <strong>Community Guidelines:</strong> Be respectful, stay on-topic, and don't share personal information of others. For urgent mental health support, please contact a professional immediately.
      </div>
    </div>
  )
}

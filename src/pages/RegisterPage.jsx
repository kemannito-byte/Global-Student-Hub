import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

const STUDY_FIELDS = ['Computer Science','Engineering','Medicine','Law','Business','Arts & Humanities','Social Sciences','Natural Sciences','Education','Other']

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    username: '', email: '', password: '', confirmPassword: '',
    university: '', fieldOfStudy: '', country: '', agreeTerms: false
  })

  const handleChange = e => {
    const { name, value, type, checked } = e.target
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
    setError('')
  }

  const handleStep1 = (e) => {
    e.preventDefault()
    if (form.password !== form.confirmPassword) { setError('Passwords do not match'); return }
    if (form.password.length < 8) { setError('Password must be at least 8 characters'); return }
    setStep(2)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.agreeTerms) { setError('Please agree to the Terms of Service'); return }
    setLoading(true)
    setError('')
    try {
      await register({ username: form.username, email: form.email, password: form.password, university: form.university, fieldOfStudy: form.fieldOfStudy, country: form.country })
      toast.success('Account created! Welcome to GlobalStudentHub 🎉')
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #f0f4ff 0%, #e8efff 100%)', padding: 20 }}>
      <div style={{ width: '100%', maxWidth: 460 }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{ width: 48, height: 48, background: 'var(--primary)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
            <span style={{ color: 'white', fontSize: 24, fontWeight: 800, fontFamily: 'var(--font-display)' }}>G</span>
          </div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800 }}>Join GlobalStudentHub</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Free access to global student community</p>
        </div>

        {/* Step indicator */}
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 20, gap: 0 }}>
          {[1,2].map((s, i) => (
            <>
              <div key={s} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                <div style={{ width: 28, height: 28, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 13, background: step >= s ? 'var(--primary)' : 'var(--border)', color: step >= s ? 'white' : 'var(--text-muted)' }}>{s}</div>
                <div style={{ fontSize: 11, color: step >= s ? 'var(--primary)' : 'var(--text-muted)', marginTop: 4, fontWeight: step >= s ? 600 : 400 }}>{s === 1 ? 'Account' : 'Profile'}</div>
              </div>
              {i === 0 && <div style={{ flex: 1, height: 2, background: step >= 2 ? 'var(--primary)' : 'var(--border)', margin: '0 8px', marginBottom: 18 }} />}
            </>
          ))}
        </div>

        <div className="card">
          <div className="card-body" style={{ padding: 28 }}>
            {error && <div className="warning-box" style={{ marginBottom: 16 }}>{error}</div>}

            {step === 1 ? (
              <form onSubmit={handleStep1}>
                <div className="form-group">
                  <label className="form-label">Username</label>
                  <input name="username" type="text" className="form-input" placeholder="e.g. john_doe" value={form.username} onChange={handleChange} required minLength={3} />
                  <div className="form-hint">3-30 characters. Letters, numbers, and underscores only.</div>
                </div>
                <div className="form-group">
                  <label className="form-label">Email address</label>
                  <input name="email" type="email" className="form-input" placeholder="you@university.edu" value={form.email} onChange={handleChange} required />
                  <div className="form-hint">Use your .edu email to unlock student verification</div>
                </div>
                <div className="form-group">
                  <label className="form-label">Password</label>
                  <input name="password" type="password" className="form-input" placeholder="At least 8 characters" value={form.password} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Confirm Password</label>
                  <input name="confirmPassword" type="password" className="form-input" placeholder="Repeat password" value={form.confirmPassword} onChange={handleChange} required />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 11 }}>
                  Continue →
                </button>
              </form>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label">University / Institution</label>
                  <input name="university" type="text" className="form-input" placeholder="e.g. University of Cambridge" value={form.university} onChange={handleChange} />
                  <div className="form-hint">Leave blank if not currently enrolled</div>
                </div>
                <div className="form-group">
                  <label className="form-label">Field of Study</label>
                  <select name="fieldOfStudy" className="form-select" value={form.fieldOfStudy} onChange={handleChange}>
                    <option value="">Select field...</option>
                    {STUDY_FIELDS.map(f => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Country</label>
                  <input name="country" type="text" className="form-input" placeholder="e.g. United Kingdom" value={form.country} onChange={handleChange} />
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 20 }}>
                  <input type="checkbox" name="agreeTerms" id="agreeTerms" checked={form.agreeTerms} onChange={handleChange} style={{ marginTop: 3 }} />
                  <label htmlFor="agreeTerms" style={{ fontSize: 13, color: 'var(--text-muted)', cursor: 'pointer' }}>
                    I agree to the <Link to="/terms">Terms of Service</Link> and <Link to="/privacy">Privacy Policy</Link>. I understand this is a student community platform.
                  </label>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="button" onClick={() => setStep(1)} className="btn btn-ghost" style={{ flex: 1, justifyContent: 'center' }}>← Back</button>
                  <button type="submit" className="btn btn-primary" style={{ flex: 2, justifyContent: 'center' }} disabled={loading}>
                    {loading ? <><span className="spinner" style={{ width: 16, height: 16 }} /> Creating account...</> : 'Create Account'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: 16, fontSize: 13, color: 'var(--text-muted)' }}>
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  )
}

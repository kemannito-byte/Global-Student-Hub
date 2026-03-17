import { useState } from 'react'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import Avatar from '../components/ui/Avatar'
import toast from 'react-hot-toast'

const TABS = ['Profile', 'Account', 'Verification', 'Notifications']
const EXPERTISE_OPTIONS = ['Mathematics', 'Computer Science', 'Physics', 'Chemistry', 'Biology', 'Literature', 'History', 'Economics', 'Law', 'Medicine', 'Engineering', 'Business', 'Psychology', 'Languages']

export default function SettingsPage() {
  const { user, updateUser } = useAuth()
  const [tab, setTab] = useState('Profile')
  const [profile, setProfile] = useState({
    username: user?.username || '',
    bio: user?.bio || '',
    university: user?.university || '',
    fieldOfStudy: user?.fieldOfStudy || '',
    country: user?.country || '',
    expertise: user?.expertise || [],
  })
  const [passwords, setPasswords] = useState({ current: '', newPass: '', confirm: '' })
  const [saving, setSaving] = useState(false)
  const [idFile, setIdFile] = useState(null)
  const [uploading, setUploading] = useState(false)

  const toggleExpertise = (e) => {
    setProfile(p => ({
      ...p,
      expertise: p.expertise.includes(e) ? p.expertise.filter(x => x !== e) : [...p.expertise, e]
    }))
  }

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const { data } = await axios.patch('/api/auth/me', profile)
      updateUser(data)
      toast.success('Profile updated!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile')
    } finally { setSaving(false) }
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    if (passwords.newPass !== passwords.confirm) { toast.error('Passwords do not match'); return }
    setSaving(true)
    try {
      await axios.post('/api/auth/change-password', { currentPassword: passwords.current, newPassword: passwords.newPass })
      toast.success('Password changed!')
      setPasswords({ current: '', newPass: '', confirm: '' })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password')
    } finally { setSaving(false) }
  }

  const handleIdUpload = async (e) => {
    e.preventDefault()
    if (!idFile) return
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('studentId', idFile)
      await axios.post('/api/auth/verify-student', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      toast.success('Student ID submitted for review. We\'ll verify within 24-48 hours.')
      updateUser({ verificationStatus: 'pending' })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to upload ID')
    } finally { setUploading(false) }
  }

  return (
    <div style={{ maxWidth: 700, margin: '0 auto' }}>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800, marginBottom: 20 }}>Settings</h1>

      <div className="tabs" style={{ marginBottom: 20 }}>
        {TABS.map(t => <button key={t} className={`tab-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>{t}</button>)}
      </div>

      {tab === 'Profile' && (
        <div className="card">
          <div className="card-header"><span style={{ fontWeight: 700 }}>Profile Information</span></div>
          <div className="card-body" style={{ padding: 24 }}>
            {/* Avatar */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
              <Avatar user={user} size="xl" />
              <div>
                <div style={{ fontWeight: 700, marginBottom: 4 }}>Profile Picture</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 8 }}>Avatar is generated from your username</div>
              </div>
            </div>
            <form onSubmit={handleSaveProfile}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="form-group">
                  <label className="form-label">Username</label>
                  <input type="text" className="form-input" value={profile.username} onChange={e => setProfile({ ...profile, username: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Country</label>
                  <input type="text" className="form-input" value={profile.country} onChange={e => setProfile({ ...profile, country: e.target.value })} placeholder="e.g. United Kingdom" />
                </div>
                <div className="form-group">
                  <label className="form-label">University</label>
                  <input type="text" className="form-input" value={profile.university} onChange={e => setProfile({ ...profile, university: e.target.value })} placeholder="Your university name" />
                </div>
                <div className="form-group">
                  <label className="form-label">Field of Study</label>
                  <input type="text" className="form-input" value={profile.fieldOfStudy} onChange={e => setProfile({ ...profile, fieldOfStudy: e.target.value })} placeholder="e.g. Computer Science" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Bio</label>
                <textarea className="form-textarea" value={profile.bio} onChange={e => setProfile({ ...profile, bio: e.target.value })} placeholder="Tell the community about yourself..." rows={3} maxLength={300} />
                <div className="form-hint">{profile.bio.length}/300 characters</div>
              </div>
              <div className="form-group">
                <label className="form-label">Areas of Expertise</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {EXPERTISE_OPTIONS.map(e => (
                    <button key={e} type="button" onClick={() => toggleExpertise(e)}
                      style={{ padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 500, cursor: 'pointer', border: '1.5px solid', borderColor: profile.expertise.includes(e) ? 'var(--primary)' : 'var(--border)', background: profile.expertise.includes(e) ? 'var(--primary)' : 'transparent', color: profile.expertise.includes(e) ? 'white' : 'var(--text-muted)' }}>
                      {e}
                    </button>
                  ))}
                </div>
              </div>
              <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
            </form>
          </div>
        </div>
      )}

      {tab === 'Account' && (
        <div className="card">
          <div className="card-header"><span style={{ fontWeight: 700 }}>Account & Security</span></div>
          <div className="card-body" style={{ padding: 24 }}>
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>Email Address</div>
              <div style={{ fontSize: 14, color: 'var(--text-muted)' }}>{user?.email}</div>
            </div>
            <hr className="divider" />
            <h3 style={{ fontWeight: 700, fontSize: 15, marginBottom: 16 }}>Change Password</h3>
            <form onSubmit={handleChangePassword}>
              <div className="form-group">
                <label className="form-label">Current Password</label>
                <input type="password" className="form-input" value={passwords.current} onChange={e => setPasswords({ ...passwords, current: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">New Password</label>
                <input type="password" className="form-input" value={passwords.newPass} onChange={e => setPasswords({ ...passwords, newPass: e.target.value })} required minLength={8} />
              </div>
              <div className="form-group">
                <label className="form-label">Confirm New Password</label>
                <input type="password" className="form-input" value={passwords.confirm} onChange={e => setPasswords({ ...passwords, confirm: e.target.value })} required />
              </div>
              <button type="submit" className="btn btn-primary" disabled={saving}>Change Password</button>
            </form>
          </div>
        </div>
      )}

      {tab === 'Verification' && (
        <div>
          <div className="card" style={{ marginBottom: 16 }}>
            <div className="card-header"><span style={{ fontWeight: 700 }}>Verification Status</span></div>
            <div className="card-body" style={{ padding: 20 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[
                  { level: 1, label: 'Email Verification', desc: 'Verify your email address', done: user?.verificationLevel >= 1 },
                  { level: 2, label: 'Student Verification', desc: 'Upload your student ID or use .edu email', done: user?.verificationLevel >= 2 },
                ].map(v => (
                  <div key={v.level} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', background: v.done ? 'var(--secondary-light)' : 'var(--bg)', borderRadius: 'var(--radius-sm)', border: `1px solid ${v.done ? 'var(--secondary)' : 'var(--border)'}` }}>
                    <span style={{ fontSize: 20 }}>{v.done ? '✅' : '⭕'}</span>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>Level {v.level}: {v.label}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{v.desc}</div>
                    </div>
                    {v.done && <span className="badge badge-success" style={{ marginLeft: 'auto' }}>Completed</span>}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {user?.verificationLevel < 2 && (
            <div className="card">
              <div className="card-header"><span style={{ fontWeight: 700 }}>Get Student Verified</span></div>
              <div className="card-body" style={{ padding: 20 }}>
                <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 16 }}>Upload your student ID card to get verified. Your ID will be reviewed by our moderation team within 24-48 hours.</p>
                <form onSubmit={handleIdUpload}>
                  <div className="form-group">
                    <label className="form-label">Student ID Card</label>
                    <input type="file" className="form-input" accept="image/*,.pdf" onChange={e => setIdFile(e.target.files[0])} required />
                    <div className="form-hint">Accepted: JPG, PNG, PDF. Max 5MB. Your ID will be securely stored.</div>
                  </div>
                  <div className="warning-box" style={{ marginBottom: 16 }}>
                    By uploading your student ID, you confirm that you are a current student at the stated university. Providing false information will result in account suspension.
                  </div>
                  <button type="submit" className="btn btn-secondary" disabled={uploading || !idFile}>
                    {uploading ? 'Uploading...' : 'Submit for Verification'}
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'Notifications' && (
        <div className="card">
          <div className="card-header"><span style={{ fontWeight: 700 }}>Notification Preferences</span></div>
          <div className="card-body" style={{ padding: 20 }}>
            {[
              { label: 'New reply to my posts', key: 'replyNotif' },
              { label: 'Message received', key: 'messageNotif' },
              { label: 'Ticket status update', key: 'ticketNotif' },
              { label: 'Community announcements', key: 'communityNotif' },
              { label: 'Weekly digest email', key: 'digestEmail' },
            ].map(n => (
              <div key={n.key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--border-light)' }}>
                <span style={{ fontSize: 14 }}>{n.label}</span>
                <label style={{ position: 'relative', display: 'inline-block', width: 40, height: 22, cursor: 'pointer' }}>
                  <input type="checkbox" defaultChecked style={{ opacity: 0, width: 0, height: 0 }} />
                  <span style={{ position: 'absolute', inset: 0, background: 'var(--primary)', borderRadius: 22, transition: '0.15s' }} />
                </label>
              </div>
            ))}
            <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => toast.success('Preferences saved!')}>Save Preferences</button>
          </div>
        </div>
      )}
    </div>
  )
}

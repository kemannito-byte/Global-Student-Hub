import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import Avatar from '../ui/Avatar'

export default function Header() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    const handleClick = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false) }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    if (query.trim()) { navigate(`/search?q=${encodeURIComponent(query)}`) }
  }

  return (
    <header style={{ position: 'fixed', top: 0, left: 0, right: 0, height: 'var(--header-height)', background: 'var(--surface)', borderBottom: '1px solid var(--border)', zIndex: 100, display: 'flex', alignItems: 'center', padding: '0 16px', gap: '12px', boxShadow: 'var(--shadow-sm)' }}>
      {/* Logo */}
      <Link to="/home" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none', flexShrink: 0 }}>
        <div style={{ width: 32, height: 32, background: 'var(--primary)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ color: 'white', fontSize: 16, fontWeight: 800, fontFamily: 'var(--font-display)' }}>G</span>
        </div>
        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15, color: 'var(--text)' }}>
          Global<span style={{ color: 'var(--primary)' }}>Student</span>Hub
        </span>
      </Link>

      {/* Search */}
      <form onSubmit={handleSearch} style={{ flex: 1, maxWidth: 480 }}>
        <div style={{ position: 'relative' }}>
          <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: 15 }}>🔍</span>
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search discussions, universities, topics..."
            className="form-input"
            style={{ paddingLeft: 34, borderRadius: 20, fontSize: 13 }}
          />
        </div>
      </form>

      <div style={{ flex: 1 }} />

      {/* Nav links */}
      <nav style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
        <Link to="/forum" className="btn btn-ghost" style={{ fontSize: 13 }}>Forum</Link>
        <Link to="/communities" className="btn btn-ghost" style={{ fontSize: 13 }}>Communities</Link>
        {user && <Link to="/tickets" className="btn btn-ghost" style={{ fontSize: 13 }}>Help</Link>}
      </nav>

      {user ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Link to="/messages" style={{ position: 'relative', padding: '8px', borderRadius: 'var(--radius-sm)', color: 'var(--text-muted)', display: 'flex' }}>
            💬
          </Link>
          <div ref={menuRef} style={{ position: 'relative' }}>
            <button onClick={() => setMenuOpen(!menuOpen)} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', cursor: 'pointer', padding: '4px 8px', borderRadius: 'var(--radius-sm)' }}>
              <Avatar user={user} size="sm" />
              <span style={{ fontSize: 13, fontWeight: 600 }}>{user.username}</span>
              <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>▼</span>
            </button>
            {menuOpen && (
              <div style={{ position: 'absolute', right: 0, top: '100%', marginTop: 4, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-lg)', minWidth: 180, zIndex: 200 }}>
                <div style={{ padding: '10px 14px', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{user.username}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{user.email}</div>
                  {user.verificationLevel >= 2 && <span className="badge badge-success" style={{ marginTop: 4 }}>✓ Verified Student</span>}
                </div>
                <div style={{ padding: '4px 0' }}>
                  <Link to={`/profile/${user._id}`} onClick={() => setMenuOpen(false)} style={{ display: 'block', padding: '8px 14px', color: 'var(--text)', fontSize: 14, textDecoration: 'none' }}>👤 Profile</Link>
                  <Link to="/settings" onClick={() => setMenuOpen(false)} style={{ display: 'block', padding: '8px 14px', color: 'var(--text)', fontSize: 14, textDecoration: 'none' }}>⚙️ Settings</Link>
                  {['moderator','admin','professional'].includes(user.role) && (
                    <Link to="/mod" onClick={() => setMenuOpen(false)} style={{ display: 'block', padding: '8px 14px', color: 'var(--text)', fontSize: 14, textDecoration: 'none' }}>🛡️ Mod Dashboard</Link>
                  )}
                  <hr className="divider" style={{ margin: '4px 0' }} />
                  <button onClick={() => { logout(); setMenuOpen(false) }} style={{ display: 'block', width: '100%', textAlign: 'left', padding: '8px 14px', color: 'var(--danger)', fontSize: 14, background: 'none', border: 'none', cursor: 'pointer' }}>🚪 Logout</button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', gap: 8 }}>
          <Link to="/login" className="btn btn-outline btn-sm">Log In</Link>
          <Link to="/register" className="btn btn-primary btn-sm">Join Free</Link>
        </div>
      )}
    </header>
  )
}

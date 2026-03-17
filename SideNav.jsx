import { NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const navItems = [
  { to: '/home', label: 'Home', icon: '🏠', exact: true },
  { to: '/forum', label: 'Discussions', icon: '💬' },
  { to: '/communities', label: 'Communities', icon: '🎓' },
  { to: '/tickets', label: 'Get Help', icon: '🎫', auth: true },
  { to: '/messages', label: 'Messages', icon: '✉️', auth: true },
  { to: '/donate', label: 'Donate 💛', icon: '💛', highlight: true },
]

const categories = [
  { label: 'Academic Help', color: '#1a56db' },
  { label: 'Career Advice', color: '#0e9f6e' },
  { label: 'Mental Wellness', color: '#8b5cf6' },
  { label: 'Visa & Immigration', color: '#f59e0b' },
  { label: 'Campus Life', color: '#ef4444' },
  { label: 'Study Tips', color: '#06b6d4' },
]

export default function SideNav() {
  const { user } = useAuth()

  return (
    <aside className="sidebar-nav" style={{ width: 'var(--sidebar-width)', flexShrink: 0, padding: '20px 0 20px 16px' }}>
      <div className="sidebar-sticky">
        <nav style={{ marginBottom: 24 }}>
          {navItems.filter(i => !i.auth || user).map(item => (
  <NavLink
    key={item.to}
    to={item.to}
    end={item.exact}
    style={({ isActive }) => ({
      display: 'flex', alignItems: 'center', gap: 10,
      padding: '8px 12px', borderRadius: 'var(--radius-sm)',
      fontSize: 14, fontWeight: isActive ? 600 : 400,
      color: isActive ? 'var(--primary)' : item.highlight ? '#C4820A' : 'var(--text)',
      background: isActive ? 'var(--primary-light)' : item.highlight ? '#FEF0C7' : 'transparent',
      textDecoration: 'none', marginBottom: 2, transition: 'all 0.1s',
      border: item.highlight && !isActive ? '1px solid #FDB515' : 'none'
    })}
  >
    <span>{item.icon}</span>
    {item.label}
  </NavLink>
))}
        </nav>

        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', marginBottom: 10, padding: '0 12px' }}>
            Categories
          </div>
          {categories.map(cat => (
            <NavLink
              key={cat.label}
              to={`/forum?category=${encodeURIComponent(cat.label)}`}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '6px 12px', borderRadius: 'var(--radius-sm)',
                fontSize: 13, color: isActive ? cat.color : 'var(--text-muted)',
                background: isActive ? `${cat.color}15` : 'transparent',
                textDecoration: 'none', marginBottom: 2, transition: 'all 0.1s'
              })}
            >
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: cat.color, flexShrink: 0 }}></span>
              {cat.label}
            </NavLink>
          ))}
        </div>

        {!user && (
          <div style={{ background: 'linear-gradient(135deg, var(--primary-light) 0%, #f0f4ff 100%)', borderRadius: 'var(--radius)', padding: 14, border: '1px solid #c7d7ff' }}>
            <div style={{ fontWeight: 700, fontSize: 13, fontFamily: 'var(--font-display)', marginBottom: 6 }}>Join the Community</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 10 }}>Connect with students from 150+ countries worldwide.</div>
            <a href="/register" className="btn btn-primary btn-sm" style={{ width: '100%', justifyContent: 'center' }}>Sign Up Free</a>
          </div>
        )}

        {user && (
          <div style={{ background: 'var(--surface2)', borderRadius: 'var(--radius)', padding: 12, border: '1px solid var(--border)', fontSize: 12, color: 'var(--text-muted)' }}>
            <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--text)', marginBottom: 8 }}>Quick Post</div>
            <a href="/forum/new" className="btn btn-outline btn-sm" style={{ width: '100%', justifyContent: 'center', marginBottom: 6 }}>New Discussion</a>
            <a href="/tickets/new" className="btn btn-secondary btn-sm" style={{ width: '100%', justifyContent: 'center' }}>Request Help</a>
          </div>
        )}
      </div>
    </aside>
  )
}

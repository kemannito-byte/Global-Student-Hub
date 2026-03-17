import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'

const SAMPLE_COMMUNITIES = [
  { name: 'MIT', slug: 'mit', members: 3420, flag: '🇺🇸', country: 'USA', threads: 892 },
  { name: 'University of Oxford', slug: 'oxford', members: 2870, flag: '🇬🇧', country: 'UK', threads: 654 },
  { name: 'University of Toronto', slug: 'toronto', members: 1940, flag: '🇨🇦', country: 'Canada', threads: 432 },
  { name: 'NUS Singapore', slug: 'nus', members: 1560, flag: '🇸🇬', country: 'Singapore', threads: 378 },
  { name: 'TU Munich', slug: 'tum', members: 1230, flag: '🇩🇪', country: 'Germany', threads: 291 },
  { name: 'University of Melbourne', slug: 'melbourne', members: 1080, flag: '🇦🇺', country: 'Australia', threads: 245 },
  { name: 'ETH Zürich', slug: 'eth', members: 980, flag: '🇨🇭', country: 'Switzerland', threads: 213 },
  { name: 'IIT Delhi', slug: 'iit-delhi', members: 2100, flag: '🇮🇳', country: 'India', threads: 567 },
  { name: 'Peking University', slug: 'pku', members: 1700, flag: '🇨🇳', country: 'China', threads: 389 },
  { name: 'University of Cape Town', slug: 'uct', members: 890, flag: '🇿🇦', country: 'South Africa', threads: 201 },
  { name: 'McGill University', slug: 'mcgill', members: 1350, flag: '🇨🇦', country: 'Canada', threads: 312 },
  { name: 'Waseda University', slug: 'waseda', members: 760, flag: '🇯🇵', country: 'Japan', threads: 178 },
]

export default function CommunitiesPage() {
  const [search, setSearch] = useState('')
  const [communities, setCommunities] = useState(SAMPLE_COMMUNITIES)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setLoading(true)
    axios.get('/api/communities?limit=50').then(r => {
      if (r.data?.communities?.length) setCommunities(r.data.communities)
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const filtered = communities.filter(c =>
    !search || c.name.toLowerCase().includes(search.toLowerCase()) || c.country?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto' }}>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800, marginBottom: 4 }}>University Communities</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Find and join your university community. Share experiences with fellow students.</p>
      </div>

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: 20, maxWidth: 400 }}>
        <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>🔍</span>
        <input
          type="text" className="form-input"
          style={{ paddingLeft: 36 }}
          placeholder="Search by university or country..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 }}>
        {filtered.map(c => (
          <Link key={c.slug} to={`/communities/${c.slug}`} style={{ textDecoration: 'none' }}>
            <div className="card" style={{ transition: 'transform 0.15s, box-shadow 0.15s', cursor: 'pointer' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = 'var(--shadow)' }}
              onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '' }}>
              <div className="card-body" style={{ padding: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                  <div style={{ fontSize: 28 }}>{c.flag}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text)' }} className="truncate">{c.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{c.country}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 16 }}>
                  <div className="stat-box" style={{ flex: 1 }}>
                    <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--primary)' }}>{(c.members || 0).toLocaleString()}</div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Members</div>
                  </div>
                  <div className="stat-box" style={{ flex: 1 }}>
                    <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--secondary)' }}>{(c.threads || 0).toLocaleString()}</div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Threads</div>
                  </div>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon">🎓</div>
          <h3>No universities found</h3>
          <p>Try a different search term</p>
        </div>
      )}

      <div className="card" style={{ marginTop: 24, padding: 20, textAlign: 'center' }}>
        <h3 style={{ marginBottom: 8 }}>Don't see your university?</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 12 }}>Request your university community to be added to the platform.</p>
        <button className="btn btn-primary" onClick={() => alert('Community request feature coming soon!')}>Request Community</button>
      </div>
    </div>
  )
}

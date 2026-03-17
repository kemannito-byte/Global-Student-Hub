export default function Avatar({ user, size = 'md' }) {
  const initials = user?.username
    ? user.username.slice(0, 2).toUpperCase()
    : '?'

  const colors = [
    '#1a56db','#0e9f6e','#8b5cf6','#f59e0b','#ef4444',
    '#06b6d4','#ec4899','#84cc16','#f97316','#6366f1'
  ]
  const colorIndex = user?.username
    ? user.username.charCodeAt(0) % colors.length
    : 0

  const sizeMap = { sm: 32, md: 40, lg: 52, xl: 80 }
  const px = sizeMap[size] || 40
  const fontSize = px * 0.38

  if (user?.avatar) {
    return <img src={user.avatar} alt={user.username} className={`avatar avatar-${size}`} style={{ width: px, height: px, borderRadius: '50%', objectFit: 'cover' }} />
  }

  return (
    <div
      className={`avatar avatar-${size}`}
      style={{
        width: px, height: px, borderRadius: '50%',
        background: colors[colorIndex], color: 'white',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize, fontWeight: 700, fontFamily: 'var(--font-display)', flexShrink: 0
      }}
    >
      {initials}
    </div>
  )
}

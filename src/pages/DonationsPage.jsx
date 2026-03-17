import { useState } from 'react'
import { Link } from 'react-router-dom'

const IMPACT_STORIES = [
  {
    name: 'Amara, 22',
    country: '🇬🇭 Ghana',
    story: 'Could not afford her final semester fees. A donation from a stranger in Canada kept her in school. She graduated three months later.',
    amount: '$340',
    color: '#1e40af',
    init: 'AK'
  },
  {
    name: 'Ravi, 24',
    country: '🇮🇳 India',
    story: 'Lost his part-time job mid-semester. Donations covered his rent for two months while he found his footing. He is now in his final year.',
    amount: '$520',
    color: '#065f46',
    init: 'RK'
  },
  {
    name: 'Sofia, 21',
    country: '🇧🇷 Brazil',
    story: 'Fled an unsafe home situation with nothing. Emergency donations covered a hostel for three weeks until her university housing came through.',
    amount: '$280',
    color: '#7c2d12',
    init: 'SC'
  },
]

const DONATION_AMOUNTS = [10, 25, 50, 100, 250, 500]

const HOW_IT_WORKS = [
  {
    icon: '🤝',
    title: 'You donate',
    desc: 'Any amount. Every dollar goes directly into the Student Emergency Fund — zero platform fees taken.'
  },
  {
    icon: '🎓',
    title: 'Students apply',
    desc: 'Verified students in genuine hardship submit a request. Our team reviews every case with care, not bureaucracy.'
  },
  {
    icon: '⚡',
    title: 'Help reaches them fast',
    desc: 'Approved students receive funds within 48 hours. No long waits when someone is in crisis.'
  },
  {
    icon: '📋',
    title: 'Full transparency',
    desc: 'We publish monthly reports showing every dollar received and every student helped. You will always know your impact.'
  },
]

export default function DonationsPage() {
  const [selectedAmount, setSelectedAmount] = useState(25)
  const [customAmount, setCustomAmount] = useState('')
  const [donorName, setDonorName] = useState('')
  const [donorEmail, setDonorEmail] = useState('')
  const [message, setMessage] = useState('')
  const [anonymous, setAnonymous] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)

  const finalAmount = customAmount ? Number(customAmount) : selectedAmount

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!finalAmount || finalAmount < 1) return
    setLoading(true)
    // TODO: Connect to your payment processor (Stripe, PayPal, etc.)
    // For now we simulate a successful submission
    setTimeout(() => {
      setLoading(false)
      setSubmitted(true)
    }, 1500)
  }

  if (submitted) {
    return (
      <div style={{ maxWidth: 600, margin: '0 auto', textAlign: 'center', padding: '60px 24px' }}>
        <div style={{ fontSize: 72, marginBottom: 20 }}>💛</div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, color: 'var(--primary)', marginBottom: 12 }}>
          Thank you{donorName && !anonymous ? `, ${donorName}` : ''}.
        </h1>
        <p style={{ fontSize: 17, lineHeight: 1.7, color: 'var(--text-muted)', marginBottom: 20, maxWidth: 480, margin: '0 auto 20px' }}>
          Your donation of <strong style={{ color: 'var(--text)' }}>${finalAmount}</strong> is now part of something that will change a student's life. You may never know their name — but they will feel your kindness at exactly the moment they needed it most.
        </p>
        <div className="card" style={{ padding: 24, marginBottom: 24, background: 'var(--primary-light)', border: '1px solid #c7d7ff' }}>
          <p style={{ fontSize: 15, fontStyle: 'italic', color: 'var(--primary)', lineHeight: 1.7 }}>
            "We are not in this world alone. We have to rely on each other, and we should show understanding and compassion toward others and help them in their time of need."
          </p>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 8, fontWeight: 600 }}>— Judge Frank Caprio</p>
        </div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/" className="btn btn-primary">Back to Home</Link>
          <button className="btn btn-outline" onClick={() => setSubmitted(false)}>Donate Again</button>
        </div>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto' }}>

      {/* ── Page Header ── */}
      <div style={{
        background: 'linear-gradient(135deg, #003262 0%, #0a4a82 100%)',
        borderRadius: 'var(--radius-lg)', padding: '48px 40px',
        marginBottom: 32, position: 'relative', overflow: 'hidden', color: 'white'
      }}>
        <div style={{ position: 'absolute', top: -40, right: -40, width: 200, height: 200, borderRadius: '50%', background: 'rgba(253,181,21,0.08)' }} />
        <div style={{ position: 'absolute', bottom: -20, left: 60, width: 120, height: 120, borderRadius: '50%', background: 'rgba(253,181,21,0.05)' }} />
        <div style={{ position: 'relative' }}>
          <div className="badge" style={{ background: 'rgba(253,181,21,0.15)', color: '#FDB515', border: '1px solid rgba(253,181,21,0.3)', marginBottom: 14 }}>
            💛 Student Emergency Fund
          </div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(26px,4vw,40px)', fontWeight: 800, marginBottom: 12, lineHeight: 1.2 }}>
            Be the reason a student<br />does not give up today.
          </h1>
          <p style={{ opacity: 0.8, maxWidth: 520, fontSize: 16, lineHeight: 1.7, marginBottom: 24 }}>
            Right now, a student somewhere in the world is deciding whether to drop out because of money. Your donation — any amount — can be the thing that keeps them going.
          </p>
          <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
            {[['$47,200', 'Raised so far'],['312','Students helped'],['48','Countries reached'],['100%','Goes to students']].map(([v, l]) => (
              <div key={l}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 800, color: '#FDB515' }}>{v}</div>
                <div style={{ fontSize: 12, opacity: 0.6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 24, alignItems: 'start' }}>

        {/* ── Left column ── */}
        <div>

          {/* The Caprio Quote */}
          <div className="card" style={{ marginBottom: 24, background: 'var(--primary-light)', border: '1px solid #c7d7ff' }}>
            <div className="card-body" style={{ padding: '20px 24px' }}>
              <p style={{ fontSize: 16, fontStyle: 'italic', lineHeight: 1.7, color: 'var(--primary)', marginBottom: 10 }}>
                "A gentle nudge can change a life for the better. Sometimes, a hand on the shoulder can make all the difference — letting someone know you care about their well-being."
              </p>
              <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)' }}>— Judge Frank Caprio, whose belief in human compassion inspired this platform</p>
            </div>
          </div>

          {/* How it works */}
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, marginBottom: 16 }}>How your donation works</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 32 }}>
            {HOW_IT_WORKS.map(h => (
              <div key={h.title} className="card">
                <div className="card-body" style={{ padding: 18 }}>
                  <div style={{ fontSize: 24, marginBottom: 10 }}>{h.icon}</div>
                  <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 6 }}>{h.title}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.55 }}>{h.desc}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Impact stories */}
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, marginBottom: 16 }}>Stories of students you helped</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 32 }}>
            {IMPACT_STORIES.map(s => (
              <div key={s.name} className="card">
                <div className="card-body" style={{ display: 'flex', gap: 16, padding: 20 }}>
                  <div style={{
                    width: 48, height: 48, borderRadius: '50%', flexShrink: 0,
                    background: `linear-gradient(135deg, ${s.color}, ${s.color}99)`,
                    color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 700, fontSize: 14, fontFamily: 'var(--font-display)'
                  }}>{s.init}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <div>
                        <span style={{ fontWeight: 700, fontSize: 14 }}>{s.name}</span>
                        <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 8 }}>{s.country}</span>
                      </div>
                      <span className="badge badge-success">{s.amount} received</span>
                    </div>
                    <p style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.6, fontStyle: 'italic' }}>"{s.story}"</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Transparency box */}
          <div className="card" style={{ background: 'var(--secondary-light)', border: '1px solid var(--secondary)', marginBottom: 24 }}>
            <div className="card-body" style={{ padding: 20 }}>
              <div style={{ fontWeight: 700, fontSize: 15, color: '#065f46', marginBottom: 8 }}>📋 Our promise to you</div>
              <ul style={{ fontSize: 14, color: '#047857', lineHeight: 1.8, paddingLeft: 16 }}>
                <li>100% of donations go directly to students in need</li>
                <li>We publish a full monthly report — every dollar in, every student helped</li>
                <li>No donation is used for platform running costs or salaries</li>
                <li>Every student who receives funds is a verified member of this community</li>
                <li>You can request a full breakdown of how your donation was used at any time</li>
              </ul>
            </div>
          </div>

        </div>

        {/* ── Right column — Donation Form ── */}
        <div style={{ position: 'sticky', top: 'calc(var(--header-height) + 20px)' }}>
          <div className="card" style={{ border: '2px solid var(--primary)' }}>
            <div style={{ background: 'var(--primary)', padding: '16px 20px', borderRadius: 'var(--radius) var(--radius) 0 0' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, color: 'white' }}>Make a donation</div>
              <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 2 }}>Every amount changes a life</div>
            </div>
            <div className="card-body" style={{ padding: 24 }}>
              <form onSubmit={handleSubmit}>

                {/* Amount selector */}
                <div className="form-group">
                  <label className="form-label">Choose an amount (USD)</label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8, marginBottom: 10 }}>
                    {DONATION_AMOUNTS.map(amount => (
                      <button
                        key={amount}
                        type="button"
                        onClick={() => { setSelectedAmount(amount); setCustomAmount('') }}
                        style={{
                          padding: '10px 4px', borderRadius: 'var(--radius-sm)',
                          border: '2px solid',
                          borderColor: selectedAmount === amount && !customAmount ? 'var(--primary)' : 'var(--border)',
                          background: selectedAmount === amount && !customAmount ? 'var(--primary-light)' : 'transparent',
                          color: selectedAmount === amount && !customAmount ? 'var(--primary)' : 'var(--text-muted)',
                          fontWeight: 700, fontSize: 15, cursor: 'pointer', transition: 'all 0.15s'
                        }}
                      >
                        ${amount}
                      </button>
                    ))}
                  </div>
                  <input
                    type="number"
                    className="form-input"
                    placeholder="Or enter your own amount"
                    value={customAmount}
                    min="1"
                    onChange={e => { setCustomAmount(e.target.value); setSelectedAmount(null) }}
                  />
                </div>

                {/* Impact preview */}
                {finalAmount >= 1 && (
                  <div style={{ background: 'var(--primary-light)', borderRadius: 'var(--radius-sm)', padding: '12px 14px', marginBottom: 16, fontSize: 13, color: 'var(--primary)', lineHeight: 1.6 }}>
                    💡 <strong>${finalAmount}</strong> could {
                      finalAmount < 20 ? 'cover a student\'s textbook or a week of meals' :
                      finalAmount < 50 ? 'pay a student\'s internet bill for a month' :
                      finalAmount < 100 ? 'cover emergency accommodation for a night' :
                      finalAmount < 250 ? 'help a student survive a month of crisis' :
                      'change the entire trajectory of a student\'s year'
                    }
                  </div>
                )}

                {/* Donor info */}
                <div className="form-group">
                  <label className="form-label">Your name</label>
                  <input
                    type="text" className="form-input"
                    placeholder="How should we thank you?"
                    value={donorName}
                    onChange={e => setDonorName(e.target.value)}
                    disabled={anonymous}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Email address</label>
                  <input
                    type="email" className="form-input"
                    placeholder="For your donation receipt"
                    value={donorEmail}
                    onChange={e => setDonorEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Leave a message for students <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional)</span></label>
                  <textarea
                    className="form-textarea"
                    placeholder="e.g. 'I was once a struggling student too. Keep going — it gets better.'"
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    rows={3}
                    maxLength={200}
                  />
                  <div className="form-hint">{message.length}/200 · Your message will be shared with students who receive support</div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
                  <input type="checkbox" id="anon-donor" checked={anonymous} onChange={e => setAnonymous(e.target.checked)} />
                  <label htmlFor="anon-donor" style={{ fontSize: 13, cursor: 'pointer', color: 'var(--text-muted)' }}>
                    Donate anonymously
                  </label>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ width: '100%', justifyContent: 'center', padding: 14, fontSize: 16 }}
                  disabled={loading || !finalAmount || finalAmount < 1}
                >
                  {loading
                    ? <><span className="spinner" style={{ width: 18, height: 18 }} /> Processing...</>
                    : `💛 Donate $${finalAmount || '...'}`
                  }
                </button>

                <div style={{ textAlign: 'center', marginTop: 12, fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.6 }}>
                  🔒 Secure payment · SSL encrypted<br />
                  You will receive a receipt by email
                </div>

              </form>
            </div>
          </div>

          {/* Other ways to help */}
          <div className="card" style={{ marginTop: 16 }}>
            <div className="card-header"><span style={{ fontWeight: 700, fontSize: 14 }}>Other ways to help</span></div>
            <div className="card-body" style={{ padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { icon: '📢', title: 'Spread the word', desc: 'Share our mission with friends, family, or colleagues who care about education.' },
                { icon: '🧑‍🏫', title: 'Volunteer your time', desc: 'Become a verified helper and give students the benefit of your knowledge.' },
                { icon: '🏛️', title: 'Corporate giving', desc: 'Does your company match donations? Email us to set up a partnership.' },
              ].map(o => (
                <div key={o.title} style={{ display: 'flex', gap: 10 }}>
                  <span style={{ fontSize: 18, flexShrink: 0 }}>{o.icon}</span>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{o.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{o.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
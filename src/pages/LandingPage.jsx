import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const FEATURE_DATA = [
  [
    { icon: '📝', title: 'Post Discussions', desc: 'Start conversations on any topic — academic, career, campus life, or personal. Use categories and tags for discoverability.', tag: 'Public' },
    { icon: '🔍', title: 'Smart Search', desc: 'Find threads, users, and communities instantly. Search by topic, university, country, or tag across the entire platform.', tag: 'Real-time' },
    { icon: '🗳️', title: 'Community Voting', desc: 'Upvote the best answers. Reddit-style hot scores surface the most helpful content to the top automatically.', tag: 'Peer-rated' },
    { icon: '🎭', title: 'Anonymous Posts', desc: 'Sensitive topics can be posted anonymously. Ask about mental health, relationships, or personal struggles without judgment.', tag: 'Private' },
    { icon: '💬', title: 'Private Messaging', desc: 'Chat directly with other students, moderators, and professionals in a secure, encrypted messaging system.', tag: 'Secure' },
    { icon: '🔔', title: 'Smart Notifications', desc: 'Never miss a reply, ticket update, or community announcement. Control exactly what you hear about.', tag: 'Customisable' },
  ],
  [
    { icon: '🎫', title: 'Help Ticket System', desc: 'Submit detailed requests by category. Track status from open to in-progress to resolved in real time.', tag: '< 2hr Response' },
    { icon: '🛡️', title: 'Verified Moderators', desc: 'Global and university-level moderators triage er has been background-vetted.', tag: 'Vetted' },
    { icon: '⭐', title: 'Professional Network', desc: 'Academic advisors, career counselors, immigration lawyers, and mental health professionals on the platform.', tag: 'Expert' },
    { icon: '📊', title: 'Progress Tracking', desc: 'See the full conversation history for every ticket. Rate your helper after resolution to improve the service.', tag: 'Transparent' },
    { icon: '🌐', title: 'Multi-language', desc: 'Submit tickets in your language. Translation support across 20+ languages — no barrier to getting help.', tag: 'Global' },
    { icon: '🔏', title: 'Confidential Mode', desc: 'Sensitive tickets (mental health, legal) are automatically assigned to specialist helpers with privacy protection.', tag: 'Protected' },
  ],
  [
    { icon: '📧', title: 'Email Verification', desc: 'Level 1 verification via email. .edu addresses are instantly approved — building trust from day one.', tag: 'Level 1' },
    { icon: '🪪', title: 'Student ID Upload', desc: 'Upload your student card for Level 2 verification. Reviewed by our team within 24 hours — earn your ✓ badge.', tag: 'Level 2' },
    { icon: '🤖', title: 'AI-Assisted Moderation', desc: 'Automated content review flags inappropriate posts before any human sees them. Keeping the community safe 24/7.', tag: 'Auto-flagged' },
    { icon: '🧑‍⚖️', title: 'University Ambassadors', desc: 'Student volunteers moderate their own campus communities. Peer oversight creates accountability at every level.', tag: 'Peer Moderation' },
    { icon: '🚨', title: 'User Reporting', desc: 'One-click reporting for any content. Our team reviews every report within 4 hours — zero tolerance policy.', tag: '< 4hr Review' },
    { icon: '🏆', title: 'Reputation System', desc: 'Earn points for helpful replies. Top contributors are featured, unlocking moderator roles and professional recognition.', tag: 'Merit-based' },
  ],
]

const STEP_PREVIEWS = [
  { icon: '✉️', title: 'Sign Up in Seconds', desc: "Just an email address. No credit card, no barriers. Students everywhere are welcome." },
  { icon: '🪪', title: 'Upload Your Student ID', desc: 'A quick photo of your student card gets you fully verified within 24 hours.' },
  { icon: '🌍', title: 'Find Your Campus', desc: 'Search 850+ universities. Your community is waiting — join and introduce yourself.' },
  { icon: '🚀', title: 'Start Learning & Helping', desc: "Ask questions, share knowledge, submit help tickets. You're part of the global campus now." },
]

const HERO_IMAGES = [
  'https://images.pexels.com/photos/9572479/pexels-photo-9572479.jpeg?cs=srgb&dl=pexels-tima-miroshnichenko-9572479.jpg&fm=jpg',
  'https://images.pexels.com/photos/9572464/pexels-photo-9572464.jpeg?cs=srgb&dl=pexels-tima-miroshnichenko-9572464.jpg&fm=jpg',
  'https://images.pexels.com/photos/7777711/pexels-photo-7777711.jpeg?cs=srgb&dl=pexels-mikhail-nilov-7777711.jpg&fm=jpg',
  'https://images.pexels.com/photos/9572688/pexels-photo-9572688.jpeg?cs=srgb&dl=pexels-tima-miroshnichenko-9572688.jpg&fm=jpg',
  'https://cdn.pixabay.com/photo/2015/03/30/14/15/students-699401_1280.jpg',
]

export default function LandingPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const featureTabRef = useRef(0)
  const heroIntervalRef = useRef(null)
  const stepIntervalRef = useRef(null)
  const currentStepRef = useRef(0)
  const [heroIndex, setHeroIndex] = useState(0)

  // If already logged in, redirect to the main app dashboard
  useEffect(() => {
    if (user) navigate('/home', { replace: true })
  }, [user, navigate])

  useEffect(() => {
    // Nav scroll effect
    const nav = document.getElementById('lp-nav')
    const onScroll = () => nav?.classList.toggle('lp-nav-scrolled', window.scrollY > 60)
    window.addEventListener('scroll', onScroll)

    // Duplicate ticker
    const track = document.getElementById('lp-ticker-track')
    if (track) track.innerHTML += track.innerHTML

    // Render initial features
    renderFeatures(0)

    // Auto-advance steps
    stepIntervalRef.current = setInterval(() => {
      currentStepRef.current = (currentStepRef.current + 1) % 4
      setStep(currentStepRef.current)
    }, 3500)

    // Rotate hero background images
    heroIntervalRef.current = setInterval(() => {
      setHeroIndex(i => (i + 1) % HERO_IMAGES.length)
    }, 30000)

    // Intersection observer for animations
    const els = document.querySelectorAll('.lp-animate')
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('lp-visible'); obs.unobserve(e.target) } })
    }, { threshold: 0.12 })
    els.forEach(el => obs.observe(el))

    return () => {
      window.removeEventListener('scroll', onScroll)
      clearInterval(stepIntervalRef.current)
      clearInterval(heroIntervalRef.current)
      obs.disconnect()
    }
  }, [])

  function renderFeatures(idx) {
    featureTabRef.current = idx
    const grid = document.getElementById('lp-features-grid')
    if (!grid) return
    grid.innerHTML = FEATURE_DATA[idx].map(c => `
      <div class="lp-feature-card">
        <div class="lp-feature-icon">${c.icon}</div>
        <div class="lp-feature-title">${c.title}</div>
        <p class="lp-feature-desc">${c.desc}</p>
        <div class="lp-feature-tag">${c.tag}</div>
      </div>
    `).join('')
    grid.querySelectorAll('.lp-feature-card').forEach((el, i) => {
      el.style.cssText = 'opacity:0;transform:translateY(16px);transition:none'
      requestAnimationFrame(() => requestAnimationFrame(() => {
        el.style.cssText = `opacity:1;transform:translateY(0);transition:opacity 0.4s ease ${i * 0.06}s,transform 0.4s cubic-bezier(0.22,1,0.36,1) ${i * 0.06}s`
      }))
    })
  }

  function setFeatureTab(idx) {
    document.querySelectorAll('.lp-feat-nav-btn').forEach((b, i) => b.classList.toggle('lp-feat-active', i === idx))
    renderFeatures(idx)
  }

  function setStep(idx) {
    document.querySelectorAll('.lp-step').forEach((s, i) => s.classList.toggle('lp-step-active', i === idx))
    const visual = document.getElementById('lp-steps-visual')
    if (!visual) return
    const p = STEP_PREVIEWS[idx]
    visual.style.cssText = 'opacity:0;transform:scale(0.96);transition:opacity 0.2s,transform 0.2s'
    setTimeout(() => {
      visual.innerHTML = `<div class="lp-step-preview"><div class="lp-step-icon">${p.icon}</div><div class="lp-step-title">${p.title}</div><div class="lp-step-desc">${p.desc}</div></div>`
      visual.style.cssText = 'opacity:1;transform:scale(1);transition:opacity 0.25s,transform 0.25s'
    }, 200)
  }

  function handleCTA(e) {
    e.preventDefault()
    const email = document.getElementById('lp-cta-email')?.value?.trim()
    if (!email || !email.includes('@')) {
      document.getElementById('lp-cta-email').style.borderColor = '#ef4444'
      setTimeout(() => { document.getElementById('lp-cta-email').style.borderColor = '' }, 2000)
      return
    }
    navigate(`/register?email=${encodeURIComponent(email)}`)
  }

  return (
    <>
      <style>{`
        /* â”€â”€ Google Fonts â”€â”€ */
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@500;600;700;800&family=Source+Sans+3:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400&display=swap');

        /* â”€â”€ Tokens â”€â”€ */
        .lp-root {
          --lp-blue:       #003262;
          --lp-blue-dark:  #002145;
          --lp-blue-mid:   #0a4a82;
          --lp-gold:       #FDB515;
          --lp-gold-dark:  #E8A200;
          --lp-gold-pale:  #FEF0C7;
          --lp-founders:   #3B7EA1;
          --lp-medalist:   #C4820A;
          --lp-stone:      #F5F0E8;
          --lp-border:     rgba(0,50,98,0.12);
          --lp-serif:      'Montserrat', system-ui, sans-serif;
          --lp-sans:       'Source Sans 3', system-ui, sans-serif;
          font-family: var(--lp-sans);
          color: #1A1A1A;
          background: #fff;
          -webkit-font-smoothing: antialiased;
        }
        .lp-root *, .lp-root *::before, .lp-root *::after { box-sizing: border-box; margin: 0; padding: 0; }
        .lp-root a { color: inherit; text-decoration: none; }
        .lp-root button { cursor: pointer; font-family: var(--lp-sans); }

        /* â”€â”€ Animations â”€â”€ */
        @keyframes lp-fadeUp   { from { opacity:0; transform:translateY(28px) } to { opacity:1; transform:translateY(0) } }
        @keyframes lp-fadeIn   { from { opacity:0 } to { opacity:1 } }
        @keyframes lp-float    { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
        @keyframes lp-ticker   { from{transform:translateX(0)} to{transform:translateX(-50%)} }
        @keyframes lp-shimmer  { 0%{background-position:-200% center} 100%{background-position:200% center} }

        .lp-animate { opacity:0; transform:translateY(20px); transition: opacity 0.7s cubic-bezier(0.22,1,0.36,1), transform 0.7s cubic-bezier(0.22,1,0.36,1); }
        .lp-animate.lp-visible { opacity:1; transform:translateY(0); }
        .lp-d1 { transition-delay:0.05s } .lp-d2 { transition-delay:0.15s }
        .lp-d3 { transition-delay:0.25s } .lp-d4 { transition-delay:0.35s }
        .lp-d5 { transition-delay:0.45s } .lp-d6 { transition-delay:0.55s }

        /* â”€â”€ Nav â”€â”€ */
        #lp-nav {
          position:fixed;top:0;left:0;right:0;z-index:1000;
          background:transparent;
          backdrop-filter:none;
          border-bottom:none;
          transition:all 0.3s;
        }
        #lp-nav.lp-nav-scrolled {
          background:transparent;
          border-bottom:none;
          box-shadow:none;
        }
        .lp-nav-inner {
          max-width:1200px;margin:0 auto;
          display:flex;align-items:center;
          padding:0 24px;height:68px;gap:32px;
        }
        .lp-logo { display:flex;align-items:center;gap:10px;flex-shrink:0; }
        .lp-logo-mark {
          width:36px;height:36px;border-radius:8px;
          background:var(--lp-gold);display:flex;align-items:center;justify-content:center;
          font-family:var(--lp-serif);font-weight:700;font-size:18px;color:var(--lp-blue);flex-shrink:0;
        }
        .lp-logo-text { font-family:var(--lp-serif);font-weight:600;font-size:17px;color:#fff;line-height:1.1; }
        .lp-logo-text span { color:var(--lp-gold); }
        .lp-nav-links { display:flex;align-items:center;gap:4px;flex:1; }
        .lp-nav-link {
          padding:6px 14px;border-radius:6px;font-size:14px;font-weight:400;
          color:rgba(255,255,255,0.8);transition:all 0.15s;white-space:nowrap;
        }
        .lp-nav-link:hover { background:rgba(255,255,255,0.08);color:#fff; }
        .lp-nav-actions { display:flex;align-items:center;gap:10px;flex-shrink:0; }
        .lp-btn-login {
          padding:7px 18px;border-radius:6px;font-size:14px;font-weight:500;
          color:rgba(255,255,255,0.9);background:transparent;
          border:1px solid rgba(255,255,255,0.25);transition:all 0.15s;
        }
        .lp-btn-login:hover { background:rgba(255,255,255,0.1);border-color:rgba(255,255,255,0.4); }
        .lp-btn-join {
          padding:7px 20px;border-radius:6px;font-size:14px;font-weight:600;
          color:var(--lp-blue);background:var(--lp-gold);border:none;transition:all 0.15s;
        }
        .lp-btn-join:hover { background:var(--lp-gold-dark);transform:translateY(-1px);box-shadow:0 4px 12px rgba(253,181,21,0.4); }

        /* â”€â”€ Hero â”€â”€ */
        .lp-hero {
          position:relative;min-height:100vh;background:#000;
          display:flex;flex-direction:column;overflow:hidden;
        }
        .lp-hero-photo {
          position:absolute;inset:0;z-index:0;
          background-size:cover;background-position:center;
          filter:none;
          transition:opacity 0.6s ease;
        }
        .lp-hero-overlay {
          position:absolute;inset:0;z-index:1;
          background:linear-gradient(115deg,rgba(0,0,0,0.35) 0%,rgba(0,0,0,0.18) 50%,rgba(0,0,0,0.32) 100%);
        }
        .lp-hero-arc {
          position:absolute;bottom:-2px;left:0;right:0;z-index:2;height:80px;overflow:hidden;
        }
        .lp-hero-arc svg { width:100%;height:100%; }
        .lp-hero-content {
          position:relative;z-index:3;flex:1;
          display:flex;flex-direction:column;justify-content:center;
          max-width:1200px;margin:0 auto;padding:120px 24px 80px;width:100%;
        }
        .lp-eyebrow {
          display:inline-flex;align-items:center;gap:8px;
          padding:5px 14px;border-radius:20px;
          background:transparent;border:1px solid var(--lp-gold);
          font-size:12px;font-weight:600;color:var(--lp-gold);
          letter-spacing:0.08em;text-transform:uppercase;margin-bottom:20px;
        }
        .lp-eyebrow::before {
          content:'';width:6px;height:6px;border-radius:50%;background:var(--lp-gold);
          animation:lp-float 2s ease-in-out infinite;
        }
        .lp-hero-h1 {
          font-family:var(--lp-serif);font-size:clamp(42px,7vw,80px);font-weight:800;
          line-height:1.06;color:#fff;max-width:780px;letter-spacing:-0.015em;
          text-shadow:0 6px 26px rgba(0,0,0,0.45);
        }
        .lp-hero-h1 .lp-gold-word { color:var(--lp-gold);font-style:normal; }
        .lp-hero-h1 em { font-style:normal;color:#fff; }
        .lp-hero-rule {
          width:64px;height:3px;margin:28px 0;
          background:var(--lp-gold);border-radius:2px;
        }
        .lp-hero-sub {
          font-size:19px;font-weight:500;line-height:1.65;
          color:#fff;max-width:560px;letter-spacing:0.01em;
          text-shadow:0 4px 18px rgba(0,0,0,0.4);
        }
        .lp-hero-cta-row {
          display:flex;align-items:center;gap:14px;margin-top:36px;flex-wrap:wrap;
        }
        .lp-btn-hero-primary {
          padding:14px 32px;border-radius:6px;font-size:15px;font-weight:600;
          color:#fff;background:var(--lp-gold);border:none;
          transition:all 0.2s cubic-bezier(0.22,1,0.36,1);
          box-shadow:0 4px 16px rgba(253,181,21,0.35);
          display:flex;align-items:center;gap:8px;
        }
        .lp-btn-hero-primary:hover { background:var(--lp-gold);transform:translateY(-2px);box-shadow:0 8px 24px rgba(253,181,21,0.45); }
        .lp-btn-hero-secondary {
          padding:14px 28px;border-radius:6px;font-size:15px;font-weight:500;
          color:#fff;background:transparent;
          border:1px solid #fff;transition:all 0.15s;
          display:flex;align-items:center;gap:8px;
        }
        .lp-btn-hero-secondary:hover { background:#fff;border-color:#fff;color:#0b0b0b; }
        .lp-hero-trust {
          display:flex;align-items:center;gap:6px;
          margin-top:48px;font-size:13px;color:#fff;
        }
        .lp-avatars { display:flex;margin-right:4px; }
        .lp-avatar-bubble {
          width:28px;height:28px;border-radius:50%;border:2px solid rgba(255,255,255,0.15);
          margin-right:-8px;font-size:11px;font-weight:700;
          display:flex;align-items:center;justify-content:center;color:#fff;
        }
        .lp-hero-stats {
          position:relative;z-index:3;
          background:transparent;
          border-top:none;
          backdrop-filter:none;padding:24px;
        }
        .lp-stats-inner {
          max-width:1200px;margin:0 auto;
          display:grid;grid-template-columns:repeat(4,1fr);
        }
        .lp-stat {
          text-align:center;padding:0 16px;
          border-right:1px solid rgba(255,255,255,0.1);
        }
        .lp-stat:last-child { border-right:none; }
        .lp-stat-val {
          font-family:var(--lp-serif);font-size:32px;font-weight:600;
          color:var(--lp-gold);line-height:1;display:block;margin-bottom:4px;
          text-shadow:0 1px 4px rgba(0,0,0,0.35);
        }
        .lp-stat-lbl {
          font-size:12px;color:rgba(255,255,255,0.9);
          text-transform:uppercase;letter-spacing:0.08em;font-weight:500;
          text-shadow:0 1px 4px rgba(0,0,0,0.35);
        }

        /* â”€â”€ Ticker â”€â”€ */
        .lp-ticker { background:var(--lp-gold);padding:10px 0;overflow:hidden;white-space:nowrap; }
        .lp-ticker-track { display:inline-flex;animation:lp-ticker 30s linear infinite; }
        .lp-ticker-item {
          display:inline-flex;align-items:center;gap:8px;padding:0 32px;
          font-size:13px;font-weight:600;color:var(--lp-blue);letter-spacing:0.02em;
        }
        .lp-ticker-dot { width:4px;height:4px;border-radius:50%;background:var(--lp-blue);opacity:0.5; }

        /* â”€â”€ Section scaffolding â”€â”€ */
        .lp-section { padding:96px 24px; }
        .lp-inner { max-width:1200px;margin:0 auto; }
        .lp-section-label {
          font-size:11px;font-weight:700;letter-spacing:0.12em;
          text-transform:uppercase;color:var(--lp-medalist);
          margin-bottom:12px;display:flex;align-items:center;gap:8px;
        }
        .lp-section-label::before { content:'';width:28px;height:2px;background:var(--lp-gold);border-radius:1px; }
        .lp-section-h2 {
          font-family:var(--lp-serif);font-size:clamp(28px,4vw,42px);font-weight:500;
          line-height:1.2;color:var(--lp-blue);letter-spacing:-0.01em;max-width:680px;
        }
        .lp-section-h2 em { font-style:italic;color:var(--lp-founders); }
        .lp-section-sub {
          margin-top:14px;font-size:17px;line-height:1.7;
          color:#6B6559;max-width:540px;font-weight:300;
        }

        /* â”€â”€ Features â”€â”€ */
        .lp-features-section { background:var(--lp-stone); }
        .lp-features-header {
          display:grid;grid-template-columns:1fr 1fr;gap:48px;
          align-items:end;margin-bottom:64px;
        }
        .lp-feat-nav { display:flex;flex-direction:column;gap:4px; }
        .lp-feat-nav-btn {
          display:flex;align-items:center;gap:12px;padding:14px 16px;
          border-radius:10px;background:transparent;border:none;text-align:left;
          cursor:pointer;transition:all 0.2s;
        }
        .lp-feat-nav-btn:hover { background:rgba(0,50,98,0.05); }
        .lp-feat-nav-btn.lp-feat-active { background:#fff;box-shadow:0 1px 3px rgba(0,50,98,0.08); }
        .lp-feat-nav-icon {
          width:36px;height:36px;border-radius:8px;flex-shrink:0;
          display:flex;align-items:center;justify-content:center;font-size:17px;
          background:var(--lp-gold-pale);transition:all 0.2s;
        }
        .lp-feat-nav-btn.lp-feat-active .lp-feat-nav-icon { background:var(--lp-blue); }
        .lp-feat-nav-text strong { display:block;font-size:14px;font-weight:600;color:#1A1A1A; }
        .lp-feat-nav-text span { font-size:12px;color:#6B6559; }
        .lp-feat-nav-btn.lp-feat-active .lp-feat-nav-text strong { color:var(--lp-blue); }
        .lp-features-grid { display:grid;grid-template-columns:repeat(3,1fr);gap:20px; }
        .lp-feature-card {
          background:#fff;border-radius:16px;padding:28px;
          border:1px solid var(--lp-border);transition:all 0.25s cubic-bezier(0.22,1,0.36,1);
          position:relative;overflow:hidden;
        }
        .lp-feature-card::before {
          content:'';position:absolute;top:0;left:0;right:0;height:3px;
          background:linear-gradient(90deg,var(--lp-gold),var(--lp-founders));
          opacity:0;transition:opacity 0.2s;
        }
        .lp-feature-card:hover { transform:translateY(-4px);box-shadow:0 12px 40px rgba(0,50,98,0.16);border-color:rgba(0,50,98,0.2); }
        .lp-feature-card:hover::before { opacity:1; }
        .lp-feature-icon {
          width:48px;height:48px;border-radius:12px;
          background:linear-gradient(135deg,var(--lp-blue),var(--lp-founders));
          display:flex;align-items:center;justify-content:center;font-size:20px;margin-bottom:16px;
        }
        .lp-feature-title { font-family:var(--lp-serif);font-size:18px;font-weight:600;color:var(--lp-blue);margin-bottom:8px; }
        .lp-feature-desc { font-size:14px;line-height:1.65;color:#6B6559;font-weight:300; }
        .lp-feature-tag {
          display:inline-flex;align-items:center;margin-top:14px;
          padding:3px 10px;border-radius:20px;font-size:11px;font-weight:600;
          letter-spacing:0.04em;background:var(--lp-gold-pale);color:var(--lp-medalist);text-transform:uppercase;
        }

        /* â”€â”€ Communities â”€â”€ */
        .lp-comm-section { background:#fff; }
        .lp-comm-layout { display:grid;grid-template-columns:1fr 1fr;gap:64px;align-items:center; }
        .lp-comm-visual { position:relative; }
        .lp-comm-stack { position:relative;height:440px; }
        .lp-comm-card {
          position:absolute;border-radius:16px;background:#fff;
          border:1px solid var(--lp-border);box-shadow:0 4px 16px rgba(0,50,98,0.12);
          padding:20px 22px;transition:transform 0.3s ease;
        }
        .lp-comm-c1 { top:0;left:0;right:40px;z-index:1; }
        .lp-comm-c2 { top:100px;left:20px;right:0;z-index:2; }
        .lp-comm-c3 { top:220px;left:0;right:60px;z-index:3;background:var(--lp-blue);border-color:transparent; }
        .lp-comm-c3 .lp-cn { color:var(--lp-gold); }
        .lp-comm-c3 .lp-cs { color:rgba(255,255,255,0.6); }
        .lp-comm-c3 .lp-ct { background:rgba(253,181,21,0.2);color:var(--lp-gold); }
        .lp-comm-c3 .lp-csval { color:rgba(255,255,255,0.9)!important; }
        .lp-comm-visual:hover .lp-comm-c1 { transform:translate(-4px,-4px) rotate(-1deg); }
        .lp-comm-visual:hover .lp-comm-c2 { transform:translate(4px,2px); }
        .lp-comm-visual:hover .lp-comm-c3 { transform:translate(-2px,4px) rotate(0.5deg); }
        .lp-ch { display:flex;align-items:center;gap:12px;margin-bottom:12px; }
        .lp-cf { font-size:28px;line-height:1; }
        .lp-cn { font-family:var(--lp-serif);font-size:17px;font-weight:600;color:var(--lp-blue); }
        .lp-cs { font-size:12px;color:#6B6559; }
        .lp-cstats { display:flex;gap:16px; }
        .lp-csval { font-size:15px;font-weight:600;color:#1A1A1A; }
        .lp-cslbl { font-size:11px;color:#6B6559;text-transform:uppercase;letter-spacing:0.05em; }
        .lp-ct {
          display:inline-flex;padding:3px 10px;border-radius:20px;
          font-size:11px;font-weight:600;letter-spacing:0.04em;
          background:var(--lp-gold-pale);color:var(--lp-medalist);margin-top:10px;text-transform:uppercase;
        }
        .lp-comm-feats { list-style:none;margin-top:28px;display:flex;flex-direction:column;gap:14px; }
        .lp-comm-feat {
          display:flex;align-items:flex-start;gap:12px;padding:16px 18px;
          border-radius:10px;background:var(--lp-stone);border:1px solid transparent;transition:all 0.2s;
        }
        .lp-comm-feat:hover { border-color:var(--lp-border);background:#fff;box-shadow:0 1px 3px rgba(0,50,98,0.08); }
        .lp-comm-feat-icon {
          width:32px;height:32px;border-radius:8px;flex-shrink:0;
          background:var(--lp-blue);display:flex;align-items:center;justify-content:center;font-size:14px;
        }
        .lp-comm-feat-title { font-size:14px;font-weight:600;color:#1A1A1A;margin-bottom:2px; }
        .lp-comm-feat-desc  { font-size:13px;color:#6B6559;line-height:1.5;font-weight:300; }
        .lp-btn-comm {
          display:inline-flex;align-items:center;gap:8px;margin-top:28px;
          padding:13px 26px;border-radius:6px;font-size:14px;font-weight:600;
          color:#fff;background:var(--lp-blue);border:none;transition:all 0.2s;
        }
        .lp-btn-comm:hover { background:var(--lp-blue-mid);transform:translateY(-2px);box-shadow:0 4px 16px rgba(0,50,98,0.12); }

        /* â”€â”€ Help â”€â”€ */
        .lp-help-section {
          background:var(--lp-blue);padding:96px 24px;position:relative;overflow:hidden;
        }
        .lp-help-bg {
          position:absolute;inset:0;z-index:0;
          background-image:linear-gradient(rgba(253,181,21,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(253,181,21,0.03) 1px,transparent 1px);
          background-size:40px 40px;
        }
        .lp-help-section .lp-section-h2 { color:#fff;max-width:600px; }
        .lp-help-section .lp-section-label { color:var(--lp-gold); }
        .lp-help-section .lp-section-label::before { background:rgba(253,181,21,0.4); }
        .lp-help-section .lp-section-sub { color:rgba(255,255,255,0.6); }
        .lp-help-cats { display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:48px; }
        .lp-help-cat {
          background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);
          border-radius:16px;padding:24px;transition:all 0.2s;cursor:pointer;
          position:relative;overflow:hidden;
        }
        .lp-help-cat::after {
          content:'';position:absolute;bottom:0;left:0;right:0;height:3px;
          background:var(--lp-gold);transform:scaleX(0);transform-origin:left;transition:transform 0.2s;
        }
        .lp-help-cat:hover { background:rgba(255,255,255,0.1);border-color:rgba(255,255,255,0.2);transform:translateY(-2px); }
        .lp-help-cat:hover::after { transform:scaleX(1); }
        .lp-help-cat-icon { font-size:28px;margin-bottom:12px; }
        .lp-help-cat-title { font-family:var(--lp-serif);font-size:17px;font-weight:600;color:#fff;margin-bottom:6px; }
        .lp-help-cat-desc { font-size:13px;color:rgba(255,255,255,0.55);line-height:1.55;font-weight:300; }
        .lp-help-cat-badge {
          display:inline-flex;margin-top:14px;padding:3px 10px;border-radius:20px;
          font-size:11px;font-weight:600;background:rgba(253,181,21,0.15);color:var(--lp-gold);
          text-transform:uppercase;letter-spacing:0.04em;
        }
        .lp-help-cta-row {
          display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px;
          margin-top:48px;padding:28px 32px;border-radius:16px;
          background:rgba(253,181,21,0.1);border:1px solid rgba(253,181,21,0.25);
        }
        .lp-help-cta-row strong { display:block;font-family:var(--lp-serif);font-size:20px;color:#fff;margin-bottom:4px; }
        .lp-help-cta-row p { font-size:14px;color:rgba(255,255,255,0.6);font-weight:300; }
        .lp-btn-help {
          padding:12px 28px;border-radius:6px;flex-shrink:0;
          font-size:14px;font-weight:600;color:var(--lp-blue);background:var(--lp-gold);
          border:none;transition:all 0.15s;
        }
        .lp-btn-help:hover { background:var(--lp-gold-dark);transform:translateY(-1px);box-shadow:0 4px 16px rgba(253,181,21,0.4); }

        /* â”€â”€ How it works â”€â”€ */
        .lp-how-section { background:#fff; }
        .lp-steps-layout { display:grid;grid-template-columns:1fr 1fr;gap:64px;margin-top:52px;align-items:center; }
        .lp-steps-list { display:flex;flex-direction:column; }
        .lp-step {
          display:flex;gap:20px;padding:24px 0;
          border-bottom:1px solid var(--lp-border);position:relative;cursor:pointer;transition:all 0.2s;
        }
        .lp-step:last-child { border-bottom:none; }
        .lp-step-num {
          width:36px;height:36px;border-radius:50%;flex-shrink:0;
          background:var(--lp-stone);border:2px solid var(--lp-border);
          display:flex;align-items:center;justify-content:center;
          font-family:var(--lp-serif);font-size:16px;font-weight:600;color:#6B6559;
          transition:all 0.2s;margin-top:2px;
        }
        .lp-step.lp-step-active .lp-step-num { background:var(--lp-blue);border-color:var(--lp-blue);color:#fff; }
        .lp-step-conn {
          position:absolute;left:18px;top:60px;bottom:0;
          width:2px;background:var(--lp-border);
        }
        .lp-step:last-child .lp-step-conn { display:none; }
        .lp-step.lp-step-active .lp-step-conn { background:var(--lp-gold); }
        .lp-step-title { font-family:var(--lp-serif);font-size:18px;font-weight:500;color:#1A1A1A;margin-bottom:6px;transition:all 0.2s; }
        .lp-step.lp-step-active .lp-step-title { color:var(--lp-blue); }
        .lp-step-desc { font-size:14px;color:#6B6559;line-height:1.6;font-weight:300; }
        #lp-steps-visual {
          background:var(--lp-stone);border-radius:24px;padding:32px;min-height:380px;
          display:flex;align-items:center;justify-content:center;
          border:1px solid var(--lp-border);position:relative;overflow:hidden;
        }
        #lp-steps-visual::before {
          content:'';position:absolute;top:-60px;right:-60px;
          width:200px;height:200px;border-radius:50%;background:var(--lp-gold);opacity:0.06;
        }
        .lp-step-preview { text-align:center; }
        .lp-step-icon { font-size:56px;margin-bottom:16px; }
        .lp-step-title-p {
          font-family:var(--lp-serif);font-size:20px;font-weight:500;color:var(--lp-blue);margin-bottom:8px;
        }
        .lp-step-desc-p { font-size:14px;color:#6B6559;line-height:1.6;max-width:280px;margin:0 auto; }

        /* â”€â”€ Testimonials â”€â”€ */
        .lp-testi-section { background:var(--lp-stone); }
        .lp-testi-grid { display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-top:48px; }
        .lp-testi-card {
          background:#fff;border-radius:16px;padding:28px;
          border:1px solid var(--lp-border);transition:all 0.2s;
        }
        .lp-testi-card:hover { transform:translateY(-3px);box-shadow:0 12px 40px rgba(0,50,98,0.12); }
        .lp-testi-card.lp-testi-featured { background:var(--lp-blue);border-color:transparent; }
        .lp-testi-card.lp-testi-featured .lp-testi-text { color:rgba(255,255,255,0.8); }
        .lp-testi-card.lp-testi-featured .lp-testi-name { color:var(--lp-gold); }
        .lp-testi-card.lp-testi-featured .lp-testi-role { color:rgba(255,255,255,0.5); }
        .lp-testi-card.lp-testi-featured .lp-testi-foot { border-top-color:rgba(255,255,255,0.15); }
        .lp-testi-stars { font-size:14px;color:var(--lp-gold-dark);margin-bottom:14px;letter-spacing:1px; }
        .lp-testi-quote { font-size:28px;font-family:var(--lp-serif);line-height:1;color:var(--lp-gold);margin-bottom:4px;opacity:0.7; }
        .lp-testi-text { font-family:var(--lp-serif);font-size:16px;line-height:1.65;color:#3D3D3D;font-style:italic;margin-bottom:20px; }
        .lp-testi-foot { display:flex;align-items:center;gap:10px;padding-top:16px;border-top:1px solid var(--lp-border); }
        .lp-testi-av { width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:700;flex-shrink:0; }
        .lp-testi-name { font-size:14px;font-weight:600;color:#1A1A1A; }
        .lp-testi-role { font-size:12px;color:#6B6559; }

        /* â”€â”€ Professionals â”€â”€ */
        .lp-pro-section { background:var(--lp-stone); }
        .lp-pro-grid { display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-top:48px; }
        .lp-pro-card {
          background:#fff;border-radius:16px;padding:24px;
          border:1px solid var(--lp-border);text-align:center;transition:all 0.2s;
        }
        .lp-pro-card:hover { transform:translateY(-4px);box-shadow:0 12px 40px rgba(0,50,98,0.16);border-color:rgba(0,50,98,0.2); }
        .lp-pro-av {
          width:64px;height:64px;border-radius:50%;display:flex;align-items:center;justify-content:center;
          font-size:22px;font-weight:700;margin:0 auto 12px;border:3px solid var(--lp-stone);
        }
        .lp-pro-verified {
          display:inline-flex;align-items:center;gap:4px;padding:2px 8px;
          border-radius:20px;margin-bottom:8px;font-size:10px;font-weight:700;
          letter-spacing:0.05em;background:var(--lp-gold-pale);color:var(--lp-medalist);text-transform:uppercase;
        }
        .lp-pro-name { font-family:var(--lp-serif);font-size:16px;font-weight:600;color:var(--lp-blue);margin-bottom:4px; }
        .lp-pro-spec { font-size:12px;color:#6B6559;margin-bottom:12px; }
        .lp-pro-stats { display:flex;justify-content:center;gap:16px;padding-top:12px;border-top:1px solid var(--lp-border); }
        .lp-pro-sv { font-size:16px;font-weight:700;color:var(--lp-blue); }
        .lp-pro-sl { font-size:10px;color:#6B6559;text-transform:uppercase;letter-spacing:0.04em; }

        /* â”€â”€ Final CTA â”€â”€ */
        .lp-cta-section {
          background:var(--lp-blue-dark);padding:96px 24px;text-align:center;position:relative;overflow:hidden;
        }
        .lp-cta-section::before {
          content:'';position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);
          width:120%;height:120%;
          background:radial-gradient(ellipse,rgba(59,126,161,0.2) 0%,transparent 70%);
        }
        .lp-cta-ey {
          display:inline-flex;align-items:center;gap:6px;padding:5px 14px;
          border-radius:20px;margin-bottom:20px;
          background:rgba(253,181,21,0.1);border:1px solid rgba(253,181,21,0.25);
          font-size:12px;font-weight:600;color:var(--lp-gold);
          letter-spacing:0.08em;text-transform:uppercase;position:relative;
        }
        .lp-cta-h2 {
          font-family:var(--lp-serif);font-size:clamp(32px,5vw,54px);
          font-weight:500;color:#fff;line-height:1.15;letter-spacing:-0.02em;
          max-width:640px;margin:0 auto 16px;position:relative;
        }
        .lp-cta-h2 em { font-style:italic;color:var(--lp-gold); }
        .lp-cta-sub { font-size:17px;color:rgba(255,255,255,0.6);font-weight:300;margin-bottom:36px;position:relative; }
        .lp-cta-form { display:flex;gap:10px;max-width:440px;margin:0 auto 20px;position:relative; }
        .lp-cta-input {
          flex:1;padding:14px 18px;border-radius:6px;
          border:1px solid rgba(255,255,255,0.2);background:rgba(255,255,255,0.08);
          color:#fff;font-size:14px;outline:none;transition:all 0.15s;
          backdrop-filter:blur(4px);font-family:var(--lp-sans);
        }
        .lp-cta-input::placeholder { color:rgba(255,255,255,0.35); }
        .lp-cta-input:focus { border-color:rgba(253,181,21,0.5);background:rgba(255,255,255,0.12); }
        .lp-btn-cta {
          padding:14px 24px;border-radius:6px;flex-shrink:0;
          font-size:14px;font-weight:600;color:var(--lp-blue);
          background:var(--lp-gold);border:none;transition:all 0.15s;
        }
        .lp-btn-cta:hover { background:var(--lp-gold-dark);transform:translateY(-1px);box-shadow:0 4px 16px rgba(253,181,21,0.4); }
        .lp-cta-fine { font-size:12px;color:rgba(255,255,255,0.35);position:relative; }

        /* â”€â”€ Footer â”€â”€ */
        .lp-footer {
          background:var(--lp-blue-dark);border-top:1px solid rgba(255,255,255,0.08);padding:64px 24px 32px;
        }
        .lp-footer-inner {
          max-width:1200px;margin:0 auto;
          display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:48px;
        }
        .lp-footer-logo { display:flex;align-items:center;gap:10px;margin-bottom:14px; }
        .lp-footer-mark {
          width:32px;height:32px;border-radius:7px;background:var(--lp-gold);
          display:flex;align-items:center;justify-content:center;
          font-family:var(--lp-serif);font-weight:700;font-size:16px;color:var(--lp-blue);
        }
        .lp-footer-name { font-family:var(--lp-serif);font-weight:600;font-size:16px;color:#fff; }
        .lp-footer-name span { color:var(--lp-gold); }
        .lp-footer-tagline { font-size:13px;color:#fff;line-height:1.6;font-weight:400;max-width:280px; }
        .lp-footer-fiat { display:flex;align-items:center;gap:8px;margin-top:20px;color:#fff;font-size:11px;font-style:italic; }
        .lp-footer-fiat::before { content:'';display:inline-block;width:16px;height:16px;border-radius:50%;background:rgba(253,181,21,0.4); }
        .lp-footer-col-title { font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#fff;margin-bottom:14px; }
        .lp-footer-links { display:flex;flex-direction:column;gap:8px; }
        .lp-footer-link { font-size:13px;color:#fff;font-weight:400;transition:color 0.15s; }
        .lp-footer-link:hover { color:#fff; }
        .lp-footer-bottom {
          max-width:1200px;margin:40px auto 0;padding-top:24px;
          border-top:1px solid rgba(255,255,255,0.08);
          display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;
          font-size:12px;color:#fff;
        }
        .lp-footer-bottom a { color:#fff;transition:color 0.15s; }
        .lp-footer-bottom a:hover { color:#fff; }

        /* â”€â”€ Responsive â”€â”€ */
        @media(max-width:1024px){
          .lp-features-header,.lp-comm-layout,.lp-steps-layout { grid-template-columns:1fr; }
          .lp-comm-stack { height:320px; }
          .lp-features-grid { grid-template-columns:1fr 1fr; }
          .lp-help-cats { grid-template-columns:1fr 1fr; }
          .lp-pro-grid { grid-template-columns:1fr 1fr; }
          .lp-footer-inner { grid-template-columns:1fr 1fr; }
        }
        @media(max-width:768px){
          .lp-nav-links { display:none; }
          .lp-stats-inner { grid-template-columns:1fr 1fr; }
          .lp-features-grid { grid-template-columns:1fr; }
          .lp-help-cats { grid-template-columns:1fr; }
          .lp-testi-grid { grid-template-columns:1fr; }
          .lp-cta-form { flex-direction:column; }
        }
        @media(max-width:480px){
          .lp-stats-inner { grid-template-columns:1fr; }
          .lp-pro-grid { grid-template-columns:1fr; }
          .lp-footer-inner { grid-template-columns:1fr; }
        }
      `}</style>

      <div className="lp-root">
        {/* â”€â”€ NAV â”€â”€ */}
        <nav id="lp-nav">
          <div className="lp-nav-inner">
            <Link to="/" className="lp-logo">
              <div className="lp-logo-mark">G</div>
              <div className="lp-logo-text">Global<span>Student</span>Hub</div>
            </Link>
            <div className="lp-nav-links">
              <Link to="/forum"       className="lp-nav-link">Discussions</Link>
              <Link to="/communities" className="lp-nav-link">Communities</Link>
              <Link to="/tickets"     className="lp-nav-link">Get Help</Link>
              <a href="#professionals" className="lp-nav-link">Professionals</a>
              <a href="#how"           className="lp-nav-link">How It Works</a>
            </div>
            <div className="lp-nav-actions">
              <Link to="/login"    className="lp-btn-login">Sign In</Link>
              <Link to="/register" className="lp-btn-join">Join Free</Link>
            </div>
          </div>
        </nav>

        {/* â”€â”€ HERO â”€â”€ */}
        <section className="lp-hero">
          <div className="lp-hero-photo" style={{backgroundImage:`url(${HERO_IMAGES[heroIndex]})`}} />
          <div className="lp-hero-overlay" />
          <div className="lp-hero-content">
            <div className="lp-eyebrow lp-animate lp-d1">🌍 Free for Students Worldwide</div>
            <h1 className="lp-hero-h1 lp-animate lp-d2">
  Every student deserves<br />
  <span className="lp-gold-word">someone in their corner</span><br />
  <em>no matter what.</em>
</h1>
            <div className="lp-hero-rule lp-animate lp-d3" />
            <p className="lp-hero-sub lp-animate lp-d3">
  Whether you are thriving and want to help others, or struggling
and need someone to lean on — you belong here.
Real people. Real support. Always free.
</p>
            <div className="lp-hero-cta-row lp-animate lp-d4">
              <Link to="/register" className="lp-btn-hero-primary">
                <span>Join our Community</span>
                <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="\
                currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"/></svg>
              </Link>
              <Link to="/forum" className="lp-btn-hero-secondary">
                <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/></svg>
                See How We HelpBrowse Discussions
              </Link>
            </div>
            <div className="lp-hero-trust lp-animate lp-d5">
              <div className="lp-avatars">
                {[['AK','#FDB515'],['LM','#ffffff'],['PN','#FDB515'],['SR','#ffffff']].map(([i,c]) => (
                  <div key={i} className="lp-avatar-bubble" style={{background:`linear-gradient(135deg,${c},${c}cc)`,color:'#0b0b0b'}}>{i}</div>
                ))}
              </div>
              <span style={{marginLeft:12}}>Joined by 250+ students this week alone</span>
            </div>
          </div>
          <div className="lp-hero-stats lp-animate lp-d6">
            <div className="lp-stats-inner">
              {[['12,400+','Verified Students'],['850+','Universities'],['48','Countries'],['< 2 hrs','Avg Response Time']].map(([v,l]) => (
                <div key={l} className="lp-stat">
                  <span className="lp-stat-val">{v}</span>
                  <span className="lp-stat-lbl">{l}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="lp-hero-arc">
            <svg viewBox="0 0 1440 80" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M0,80 C360,0 1080,0 1440,80 L1440,80 L0,80 Z" fill="#FDB515" opacity="0.08"/>
              <path d="M0,80 C480,10 960,10 1440,80 L1440,80 L0,80 Z" fill="#FDB515" opacity="0.06"/>
            </svg>
          </div>
        </section>

        {/* â”€â”€ TICKER â”€â”€ */}
        <div className="lp-ticker" aria-hidden="true">
          <div className="lp-ticker-track" id="lp-ticker-track">
            {['Academic Support Available 24/7','850+ University Communities','Verified Student IDs & Credentials','Free for All Students Worldwide','Mental Health Professionals On Platform','Visa & Immigration Experts Ready','Career Counselors & Resume Help','Anonymous Posting Supported'].map(t => (
              <span key={t} className="lp-ticker-item"><span className="lp-ticker-dot" />{t}</span>
            ))}
          </div>
        </div>

        {/* â”€â”€ FEATURES â”€â”€ */}
        <section className="lp-section lp-features-section" id="features">
          <div className="lp-inner">
            <div className="lp-features-header">
              <div className="lp-animate">
                <div className="lp-section-label">Platform Features</div>
                <h2 className="lp-section-h2">Everything a student <em>needs to succeed</em></h2>
                <p className="lp-section-sub">Thoughtfully built around the real challenges students face — from academic hurdles to life abroad.</p>
              </div>
              <div className="lp-feat-nav lp-animate lp-d2">
                {[['💬','Community Forums','Discussions & peer help'],['🎫','Help Tickets','Professional assistance'],['🎓','Verified Identity','Trust & credibility']].map(([icon,title,sub],i) => (
                  <button key={i} className={`lp-feat-nav-btn${i===0?' lp-feat-active':''}`} onClick={() => setFeatureTab(i)}>
                    <div className="lp-feat-nav-icon">{icon}</div>
                    <div className="lp-feat-nav-text"><strong>{title}</strong><span>{sub}</span></div>
                  </button>
                ))}
              </div>
            </div>
            <div className="lp-features-grid lp-animate lp-d3" id="lp-features-grid" />
          </div>
        </section>

        {/* â”€â”€ COMMUNITIES â”€â”€ */}
        <section className="lp-section lp-comm-section" id="communities">
          <div className="lp-inner">
            <div className="lp-comm-layout">
              <div className="lp-comm-visual lp-animate">
                <div className="lp-comm-stack">
                  {[
                    {cls:'lp-comm-c1',flag:'🇬🇧',name:'University of Oxford',sub:'Oxford, United Kingdom',m:'2,870',t:'654',tag:'Active Community'},
                    {cls:'lp-comm-c2',flag:'🇮🇳',name:'IIT Delhi',sub:'New Delhi, India',m:'2,100',t:'567',tag:'Top University'},
                    {cls:'lp-comm-c3',flag:'🇺🇸',name:'MIT',sub:'Cambridge, Massachusetts',m:'3,420',t:'892',tag:'#1 Most Active'},
                  ].map(c => (
                    <div key={c.cls} className={`lp-comm-card ${c.cls}`}>
                      <div className="lp-ch"><div className="lp-cf">{c.flag}</div><div><div className="lp-cn">{c.name}</div><div className="lp-cs">{c.sub}</div></div></div>
                      <div className="lp-cstats">
                        <div><div className={`lp-csval`}>{c.m}</div><div className="lp-cslbl">Members</div></div>
                        <div><div className={`lp-csval`}>{c.t}</div><div className="lp-cslbl">Threads</div></div>
                      </div>
                      <div className="lp-ct">{c.tag}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="lp-animate lp-d2">
                <div className="lp-section-label">University Communities</div>
                <h2 className="lp-section-h2">Find your people, <em>anywhere</em></h2>
                <p className="lp-section-sub">Every major university has a dedicated community space. Connect with fellow students, share campus insights, and build friendships that last beyond graduation.</p>
                <ul className="lp-comm-feats">
                  {[['🏛️','850+ University Spaces','Dedicated hubs for campuses across every continent, moderated by verified student volunteers.'],['📌','Course Discussions & Events','Share course notes, organise study groups, and stay updated on campus events in real time.'],['🔒','Verified Members Only','Student ID verification ensures genuine community — no bots, no impostors.']].map(([icon,title,desc]) => (
                    <li key={title} className="lp-comm-feat">
                      <div className="lp-comm-feat-icon">{icon}</div>
                      <div><div className="lp-comm-feat-title">{title}</div><div className="lp-comm-feat-desc">{desc}</div></div>
                    </li>
                  ))}
                </ul>
                <Link to="/communities" className="lp-btn-comm">
                  Explore Communities
                  <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"/></svg>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* â”€â”€ HELP â”€â”€ */}
        <section className="lp-help-section" id="help">
          <div className="lp-help-bg" />
          <div className="lp-inner" style={{position:'relative',zIndex:1}}>
            <div className="lp-section-label lp-animate">Help System</div>
            <h2 className="lp-section-h2 lp-animate lp-d1">Real support, from real <em>professionals</em></h2>
            <p className="lp-section-sub lp-animate lp-d2">Every person who asks for help here carries more than a problem — they carry a story. Our helpers are trained to hear that story first. No judgment. No bureaucracy. Just real people who genuinely want to see you come through.</p>
            <div className="lp-help-cats">
              {[
                {icon:'📚',title:'Academic Support',desc:'Falling behind? Overwhelmed? Afraid you are not smart enough? You are. Let us sit with you and work through it together.',badge:'Free',to:'/tickets/new?category=Academic Support'},
                {icon:'💼',title:'Career Guidance',desc:'You worked hard to get here. Let us make sure the world sees that. Real guidance from people who believe in your potential.',badge:'Expert Review',to:'/tickets/new?category=Career Advice'},
                {icon:'🧠',title:'Mental Wellness',desc:'Confidential conversations with trained counselors. Stress, anxiety, and burnout support available.',badge:'Confidential',to:'/tickets/new?category=Mental Wellness'},
                {icon:'🛂',title:'Visa & Immigration',desc:'International student visa guidance, work permit help, and immigration questions answered by legal experts.',badge:'Legal Experts',to:'/tickets/new?category=Visa & Immigration'},
                {icon:'💻',title:'Technical Help',desc:'Platform issues, coding questions, software troubleshooting, and IT assistance from tech volunteers.',badge:'Quick Response',to:'/tickets/new?category=Technical Issues'},
                {icon:'🏢',title:'Administrative',desc:'University enrollment, fee waiver applications, deadline navigation, and administrative process guidance.',badge:'Peer Help',to:'/tickets/new?category=Administrative'},
              ].map((c,i) => (
                <div key={c.title} className="lp-help-cat lp-animate" style={{animationDelay:`${i*0.07}s`}} onClick={() => navigate(c.to)}>
                  <div className="lp-help-cat-icon">{c.icon}</div>
                  <div className="lp-help-cat-title">{c.title}</div>
                  <div className="lp-help-cat-desc">{c.desc}</div>
                  <div className="lp-help-cat-badge">{c.badge}</div>
                </div>
              ))}
            </div>
            <div className="lp-help-cta-row lp-animate lp-d4">
              <div><strong>Whatever you are going through — tell us.</strong>
<p>No problem is too small. No situation too messy. Someone here will respond with care, not judgment.</p></div>
              <Link to="/tickets/new" className="lp-btn-help">Submit a Help Request</Link>
            </div>
          </div>
        </section>

        {/* â”€â”€ HOW IT WORKS â”€â”€ */}
        <section className="lp-section lp-how-section" id="how">
          <div className="lp-inner">
            <div className="lp-section-label lp-animate">Getting Started</div>
            <h2 className="lp-section-h2 lp-animate lp-d1">Up and running <em>in minutes</em></h2>
            <div className="lp-steps-layout">
              <div className="lp-steps-list lp-animate lp-d2" id="lp-steps-list">
                {[
                  ['Create your free account','Sign up with your email — no payment required. Use your university .edu address for instant Level 1 verification.'],
                  ['Verify your student status','Upload your student ID for Level 2 verification. Our team reviews within 24 hours and you earn your verified badge.'],
                  ['Find your university community','Browse 850+ campus communities worldwide. Join yours, meet fellow students, and follow discussions that matter to you.'],
                  ['Ask, help, and connect','Ask your question. Tell your story. Submit a help request. You will not be ignored, dismissed, or judged. You will be heard.'],
                ].map(([title,desc],i) => (
                  <div key={i} className={`lp-step${i===0?' lp-step-active':''}`} onClick={() => { clearInterval(stepIntervalRef.current); currentStepRef.current = i; setStep(i) }}>
                    <div className="lp-step-num">{i+1}</div>
                    <div className="lp-step-conn" />
                    <div><div className="lp-step-title">{title}</div><div className="lp-step-desc">{desc}</div></div>
                  </div>
                ))}
              </div>
              <div id="lp-steps-visual" className="lp-animate lp-d3">
                <div className="lp-step-preview">
                  <div className="lp-step-icon">✉️</div>
                  <div className="lp-step-title-p">Sign Up in Seconds</div>
                  <div className="lp-step-desc-p">Just an email address. No credit card, no barriers. Students everywhere are welcome.</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* â”€â”€ TESTIMONIALS â”€â”€ */}
        <section className="lp-section lp-testi-section" id="testimonials">
          <div className="lp-inner">
            <div className="lp-section-label lp-animate">Student Stories</div>
            <h2 className="lp-section-h2 lp-animate lp-d1">Students who were struggling, <em>and were not left alone</em></h2>
            <p className="lp-section-sub lp-animate lp-d2">Every testimonial we receive is a reminder of why we built this platform. Real students, real struggles, real support. This is what success looks like to us.</p>
            <div className="lp-testi-grid">
              {[
                {color:'#1e40af',init:'AK',text:'The visa help I received was incredible. I was completely lost with my Tier 4 extension — within a day I had expert guidance. This platform genuinely changed my situation.',name:'Amara Kofi',role:'University of Manchester, Ghana 🇬🇭',featured:false},
                {color:'#065f46',init:'LW',text:'Connecting with other NUS students before I even arrived helped me settle in so much faster. I had friends, housing tips, and course advice — all before orientation week.',name:'Linh Nguyen',role:'NUS Singapore, Vietnam 🇻🇳',featured:true},
                {color:'#7c2d12',init:'MS',text:'I submitted my CV for review and got detailed feedback within 3 hours. Landed my first internship at a London firm two weeks later. I tell every student I know about this place.',name:'Marco Silva',role:'UCL London, Brazil 🇧🇷',featured:false},
              ].map((t,i) => (
                <div key={i} className={`lp-testi-card lp-animate${t.featured?' lp-testi-featured':''}`} style={{animationDelay:`${i*0.1}s`}}>
                  <div className="lp-testi-stars">★★★★★</div>
                  <div className="lp-testi-quote">"</div>
                  <p className="lp-testi-text">{t.text}</p>
                  <div className="lp-testi-foot">
                    <div className="lp-testi-av" style={{background:`linear-gradient(135deg,${t.color},${t.color}99)`,color:'#fff'}}>{t.init}</div>
                    <div><div className="lp-testi-name">{t.name}</div><div className="lp-testi-role">{t.role}</div></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* â”€â”€ PROFESSIONALS â”€â”€ */}
        <section className="lp-section lp-pro-section" id="professionals">
          <div className="lp-inner">
            <div className="lp-section-label lp-animate">Expert Network</div>
            <h2 className="lp-section-h2 lp-animate lp-d1">Meet the <em>professionals</em> behind the platform</h2>
            <p className="lp-section-sub lp-animate lp-d2">Each person on this platform chose to be here. Not for a salary — but because they believe no student should face their hardest moments alone. They have placed themselves in your shoes. They are ready.</p>
            <div className="lp-pro-grid">
              {[
                {color:'#1e40af',init:'SK',name:'Dr. Sarah Kim',spec:'Academic Advisor · PhD Education',helped:312,rating:'4.9'},
                {color:'#065f46',init:'JL',name:'James Liu',spec:'Career Counselor · MBA Stanford',helped:248,rating:'4.8'},
                {color:'#581c87',init:'PN',name:'Priya Nair',spec:'Immigration Lawyer · LLM LSE',helped:189,rating:'5.0'},
                {color:'#7c2d12',init:'TF',name:'Dr. Tom Fischer',spec:'Mental Health · Psychologist',helped:427,rating:'4.9'},
              ].map((p,i) => (
                <div key={i} className="lp-pro-card lp-animate" style={{animationDelay:`${i*0.1}s`}}>
                  <div className="lp-pro-av" style={{background:`linear-gradient(135deg,${p.color},${p.color}aa)`,color:'#fff'}}>{p.init}</div>
                  <div className="lp-pro-verified">✓ Verified</div>
                  <div className="lp-pro-name">{p.name}</div>
                  <div className="lp-pro-spec">{p.spec}</div>
                  <div className="lp-pro-stats">
                    <div><div className="lp-pro-sv">{p.helped}</div><div className="lp-pro-sl">Helped</div></div>
                    <div><div className="lp-pro-sv">{p.rating}</div><div className="lp-pro-sl">Rating</div></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* â”€â”€ FINAL CTA â”€â”€ */}
        <section className="lp-cta-section" id="join">
          <div className="lp-cta-ey lp-animate">Start for free today</div>
          <h2 className="lp-cta-h2 lp-animate lp-d1">You deserve someone <em>in your corner</em></h2>
          <p className="lp-cta-sub lp-animate lp-d2">Join 12,400+ students from 48 countries. No fees. No barriers. Just real support.</p>
          <div className="lp-cta-form lp-animate lp-d3">
            <input id="lp-cta-email" type="email" className="lp-cta-input" placeholder="Enter your university email" onKeyDown={e => e.key === 'Enter' && handleCTA(e)} />
            <button className="lp-btn-cta" onClick={handleCTA}>Get Started</button>
          </div>
          <p className="lp-cta-fine lp-animate lp-d4">Free forever for students · .edu email gets instant verification · No spam, ever</p>
        </section>

        {/* â”€â”€ FOOTER â”€â”€ */}
        <footer className="lp-footer">
          <div className="lp-footer-inner">
            <div>
              <div className="lp-footer-logo">
                <div className="lp-footer-mark">G</div>
                <div className="lp-footer-name">Global<span>Student</span>Hub</div>
              </div>
              <p className="lp-footer-tagline">The free global platform connecting students worldwide with verified moderators, professionals, and peers.</p>
              <div className="lp-footer-fiat">Inspired by the spirit of UC Berkeley's Fiat Lux — "Let there be light"</div>
            </div>
            {[
              ['Platform',[['Discussions','/forum'],['Communities','/communities'],['Get Help','/tickets'],['Messages','/messages'],['Search','/search']]],
              ['Support',[['Academic Help','#'],['Career Guidance','#'],['Mental Wellness','#'],['Visa & Immigration','#'],['Technical Help','#']]],
              ['Company',[['About Us','#'],['Become a Helper','#'],['University Partners','#'],['Privacy Policy','#'],['Terms of Service','#']]],
            ].map(([title,links]) => (
              <div key={title}>
                <div className="lp-footer-col-title">{title}</div>
                <div className="lp-footer-links">
                  {links.map(([label,href]) => (
                    <Link key={label} to={href} className="lp-footer-link">{label}</Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="lp-footer-bottom">
            <span>© 2025 GlobalStudentHub. Free for students worldwide.</span>
            <div style={{display:'flex',gap:20}}>
              {[['Privacy','#'],['Terms','#'],['Accessibility','#'],['Contact','#']].map(([l,h]) => <Link key={l} to={h}>{l}</Link>)}
            </div>
          </div>
        </footer>
      </div>
    </>
  )
}














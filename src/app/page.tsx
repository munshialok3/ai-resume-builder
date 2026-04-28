'use client'
import { signIn, useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

const BEFORE = `John Smith | john@email.com

EXPERIENCE
Marketing Manager, TechCorp (2021-2024)
- Did marketing stuff
- Helped with campaigns
- Worked with teams
- Managed social media`

const AFTER = `John Smith | john@email.com

EXPERIENCE
Senior Marketing Manager, TechCorp (2021–2024)
- Spearheaded 3 campaigns reaching 2.4M users, driving +67% MoM growth
- Engineered A/B framework across 12 variants, improving CTR by 34%
- Orchestrated cross-functional team of 8, compressing delivery by 40%
- Scaled organic social 12K → 89K through data-driven content strategy`

const FEATURES = [
  { icon: '✦', label: 'STAR format', desc: 'Every bullet rewritten with impact' },
  { icon: '◎', label: 'ATS optimized', desc: 'Keywords matched to job description' },
  { icon: '◈', label: 'JD targeted', desc: 'Role-specific output every time' },
  { icon: '⬡', label: '3 free / week', desc: 'No credit card needed' },
]

const LinkedInIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
)
const GitHubIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/></svg>
)
const PortfolioIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
)

const SOCIALS = [
  { href: 'https://alok-munshi-portfolio.vercel.app', label: 'Portfolio', Icon: PortfolioIcon, color: '#10b981', bg: 'rgba(16,185,129,0.08)', border: 'rgba(16,185,129,0.25)' },
  { href: 'https://linkedin.com/in/munshialok', label: 'LinkedIn', Icon: LinkedInIcon, color: '#4f8ef7', bg: 'rgba(79,142,247,0.08)', border: 'rgba(79,142,247,0.25)' },
  { href: 'https://github.com/munshialok3', label: 'GitHub', Icon: GitHubIcon, color: '#a78bfa', bg: 'rgba(167,139,250,0.08)', border: 'rgba(167,139,250,0.25)' },
]

function TypewriterText() {
  const words = ['ATS-optimized', 'STAR-formatted', 'recruiter-ready', 'built to impress']
  const [index, setIndex] = useState(0)
  const [displayed, setDisplayed] = useState('')
  const [deleting, setDeleting] = useState(false)
  useEffect(() => {
    const word = words[index]
    let t: NodeJS.Timeout
    if (!deleting && displayed.length < word.length) t = setTimeout(() => setDisplayed(word.slice(0, displayed.length + 1)), 65)
    else if (!deleting) t = setTimeout(() => setDeleting(true), 2200)
    else if (deleting && displayed.length > 0) t = setTimeout(() => setDisplayed(displayed.slice(0, -1)), 28)
    else { setDeleting(false); setIndex((index + 1) % words.length) }
    return () => clearTimeout(t)
  }, [displayed, deleting, index])
  return <>{displayed}<span style={{ opacity: 0.5, animation: 'blink 1s step-end infinite' }}>|</span></>
}

export default function LandingPage() {
  const { status } = useSession()
  const router = useRouter()
  const [visible, setVisible] = useState(false)
  useEffect(() => { if (status === 'authenticated') router.push('/dashboard'); setTimeout(() => setVisible(true), 80) }, [status, router])
  const anim = (delay = 0): React.CSSProperties => ({ opacity: visible ? 1 : 0, transform: visible ? 'translateY(0)' : 'translateY(18px)', transition: `opacity 0.6s ease ${delay}s, transform 0.6s ease ${delay}s` })

  return (
    <div style={{ minHeight: '100vh', background: '#060810', position: 'relative', overflow: 'hidden', fontFamily: "'DM Sans', system-ui, sans-serif" }}>
      <div style={{ position: 'fixed', top: '-20%', left: '-10%', width: '55vw', height: '55vw', borderRadius: '50%', background: 'radial-gradient(circle, rgba(79,142,247,0.07) 0%, transparent 65%)', pointerEvents: 'none', zIndex: 0 }} />
      <div style={{ position: 'fixed', bottom: '-15%', right: '-5%', width: '45vw', height: '45vw', borderRadius: '50%', background: 'radial-gradient(circle, rgba(139,92,246,0.055) 0%, transparent 65%)', pointerEvents: 'none', zIndex: 0 }} />

      <nav style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50, padding: '0 clamp(20px,4vw,48px)', height: 58, display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(6,8,16,0.85)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.055)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 30, height: 30, borderRadius: 8, background: 'linear-gradient(135deg, #4f8ef7, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, color: '#fff', boxShadow: '0 0 16px rgba(79,142,247,0.3)' }}>✦</div>
          <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 14, color: '#fff', letterSpacing: '-0.01em' }}>AI Resume Builder</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 12, color: 'rgba(232,237,245,0.25)', marginRight: 8, fontStyle: 'italic' }}>by Alok Munshi</span>
          {SOCIALS.map(({ href, label, Icon, color, bg, border }) => (
            <a key={href} href={href} target="_blank" rel="noopener noreferrer"
              style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 13px', borderRadius: 100, background: bg, border: `1px solid ${border}`, color, textDecoration: 'none', fontSize: 12, fontWeight: 600, transition: 'all .2s', whiteSpace: 'nowrap' }}
              onMouseEnter={e => { const el = e.currentTarget as HTMLAnchorElement; el.style.transform = 'translateY(-1px)'; el.style.boxShadow = `0 4px 16px ${border}` }}
              onMouseLeave={e => { const el = e.currentTarget as HTMLAnchorElement; el.style.transform = ''; el.style.boxShadow = 'none' }}
            ><Icon /><span className="nav-label">{label}</span></a>
          ))}
        </div>
      </nav>

      <main style={{ position: 'relative', zIndex: 10, minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 'clamp(100px,12vh,130px) clamp(20px,5vw,40px) 60px', textAlign: 'center' }}>

        <div style={{ ...anim(0), display: 'inline-flex', alignItems: 'center', gap: 8, padding: '5px 14px', borderRadius: 100, background: 'rgba(79,142,247,0.07)', border: '1px solid rgba(79,142,247,0.2)', fontSize: 12, fontWeight: 500, color: 'rgba(122,173,255,0.85)', marginBottom: 32 }}>
          <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#4f8ef7', animation: 'pulse 2s infinite', flexShrink: 0 }} />
          Powered by Claude AI · Free to start
        </div>

        <div style={{ ...anim(0.1), marginBottom: 8, maxWidth: 640 }}>
          <h1 style={{ fontFamily: "'DM Sans', system-ui, sans-serif", fontWeight: 500, fontSize: 'clamp(28px,3.8vw,52px)', letterSpacing: '-0.02em', lineHeight: 1.25, color: 'rgba(232,237,245,0.55)', margin: 0 }}>
            Your resume,
          </h1>
        </div>

        <div style={{ ...anim(0.15), marginBottom: 28 }}>
          <div style={{ height: 'clamp(44px,5.5vw,72px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <h2 style={{ fontFamily: "'DM Sans', system-ui, sans-serif", fontWeight: 700, fontSize: 'clamp(28px,4.2vw,58px)', letterSpacing: '-0.025em', lineHeight: 1, margin: 0, background: 'linear-gradient(135deg, #7aadff 0%, #a78bfa 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              <TypewriterText />
            </h2>
          </div>
        </div>

        <p style={{ ...anim(0.22), fontSize: 'clamp(14px,1.45vw,16px)', color: 'rgba(232,237,245,0.42)', fontWeight: 300, maxWidth: 420, lineHeight: 1.8, marginBottom: 36 }}>
          Paste your resume, optionally add a job description, and get a polished ATS-ready document in under 30 seconds.
        </p>

        <div style={{ ...anim(0.3), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, marginBottom: 60 }}>
          <button onClick={() => signIn('google', { callbackUrl: '/dashboard' })}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '13px 32px', borderRadius: 100, fontSize: 15, fontWeight: 600, fontFamily: 'inherit', color: '#fff', border: 'none', background: 'linear-gradient(135deg, #4f8ef7, #8b5cf6)', boxShadow: '0 0 36px rgba(79,142,247,0.25)', cursor: 'pointer', transition: 'transform .2s, box-shadow .2s' }}
            onMouseEnter={e => { const el = e.currentTarget as HTMLButtonElement; el.style.transform = 'translateY(-2px) scale(1.02)'; el.style.boxShadow = '0 0 56px rgba(79,142,247,0.42)' }}
            onMouseLeave={e => { const el = e.currentTarget as HTMLButtonElement; el.style.transform = ''; el.style.boxShadow = '0 0 36px rgba(79,142,247,0.25)' }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Sign in with Google — it&apos;s free
          </button>
          <p style={{ fontSize: 11, color: 'rgba(232,237,245,0.18)' }}>No credit card · No spam · Resets every Monday</p>
        </div>

        <div style={{ ...anim(0.38), display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10, width: '100%', maxWidth: 680, marginBottom: 72 }}>
          {FEATURES.map((f, i) => (
            <div key={i} style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.065)', borderRadius: 14, padding: '18px 14px', textAlign: 'center', transition: 'all .22s' }}
              onMouseEnter={e => { const el = e.currentTarget as HTMLDivElement; el.style.borderColor = 'rgba(79,142,247,0.28)'; el.style.background = 'rgba(79,142,247,0.055)'; el.style.transform = 'translateY(-2px)' }}
              onMouseLeave={e => { const el = e.currentTarget as HTMLDivElement; el.style.borderColor = 'rgba(255,255,255,0.065)'; el.style.background = 'rgba(255,255,255,0.025)'; el.style.transform = '' }}
            >
              <div style={{ fontSize: 15, color: '#4f8ef7', marginBottom: 8 }}>{f.icon}</div>
              <p style={{ fontSize: 12, fontWeight: 600, color: 'rgba(232,237,245,0.8)', marginBottom: 4 }}>{f.label}</p>
              <p style={{ fontSize: 11, color: 'rgba(232,237,245,0.3)', lineHeight: 1.55 }}>{f.desc}</p>
            </div>
          ))}
        </div>

        <div style={{ ...anim(0.46), width: '100%', maxWidth: 840 }}>
          <p style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.22em', color: 'rgba(232,237,245,0.2)', textTransform: 'uppercase', marginBottom: 16 }}>See the difference</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 18, padding: '20px 22px', textAlign: 'left' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 14 }}>
                <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#ef4444', flexShrink: 0 }} />
                <span style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.12em', color: 'rgba(232,237,245,0.25)', textTransform: 'uppercase' }}>Before</span>
              </div>
              <pre style={{ fontSize: 11, lineHeight: 1.8, color: 'rgba(232,237,245,0.28)', whiteSpace: 'pre-wrap', fontFamily: 'inherit' }}>{BEFORE}</pre>
            </div>
            <div style={{ background: 'rgba(79,142,247,0.035)', border: '1px solid rgba(79,142,247,0.18)', borderRadius: 18, padding: '20px 22px', textAlign: 'left', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(90deg, transparent, rgba(79,142,247,0.6), transparent)' }} />
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#10b981', flexShrink: 0 }} />
                  <span style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.12em', color: 'rgba(232,237,245,0.35)', textTransform: 'uppercase' }}>After — AI optimized</span>
                </div>
                <span style={{ padding: '2px 9px', borderRadius: 100, background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.25)', fontSize: 11, fontWeight: 700, color: '#10b981' }}>ATS 91</span>
              </div>
              <pre style={{ fontSize: 11, lineHeight: 1.8, color: 'rgba(232,237,245,0.7)', whiteSpace: 'pre-wrap', fontFamily: 'inherit' }}>{AFTER}</pre>
            </div>
          </div>
        </div>

        <div style={{ ...anim(0.54), marginTop: 80, width: '100%', maxWidth: 840 }}>
          <p style={{ fontSize: 12, color: 'rgba(232,237,245,0.22)', marginBottom: 18 }}>
            Built by <strong style={{ color: 'rgba(232,237,245,0.5)', fontWeight: 600 }}>Alok Munshi</strong> · Senior Growth Analyst at Eternal (Zomato) · IIT Kharagpur &apos;22
          </p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            {SOCIALS.map(({ href, label, Icon, color, bg, border }) => (
              <a key={href} href={href} target="_blank" rel="noopener noreferrer"
                style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', borderRadius: 100, background: bg, border: `1px solid ${border}`, color, textDecoration: 'none', fontSize: 13, fontWeight: 600, transition: 'all .2s' }}
                onMouseEnter={e => { const el = e.currentTarget as HTMLAnchorElement; el.style.transform = 'translateY(-2px)'; el.style.boxShadow = `0 6px 20px ${border}` }}
                onMouseLeave={e => { const el = e.currentTarget as HTMLAnchorElement; el.style.transform = ''; el.style.boxShadow = 'none' }}
              >
                <Icon />{label === 'Portfolio' ? 'My Portfolio ↗' : label === 'LinkedIn' ? 'Connect on LinkedIn' : 'GitHub'}
              </a>
            ))}
          </div>
          <p style={{ fontSize: 11, color: 'rgba(232,237,245,0.12)', marginTop: 28 }}>AI Resume Builder · Free · 3 optimizations per week</p>
        </div>
      </main>

      <style>{`
        @keyframes pulse { 0%,100%{box-shadow:0 0 0 0 rgba(79,142,247,0.4)} 50%{box-shadow:0 0 0 5px rgba(79,142,247,0)} }
        @keyframes blink { 0%,100%{opacity:0.5} 50%{opacity:0} }
        @media(max-width:680px){
          .nav-label{display:none}
          div[style*="repeat(4,1fr)"]{grid-template-columns:repeat(2,1fr)!important}
          div[style*="1fr 1fr"]{grid-template-columns:1fr!important}
        }
      `}</style>
    </div>
  )
}

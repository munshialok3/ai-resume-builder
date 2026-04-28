'use client'
import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import type { Resume, UsageData } from '@/lib/types'

function ResumeCard({ resume, onDelete }: { resume: Resume; onDelete: (id: string) => void }) {
  const [deleting, setDeleting] = useState(false)
  const router = useRouter()
  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!confirm('Delete this resume?')) return
    setDeleting(true)
    await fetch('/api/resumes', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: resume.id }) })
    onDelete(resume.id)
  }
  const scoreColor = !resume.ats_score ? 'rgba(232,237,245,0.2)' : resume.ats_score >= 80 ? '#10b981' : resume.ats_score >= 60 ? '#f59e0b' : '#ef4444'
  const scoreLabel = !resume.ats_score ? '—' : resume.ats_score >= 80 ? 'Strong' : resume.ats_score >= 60 ? 'Good' : 'Weak'
  const date = new Date(resume.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
  return (
    <div onClick={() => router.push(`/builder?id=${resume.id}`)}
      style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 16, padding: '20px 22px', cursor: 'pointer', transition: 'all .2s', display: 'flex', flexDirection: 'column', gap: 14 }}
      onMouseEnter={e => { const el = e.currentTarget as HTMLDivElement; el.style.background = 'rgba(255,255,255,0.055)'; el.style.borderColor = 'rgba(255,255,255,0.14)'; el.style.transform = 'translateY(-2px)'; el.style.boxShadow = '0 8px 32px rgba(0,0,0,0.3)' }}
      onMouseLeave={e => { const el = e.currentTarget as HTMLDivElement; el.style.background = 'rgba(255,255,255,0.03)'; el.style.borderColor = 'rgba(255,255,255,0.08)'; el.style.transform = ''; el.style.boxShadow = 'none' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontSize: 14, fontWeight: 600, color: '#e8edf5', marginBottom: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', letterSpacing: '-0.01em' }}>{resume.title}</p>
          <p style={{ fontSize: 12, color: 'rgba(232,237,245,0.3)' }}>{date}</p>
        </div>
        {resume.ats_score ? (
          <div style={{ textAlign: 'right', flexShrink: 0 }}>
            <p style={{ fontSize: 18, fontWeight: 700, color: scoreColor, lineHeight: 1, letterSpacing: '-0.02em' }}>{resume.ats_score}</p>
            <p style={{ fontSize: 10, color: scoreColor, opacity: 0.7, marginTop: 2, letterSpacing: '0.06em', textTransform: 'uppercase' }}>{scoreLabel}</p>
          </div>
        ) : null}
      </div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {resume.settings?.tone && <span style={{ padding: '3px 9px', borderRadius: 100, background: 'rgba(79,142,247,0.08)', border: '1px solid rgba(79,142,247,0.18)', fontSize: 11, color: 'rgba(122,173,255,0.7)' }}>{resume.settings.tone}</span>}
        {resume.settings?.industry && resume.settings.industry !== 'general' && <span style={{ padding: '3px 9px', borderRadius: 100, background: 'rgba(79,142,247,0.08)', border: '1px solid rgba(79,142,247,0.18)', fontSize: 11, color: 'rgba(122,173,255,0.7)' }}>{resume.settings.industry}</span>}
        {resume.job_description && <span style={{ padding: '3px 9px', borderRadius: 100, background: 'rgba(16,185,129,0.07)', border: '1px solid rgba(16,185,129,0.18)', fontSize: 11, color: 'rgba(16,185,129,0.8)' }}>JD targeted</span>}
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={e => { e.stopPropagation(); router.push(`/builder?id=${resume.id}`) }}
          style={{ flex: 1, padding: '8px 0', borderRadius: 100, fontSize: 12, fontWeight: 500, fontFamily: 'inherit', border: '1px solid rgba(255,255,255,0.09)', background: 'transparent', color: 'rgba(232,237,245,0.45)', cursor: 'pointer', transition: 'all .15s' }}
          onMouseEnter={e => { const el = e.currentTarget as HTMLButtonElement; el.style.borderColor = 'rgba(255,255,255,0.2)'; el.style.color = '#fff' }}
          onMouseLeave={e => { const el = e.currentTarget as HTMLButtonElement; el.style.borderColor = 'rgba(255,255,255,0.09)'; el.style.color = 'rgba(232,237,245,0.45)' }}
        >Open →</button>
        <button onClick={handleDelete} disabled={deleting}
          style={{ width: 34, height: 34, borderRadius: '50%', border: '1px solid rgba(239,68,68,0.16)', background: 'transparent', color: 'rgba(239,68,68,0.4)', cursor: 'pointer', fontSize: 13, transition: 'all .15s', flexShrink: 0 }}
          onMouseEnter={e => { const el = e.currentTarget as HTMLButtonElement; el.style.background = 'rgba(239,68,68,0.1)'; el.style.color = '#ef4444' }}
          onMouseLeave={e => { const el = e.currentTarget as HTMLButtonElement; el.style.background = 'transparent'; el.style.color = 'rgba(239,68,68,0.4)' }}
        >{deleting ? '…' : '✕'}</button>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [resumes, setResumes] = useState<Resume[]>([])
  const [usage, setUsage] = useState<UsageData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => { if (status === 'unauthenticated') router.push('/') }, [status, router])
  useEffect(() => {
    if (status !== 'authenticated') return
    Promise.all([fetch('/api/resumes').then(r => r.json()), fetch('/api/usage').then(r => r.json())])
      .then(([rd, ud]) => { setResumes(rd.resumes ?? []); setUsage(ud); setLoading(false) })
  }, [status])

  if (status === 'loading' || loading) return (
    <div style={{ minHeight: '100vh', background: '#060810', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 24, height: 24, borderRadius: '50%', border: '2px solid rgba(255,255,255,0.08)', borderTopColor: '#4f8ef7', animation: 'spin .7s linear infinite' }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  )

  const firstName = session?.user?.name?.split(' ')[0] ?? 'there'
  const usageColor = !usage ? '#10b981' : usage.remaining === 0 ? '#ef4444' : usage.remaining === 1 ? '#f59e0b' : '#10b981'
  const daysLeft = (8 - new Date().getDay()) % 7 || 7
  const pct = usage ? (usage.count / usage.limit) * 100 : 0

  return (
    <div style={{ minHeight: '100vh', background: '#060810', fontFamily: "'DM Sans', system-ui, sans-serif" }}>
      <div style={{ position: 'fixed', top: '-30%', left: '-15%', width: '60vw', height: '60vw', borderRadius: '50%', background: 'radial-gradient(circle, rgba(79,142,247,0.05) 0%, transparent 65%)', pointerEvents: 'none', zIndex: 0 }} />

      <header style={{ position: 'sticky', top: 0, zIndex: 50, height: 58, padding: '0 clamp(20px,4vw,48px)', background: 'rgba(6,8,16,0.9)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.055)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 28, height: 28, borderRadius: 8, background: 'linear-gradient(135deg, #4f8ef7, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, color: '#fff' }}>✦</div>
          <span style={{ fontSize: 14, fontWeight: 600, color: 'rgba(232,237,245,0.7)', letterSpacing: '-0.01em' }}>AI Resume Builder</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {usage && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '5px 12px', borderRadius: 100, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', fontSize: 12, color: 'rgba(232,237,245,0.45)' }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: usageColor, flexShrink: 0 }} />
              {usage.remaining}/{usage.limit} this week
            </div>
          )}
          {session?.user?.image && <img src={session.user.image} alt="" style={{ width: 30, height: 30, borderRadius: '50%', border: '1.5px solid rgba(255,255,255,0.12)' }} />}
          <button onClick={() => signOut({ callbackUrl: '/' })}
            style={{ padding: '6px 14px', borderRadius: 100, border: '1px solid rgba(255,255,255,0.09)', background: 'transparent', color: 'rgba(232,237,245,0.38)', fontSize: 12, fontFamily: 'inherit', cursor: 'pointer', transition: 'all .2s' }}
            onMouseEnter={e => { const el = e.currentTarget as HTMLButtonElement; el.style.color = '#e8edf5'; el.style.borderColor = 'rgba(255,255,255,0.18)' }}
            onMouseLeave={e => { const el = e.currentTarget as HTMLButtonElement; el.style.color = 'rgba(232,237,245,0.38)'; el.style.borderColor = 'rgba(255,255,255,0.09)' }}
          >Sign out</button>
        </div>
      </header>

      <main style={{ position: 'relative', zIndex: 10, maxWidth: 900, margin: '0 auto', padding: '52px clamp(20px,4vw,48px) 100px' }}>

        {/* Welcome */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 20, marginBottom: 40, flexWrap: 'wrap' }}>
          <div>
            <p style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.1em', color: 'rgba(232,237,245,0.25)', textTransform: 'uppercase', marginBottom: 8 }}>Welcome back</p>
            <h1 style={{ fontSize: 'clamp(24px,3.5vw,34px)', fontWeight: 600, color: '#e8edf5', letterSpacing: '-0.025em', lineHeight: 1.2, margin: 0 }}>
              {firstName} 👋
            </h1>
            <p style={{ fontSize: 14, color: 'rgba(232,237,245,0.32)', fontWeight: 300, marginTop: 8 }}>
              {resumes.length === 0 ? 'Create your first AI-optimized resume below.' : `${resumes.length} resume${resumes.length !== 1 ? 's' : ''} in your library.`}
            </p>
          </div>
          <button onClick={() => router.push('/builder')} disabled={usage?.remaining === 0}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 9, padding: '12px 22px', borderRadius: 12, border: 'none', background: usage?.remaining === 0 ? 'rgba(255,255,255,0.04)' : 'linear-gradient(135deg, #4f8ef7, #8b5cf6)', color: usage?.remaining === 0 ? 'rgba(232,237,245,0.2)' : '#fff', fontSize: 14, fontWeight: 600, fontFamily: 'inherit', cursor: usage?.remaining === 0 ? 'not-allowed' : 'pointer', boxShadow: usage?.remaining === 0 ? 'none' : '0 0 28px rgba(79,142,247,0.22)', transition: 'all .2s', flexShrink: 0 }}
            onMouseEnter={e => { if (usage?.remaining !== 0) { const el = e.currentTarget as HTMLButtonElement; el.style.transform = 'translateY(-1px)'; el.style.boxShadow = '0 0 44px rgba(79,142,247,0.38)' } }}
            onMouseLeave={e => { const el = e.currentTarget as HTMLButtonElement; el.style.transform = ''; el.style.boxShadow = usage?.remaining === 0 ? 'none' : '0 0 28px rgba(79,142,247,0.22)' }}
          >
            <svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="7" y1="1" x2="7" y2="13"/><line x1="1" y1="7" x2="13" y2="7"/></svg>
            New resume
          </button>
        </div>

        {/* Usage card */}
        {usage && (
          <div style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 16, padding: '20px 24px', marginBottom: 36 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 16 }}>
              <div><p style={{ fontSize: 12, color: 'rgba(232,237,245,0.32)', marginBottom: 3 }}>Used this week</p><p style={{ fontSize: 22, fontWeight: 700, color: usageColor, lineHeight: 1, letterSpacing: '-0.02em' }}>{usage.count}<span style={{ fontSize: 13, fontWeight: 400, color: 'rgba(232,237,245,0.28)' }}>/{usage.limit}</span></p></div>
              <div style={{ textAlign: 'right' }}><p style={{ fontSize: 12, color: 'rgba(232,237,245,0.32)', marginBottom: 3 }}>Remaining</p><p style={{ fontSize: 22, fontWeight: 700, color: '#e8edf5', lineHeight: 1, letterSpacing: '-0.02em' }}>{usage.remaining}</p></div>
              <div style={{ textAlign: 'right' }}><p style={{ fontSize: 12, color: 'rgba(232,237,245,0.32)', marginBottom: 3 }}>Resets in</p><p style={{ fontSize: 22, fontWeight: 700, color: '#e8edf5', lineHeight: 1, letterSpacing: '-0.02em' }}>{daysLeft}d</p></div>
            </div>
            <div style={{ height: 4, borderRadius: 100, background: 'rgba(255,255,255,0.05)', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${pct}%`, background: usageColor, borderRadius: 100, transition: 'width 1s cubic-bezier(0.16,1,0.3,1)' }} />
            </div>
            {usage.remaining === 0 && <p style={{ fontSize: 12, color: '#f59e0b', marginTop: 10 }}>All {usage.limit} resumes used this week. Resets in {daysLeft} day{daysLeft !== 1 ? 's' : ''}.</p>}
          </div>
        )}

        {/* Resumes or empty state */}
        {resumes.length > 0 ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <p style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.14em', color: 'rgba(232,237,245,0.22)', textTransform: 'uppercase' }}>Your resumes</p>
              <p style={{ fontSize: 12, color: 'rgba(232,237,245,0.2)' }}>Click any to open</p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 }}>
              {resumes.map(r => <ResumeCard key={r.id} resume={r} onDelete={id => setResumes(prev => prev.filter(r => r.id !== id))} />)}
            </div>
          </>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div style={{ gridColumn: '1 / -1', background: 'rgba(79,142,247,0.04)', border: '1px dashed rgba(79,142,247,0.18)', borderRadius: 20, padding: '40px 36px', display: 'flex', alignItems: 'center', gap: 32, flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: 200 }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(79,142,247,0.1)', border: '1px solid rgba(79,142,247,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, marginBottom: 16 }}>📄</div>
                <h2 style={{ fontSize: 18, fontWeight: 600, color: '#e8edf5', letterSpacing: '-0.02em', marginBottom: 8 }}>No resumes yet</h2>
                <p style={{ fontSize: 14, color: 'rgba(232,237,245,0.35)', fontWeight: 300, lineHeight: 1.65, maxWidth: 360 }}>Upload your resume or paste the text — AI rewrites every bullet in STAR format, optimizes for ATS, and tailors it to the job description.</p>
              </div>
              <button onClick={() => router.push('/builder')} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '12px 24px', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg, #4f8ef7, #8b5cf6)', color: '#fff', fontSize: 14, fontWeight: 600, fontFamily: 'inherit', cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0 }}>
                Build first resume →
              </button>
            </div>
            {[
              { icon: '↑', label: 'Upload PDF or DOCX', desc: 'Drag & drop your existing resume to get started' },
              { icon: '✦', label: 'AI rewrites every bullet', desc: 'STAR format, action verbs, quantified achievements' },
              { icon: '◎', label: 'ATS score included', desc: 'See how well your resume matches the job description' },
              { icon: '↓', label: 'Export multiple formats', desc: 'Plain text or LaTeX — paste into any template' },
            ].map((f, i) => (
              <div key={i} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 14, padding: '18px 20px', display: 'flex', gap: 14 }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, color: 'rgba(79,142,247,0.65)', flexShrink: 0 }}>{f.icon}</div>
                <div><p style={{ fontSize: 13, fontWeight: 600, color: 'rgba(232,237,245,0.7)', marginBottom: 4 }}>{f.label}</p><p style={{ fontSize: 12, color: 'rgba(232,237,245,0.28)', lineHeight: 1.55 }}>{f.desc}</p></div>
              </div>
            ))}
          </div>
        )}

        <div style={{ marginTop: 80, paddingTop: 28, borderTop: '1px solid rgba(255,255,255,0.04)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <p style={{ fontSize: 12, color: 'rgba(232,237,245,0.18)' }}>Built by <a href="https://alok-munshi-portfolio.vercel.app" target="_blank" rel="noopener noreferrer" style={{ color: 'rgba(79,142,247,0.5)', textDecoration: 'none' }}>Alok Munshi</a></p>
          <div style={{ display: 'flex', gap: 16 }}>
            {[{ href: 'https://alok-munshi-portfolio.vercel.app', label: 'Portfolio ↗' }, { href: 'https://linkedin.com/in/munshialok', label: 'LinkedIn ↗' }, { href: 'https://github.com/munshialok3', label: 'GitHub ↗' }].map(l => (
              <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" style={{ fontSize: 12, color: 'rgba(232,237,245,0.2)', textDecoration: 'none', transition: 'color .2s' }} onMouseEnter={e => (e.currentTarget.style.color = 'rgba(79,142,247,0.6)')} onMouseLeave={e => (e.currentTarget.style.color = 'rgba(232,237,245,0.2)')}>{l.label}</a>
            ))}
          </div>
        </div>
      </main>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}} @media(max-width:600px){div[style*="auto-fill"]{grid-template-columns:1fr!important} div[style*="1fr 1fr"]{grid-template-columns:1fr!important}}`}</style>
    </div>
  )
}

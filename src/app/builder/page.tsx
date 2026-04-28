'use client'
import { useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState, useCallback, Suspense } from 'react'

type Tone     = 'executive' | 'mid-level' | 'early-career'
type Industry = 'general' | 'tech' | 'finance' | 'consulting' | 'marketing' | 'healthcare' | 'legal'
type Focus    = 'both' | 'ats-keywords' | 'star-bullets'
type DateFmt  = 'full' | 'short' | 'quarter'
type NumFmt   = 'abbreviated' | 'full'
type PageLen  = '1' | '2' | 'any'
type Preset   = 'modern' | 'traditional' | 'minimal' | 'executive'

interface Section { id: string; name: string; include: boolean }

const DEFAULT_SECTIONS: Section[] = [
  { id: 'summary',      name: 'Summary / Objective', include: true  },
  { id: 'experience',   name: 'Experience',           include: true  },
  { id: 'education',    name: 'Education',            include: true  },
  { id: 'skills',       name: 'Skills',               include: true  },
  { id: 'projects',     name: 'Projects',             include: true  },
  { id: 'achievements', name: 'Achievements',         include: false },
  { id: 'certs',        name: 'Certifications',       include: false },
  { id: 'languages',    name: 'Languages',            include: false },
  { id: 'interests',    name: 'Interests / Hobbies',  include: false },
]

const PRESETS = [
  { value: 'modern' as Preset,      label: 'Modern',      desc: 'Clean bullets, action verbs, quantified wins', icon: '◆' },
  { value: 'traditional' as Preset, label: 'Traditional', desc: 'Formal language, full dates, conservative',     icon: '◈' },
  { value: 'minimal' as Preset,     label: 'Minimal',     desc: 'Every word earns its place — ruthlessly concise', icon: '◻' },
  { value: 'executive' as Preset,   label: 'Executive',   desc: 'Strategic framing, P&L language, board-ready',  icon: '◉' },
]

function Pill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} style={{
      padding: '7px 14px', borderRadius: 100, fontSize: 12, fontWeight: active ? 600 : 400,
      fontFamily: 'inherit', cursor: 'pointer', transition: 'all .15s', whiteSpace: 'nowrap', border: 'none',
      background: active ? 'rgba(79,142,247,0.15)' : 'rgba(255,255,255,0.05)',
      color: active ? '#7aadff' : 'rgba(232,237,245,0.4)',
      outline: active ? '1px solid rgba(79,142,247,0.4)' : '1px solid transparent',
    }}>{children}</button>
  )
}

function SectionToggle({ section, onChange }: { section: Section; onChange: (id: string, val: boolean) => void }) {
  return (
    <button onClick={() => onChange(section.id, !section.include)} style={{
      display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', borderRadius: 10, width: '100%',
      border: `1px solid ${section.include ? 'rgba(79,142,247,0.3)' : 'rgba(255,255,255,0.07)'}`,
      background: section.include ? 'rgba(79,142,247,0.07)' : 'rgba(255,255,255,0.02)',
      cursor: 'pointer', transition: 'all .15s', fontFamily: 'inherit',
    }}>
      <span style={{ width: 14, height: 14, borderRadius: 4, border: `1.5px solid ${section.include ? '#4f8ef7' : 'rgba(232,237,245,0.2)'}`, background: section.include ? '#4f8ef7' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 9, color: '#fff' }}>
        {section.include ? '✓' : ''}
      </span>
      <span style={{ fontSize: 12, color: section.include ? 'rgba(232,237,245,0.85)' : 'rgba(232,237,245,0.35)', fontWeight: section.include ? 500 : 400 }}>
        {section.name}
      </span>
    </button>
  )
}

function ATSRing({ score }: { score: number }) {
  const c = 2 * Math.PI * 22
  const color = score >= 80 ? '#10b981' : score >= 60 ? '#f59e0b' : '#ef4444'
  const label = score >= 80 ? 'Strong' : score >= 60 ? 'Good' : 'Needs work'
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
      <svg width="56" height="56" viewBox="0 0 56 56">
        <circle cx="28" cy="28" r="22" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="4"/>
        <circle cx="28" cy="28" r="22" fill="none" stroke={color} strokeWidth="4"
          strokeDasharray={c} strokeDashoffset={c - (score / 100) * c}
          strokeLinecap="round" transform="rotate(-90 28 28)" style={{ transition: 'stroke-dashoffset 1s ease' }}/>
        <text x="28" y="33" textAnchor="middle" fill={color} fontSize="12" fontWeight="800" fontFamily="Syne, sans-serif">{score}</text>
      </svg>
      <div>
        <p style={{ fontSize: 13, fontWeight: 600, color, marginBottom: 2 }}>ATS Score: {label}</p>
        <p style={{ fontSize: 11, color: 'rgba(232,237,245,0.3)' }}>Keyword match vs job description</p>
      </div>
    </div>
  )
}

function BuilderContent() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const searchParams = useSearchParams()
  const resumeId = searchParams.get('id')

  const [resumeText,  setResumeText]  = useState('')
  const [extraPoints, setExtraPoints] = useState('')
  const [jobDesc,     setJobDesc]     = useState('')
  const [title,       setTitle]       = useState('')
  const [tone,        setTone]        = useState<Tone>('mid-level')
  const [industry,    setIndustry]    = useState<Industry>('general')
  const [focus,       setFocus]       = useState<Focus>('both')
  const [dateFormat,  setDateFmt]     = useState<DateFmt>('short')
  const [numFormat,   setNumFmt]      = useState<NumFmt>('abbreviated')
  const [pageLength,  setPageLen]     = useState<PageLen>('1')
  const [preset,      setPreset]      = useState<Preset>('modern')
  const [sections,    setSections]    = useState<Section[]>(DEFAULT_SECTIONS)
  const [activeTab,   setActiveTab]   = useState<'input' | 'settings' | 'output'>('input')
  const [uploading,   setUploading]   = useState(false)
  const [loading,     setLoading]     = useState(false)
  const [result,      setResult]      = useState<{ optimizedText: string; atsScore: number | null } | null>(null)
  const [editOutput,  setEditOutput]  = useState('')
  const [error,       setError]       = useState('')
  const [copied,      setCopied]      = useState(false)
  const [dragOver,    setDragOver]    = useState(false)
  const [loadingExisting, setLoadingExisting] = useState(false)

  useEffect(() => { if (status === 'unauthenticated') router.push('/') }, [status, router])

  useEffect(() => {
    if (!resumeId || status !== 'authenticated') return
    setLoadingExisting(true)
    fetch(`/api/resumes/${resumeId}`).then(r => r.json()).then(({ resume }) => {
      if (!resume) return
      setResumeText(resume.original_text ?? '')
      setJobDesc(resume.job_description ?? '')
      setTitle(resume.title ?? '')
      const s = resume.settings ?? {}
      if (s.tone) setTone(s.tone)
      if (s.industry) setIndustry(s.industry)
      if (s.focus) setFocus(s.focus)
      if (s.formatPreset) setPreset(s.formatPreset)
      setEditOutput(resume.optimized_text ?? '')
      if (resume.optimized_text) {
        setResult({ optimizedText: resume.optimized_text, atsScore: resume.ats_score })
        setActiveTab('output')
      }
    }).finally(() => setLoadingExisting(false))
  }, [resumeId, status])

  const handleFile = useCallback(async (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase() ?? ''
    if (!['pdf','docx','txt','md'].includes(ext)) { setError('Unsupported file. Upload PDF, DOCX, or TXT.'); return }
    setUploading(true); setError('')
    try {
      const fd = new FormData(); fd.append('file', file)
      const res = await fetch('/api/parse-file', { method: 'POST', body: fd })
      const data = await res.json()
      if (!res.ok) { setError(data.error ?? 'Failed to parse file.'); return }
      setResumeText(data.text)
    } catch { setError('Upload failed. Try pasting instead.') }
    finally { setUploading(false) }
  }, [])

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); setDragOver(false)
    if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0])
  }

  const toggleSection = (id: string, val: boolean) =>
    setSections(prev => prev.map(s => s.id === id ? { ...s, include: val } : s))

  const handleOptimize = async () => {
    if (!resumeText.trim()) { setError('Please add your resume text first.'); setActiveTab('input'); return }
    setLoading(true); setError(''); setResult(null); setEditOutput('')
    try {
      const res = await fetch('/api/optimize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeText, extraPoints, jobDescription: jobDesc || null,
          title: title || 'My Resume',
          settings: {
            tone, industry, focus, dateFormat, numberFormat: numFormat,
            pageLength, formatPreset: preset,
            sections: JSON.stringify(sections),
            sectionOrder: JSON.stringify(sections.filter(s => s.include).map(s => s.name)),
          },
        }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error ?? 'Something went wrong.'); return }
      setResult(data); setEditOutput(data.optimizedText); setActiveTab('output')
    } catch { setError('Network error. Please try again.') }
    finally { setLoading(false) }
  }

  const download = (ext: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = `${title || 'resume'}.${ext}`; a.click()
    URL.revokeObjectURL(url)
  }

  const downloadLatex = () => {
    const latex = `\\documentclass[11pt,letterpaper]{article}
\\usepackage[margin=0.75in]{geometry}
\\usepackage{enumitem}
\\usepackage{hyperref}
\\setlist[itemize]{leftmargin=*,nosep}
\\pagestyle{empty}
\\begin{document}

% Header
\\begin{center}
{\\Large\\textbf{${title || 'Resume'}}}
\\end{center}
\\vspace{4pt}\\hrule\\vspace{8pt}

% ---- Paste optimized content below (replace section headers with \\section*{}) ----
\\noindent\\texttt{${editOutput.replace(/[{}\\]/g, m => '\\' + m).replace(/\n/g, '\\\\\n')}}

\\end{document}`
    download('tex', latex, 'text/plain')
  }

  const copyOut = async () => { await navigator.clipboard.writeText(editOutput); setCopied(true); setTimeout(() => setCopied(false), 2000) }

  const inp: React.CSSProperties = { width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, padding: '12px 16px', fontSize: 13, color: '#e8edf5', fontFamily: 'inherit', outline: 'none', transition: 'border-color .2s, background .2s', resize: 'vertical' }
  const lbl: React.CSSProperties = { fontSize: 11, fontWeight: 600, letterSpacing: '0.1em', color: 'rgba(232,237,245,0.35)', textTransform: 'uppercase', display: 'block', marginBottom: 8 }
  const box: React.CSSProperties = { background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14, padding: '18px 20px' }

  if (status === 'loading' || loadingExisting) return (
    <div style={{ minHeight: '100vh', background: '#060810', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 28, height: 28, borderRadius: '50%', border: '2.5px solid rgba(255,255,255,0.08)', borderTopColor: '#4f8ef7', animation: 'spin .7s linear infinite' }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', background: '#060810', fontFamily: "'DM Sans', system-ui, sans-serif" }}>
      <div style={{ position: 'fixed', top: '-20%', right: '-10%', width: '45vw', height: '45vw', borderRadius: '50%', background: 'radial-gradient(circle, rgba(139,92,246,0.05) 0%, transparent 65%)', pointerEvents: 'none', zIndex: 0 }} />

      {/* Header */}
      <header style={{ position: 'sticky', top: 0, zIndex: 50, height: 56, padding: '0 24px', background: 'rgba(6,8,16,0.92)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: 16 }}>
        <button onClick={() => router.push('/dashboard')} style={{ background: 'none', border: 'none', color: 'rgba(232,237,245,0.4)', cursor: 'pointer', fontSize: 13, display: 'flex', alignItems: 'center', gap: 5, padding: 0, fontFamily: 'inherit', flexShrink: 0 }}>
          ← Dashboard
        </button>
        <div style={{ width: 1, height: 16, background: 'rgba(255,255,255,0.08)' }} />
        <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Resume title (e.g. PM role at Zomato)"
          style={{ flex: 1, background: 'none', border: 'none', color: '#e8edf5', fontSize: 14, fontWeight: 500, fontFamily: 'inherit', outline: 'none', minWidth: 0 }} />
        {session?.user?.image && <img src={session.user.image} alt="" style={{ width: 28, height: 28, borderRadius: '50%', border: '1.5px solid rgba(255,255,255,0.12)', flexShrink: 0 }} />}
      </header>

      <main style={{ position: 'relative', zIndex: 10, maxWidth: activeTab === 'output' ? 1200 : 920, margin: '0 auto', padding: '28px 24px 80px', transition: 'max-width .3s ease' }}>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 24, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 12, padding: 4, width: 'fit-content' }}>
          {(['input', 'settings', 'output'] as const).map(tab => (
            <button key={tab} onClick={() => { if (tab !== 'output' || result) setActiveTab(tab) }}
              disabled={tab === 'output' && !result}
              style={{ padding: '7px 20px', borderRadius: 9, fontSize: 12, fontWeight: activeTab === tab ? 600 : 400, fontFamily: 'inherit', cursor: tab === 'output' && !result ? 'not-allowed' : 'pointer', border: 'none', transition: 'all .15s', background: activeTab === tab ? 'rgba(79,142,247,0.15)' : 'transparent', color: activeTab === tab ? '#7aadff' : tab === 'output' && !result ? 'rgba(232,237,245,0.2)' : 'rgba(232,237,245,0.45)' }}
            >
              {tab === 'output' && result ? `✦ Output${result.atsScore ? ` · ATS ${result.atsScore}` : ''}` : tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* ─ INPUT TAB ─ */}
        {activeTab === 'input' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 20 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

              {/* Drop zone */}
              <div onDragOver={e => { e.preventDefault(); setDragOver(true) }} onDragLeave={() => setDragOver(false)} onDrop={handleDrop}
                style={{ border: `2px dashed ${dragOver ? 'rgba(79,142,247,0.5)' : 'rgba(255,255,255,0.09)'}`, borderRadius: 14, padding: '18px 20px', background: dragOver ? 'rgba(79,142,247,0.05)' : 'transparent', transition: 'all .2s', textAlign: 'center' }}>
                <p style={{ fontSize: 13, color: 'rgba(232,237,245,0.35)', marginBottom: 10 }}>Drag & drop your resume here, or</p>
                <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '8px 18px', borderRadius: 100, background: 'rgba(79,142,247,0.1)', border: '1px solid rgba(79,142,247,0.28)', color: '#7aadff', fontSize: 12, fontWeight: 600, cursor: uploading ? 'not-allowed' : 'pointer' }}>
                    <input type="file" accept=".pdf,.docx,.txt,.md" style={{ display: 'none' }} disabled={uploading} onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])} />
                    {uploading ? '⟳ Parsing file…' : '↑ Upload file'}
                  </label>
                  <span style={{ fontSize: 12, color: 'rgba(232,237,245,0.22)', alignSelf: 'center' }}>PDF · DOCX · TXT</span>
                </div>
              </div>

              {/* Resume text */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <label style={lbl}>Your resume *</label>
                  <span style={{ fontSize: 11, color: 'rgba(232,237,245,0.22)' }}>{resumeText.length > 0 ? `${resumeText.length} chars` : 'paste or upload above'}</span>
                </div>
                <textarea value={resumeText} onChange={e => setResumeText(e.target.value)}
                  placeholder={'Paste your resume here...\n\nJohn Smith\njohn@email.com\n\nEXPERIENCE\nMarketing Manager, Company (2021-2024)\n- Did marketing stuff\n- Helped with campaigns'}
                  style={{ ...inp, minHeight: 300, lineHeight: 1.65 }}
                  onFocus={e => { e.target.style.borderColor = 'rgba(79,142,247,0.5)'; e.target.style.background = 'rgba(79,142,247,0.03)' }}
                  onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; e.target.style.background = 'rgba(255,255,255,0.04)' }}
                />
              </div>

              {/* Extra points */}
              <div>
                <label style={lbl}>Extra points to include <span style={{ fontWeight: 400, textTransform: 'none', letterSpacing: 0, color: 'rgba(232,237,245,0.22)' }}>(achievements, skills, projects not in resume)</span></label>
                <textarea value={extraPoints} onChange={e => setExtraPoints(e.target.value)}
                  placeholder={'• Led a cross-functional team of 12 to launch a new feature\n• Proficient in Tableau, dbt, Looker\n• Grew community from 0 to 5K in 3 months'}
                  style={{ ...inp, minHeight: 100, lineHeight: 1.65 }}
                  onFocus={e => { e.target.style.borderColor = 'rgba(79,142,247,0.5)'; e.target.style.background = 'rgba(79,142,247,0.03)' }}
                  onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; e.target.style.background = 'rgba(255,255,255,0.04)' }}
                />
              </div>
            </div>

            {/* Right panel */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={lbl}>Job description <span style={{ fontWeight: 400, textTransform: 'none', letterSpacing: 0, color: 'rgba(232,237,245,0.22)' }}>(optional)</span></label>
                <textarea value={jobDesc} onChange={e => setJobDesc(e.target.value)}
                  placeholder="Paste the job description for ATS keyword matching..."
                  style={{ ...inp, minHeight: 180, lineHeight: 1.65 }}
                  onFocus={e => { e.target.style.borderColor = 'rgba(79,142,247,0.5)'; e.target.style.background = 'rgba(79,142,247,0.03)' }}
                  onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; e.target.style.background = 'rgba(255,255,255,0.04)' }}
                />
              </div>

              {/* Format preset */}
              <div style={box}>
                <label style={{ ...lbl, marginBottom: 12 }}>Format preset</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  {PRESETS.map(p => (
                    <button key={p.value} onClick={() => setPreset(p.value)} style={{ padding: '10px 12px', borderRadius: 10, textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit', transition: 'all .15s', border: `1px solid ${preset === p.value ? 'rgba(79,142,247,0.4)' : 'rgba(255,255,255,0.07)'}`, background: preset === p.value ? 'rgba(79,142,247,0.1)' : 'rgba(255,255,255,0.02)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                        <span style={{ color: preset === p.value ? '#7aadff' : 'rgba(232,237,245,0.3)', fontSize: 12 }}>{p.icon}</span>
                        <span style={{ fontSize: 12, fontWeight: 600, color: preset === p.value ? '#e8edf5' : 'rgba(232,237,245,0.5)' }}>{p.label}</span>
                      </div>
                      <p style={{ fontSize: 10, color: 'rgba(232,237,245,0.28)', lineHeight: 1.4 }}>{p.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              <button onClick={() => setActiveTab('settings')} style={{ padding: '10px 0', borderRadius: 100, border: '1px solid rgba(255,255,255,0.09)', background: 'transparent', color: 'rgba(232,237,245,0.4)', fontSize: 12, fontWeight: 500, fontFamily: 'inherit', cursor: 'pointer', transition: 'all .2s' }}
                onMouseEnter={e => { const el = e.currentTarget as HTMLButtonElement; el.style.color = '#fff'; el.style.borderColor = 'rgba(255,255,255,0.18)' }}
                onMouseLeave={e => { const el = e.currentTarget as HTMLButtonElement; el.style.color = 'rgba(232,237,245,0.4)'; el.style.borderColor = 'rgba(255,255,255,0.09)' }}
              >⚙ Advanced settings →</button>
            </div>
          </div>
        )}

        {/* ─ SETTINGS TAB ─ */}
        {activeTab === 'settings' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={box}>
                <label style={lbl}>Tone</label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {(['executive','mid-level','early-career'] as Tone[]).map(t => <Pill key={t} active={tone===t} onClick={() => setTone(t)}>{t.charAt(0).toUpperCase()+t.slice(1)}</Pill>)}
                </div>
              </div>
              <div style={box}>
                <label style={lbl}>Industry</label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {(['general','tech','finance','consulting','marketing','healthcare','legal'] as Industry[]).map(i => <Pill key={i} active={industry===i} onClick={() => setIndustry(i)}>{i.charAt(0).toUpperCase()+i.slice(1)}</Pill>)}
                </div>
              </div>
              <div style={box}>
                <label style={lbl}>Optimization focus</label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <Pill active={focus==='both'} onClick={() => setFocus('both')}>Both (recommended)</Pill>
                  <Pill active={focus==='ats-keywords'} onClick={() => setFocus('ats-keywords')}>ATS keywords only</Pill>
                  <Pill active={focus==='star-bullets'} onClick={() => setFocus('star-bullets')}>STAR bullets only</Pill>
                </div>
              </div>
              <div style={box}>
                <label style={lbl}>Target page length</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <Pill active={pageLength==='1'} onClick={() => setPageLen('1')}>1 page</Pill>
                  <Pill active={pageLength==='2'} onClick={() => setPageLen('2')}>2 pages</Pill>
                  <Pill active={pageLength==='any'} onClick={() => setPageLen('any')}>Any length</Pill>
                </div>
              </div>
              <div style={box}>
                <label style={{ ...lbl, marginBottom: 10 }}>Date format</label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
                  <Pill active={dateFormat==='full'} onClick={() => setDateFmt('full')}>January 2021 – March 2024</Pill>
                  <Pill active={dateFormat==='short'} onClick={() => setDateFmt('short')}>Jan 2021 – Mar 2024</Pill>
                  <Pill active={dateFormat==='quarter'} onClick={() => setDateFmt('quarter')}>Q1 2021 – Q1 2024</Pill>
                </div>
                <label style={{ ...lbl, marginBottom: 8 }}>Number format</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <Pill active={numFormat==='abbreviated'} onClick={() => setNumFmt('abbreviated')}>2.4M · 34% · $30K</Pill>
                  <Pill active={numFormat==='full'} onClick={() => setNumFmt('full')}>2.4 million · 34 percent</Pill>
                </div>
              </div>
            </div>
            <div style={box}>
              <label style={{ ...lbl, marginBottom: 12 }}>Sections to include</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                {sections.map(s => <SectionToggle key={s.id} section={s} onChange={toggleSection} />)}
              </div>
              <p style={{ fontSize: 11, color: 'rgba(232,237,245,0.22)', marginTop: 14, lineHeight: 1.5 }}>
                Sections are included in the order shown above. Toggle off any you don&apos;t need.
              </p>
            </div>
          </div>
        )}

        {/* ─ OUTPUT TAB ─ */}
        {activeTab === 'output' && result && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 18, ...box }}>
              {result.atsScore ? <ATSRing score={result.atsScore} /> : <div />}
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button onClick={copyOut} style={{ padding: '7px 16px', borderRadius: 100, border: '1px solid rgba(255,255,255,0.1)', background: copied ? 'rgba(16,185,129,0.1)' : 'transparent', color: copied ? '#10b981' : 'rgba(232,237,245,0.5)', fontSize: 12, fontWeight: 500, fontFamily: 'inherit', cursor: 'pointer', transition: 'all .2s' }}>
                  {copied ? '✓ Copied' : 'Copy text'}
                </button>
                <button onClick={() => download('txt', editOutput, 'text/plain')} style={{ padding: '7px 16px', borderRadius: 100, border: '1px solid rgba(255,255,255,0.1)', background: 'transparent', color: 'rgba(232,237,245,0.5)', fontSize: 12, fontWeight: 500, fontFamily: 'inherit', cursor: 'pointer' }}>
                  ↓ .txt
                </button>
                <button onClick={downloadLatex} style={{ padding: '7px 16px', borderRadius: 100, border: '1px solid rgba(139,92,246,0.3)', background: 'rgba(139,92,246,0.08)', color: '#a78bfa', fontSize: 12, fontWeight: 600, fontFamily: 'inherit', cursor: 'pointer' }}>
                  ↓ LaTeX (.tex)
                </button>
                <span style={{ fontSize: 11, color: 'rgba(232,237,245,0.25)', alignSelf: 'center', paddingLeft: 4 }}>PDF: copy text → paste into Google Docs → Export as PDF</span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <label style={{ ...lbl, marginBottom: 8 }}>Original</label>
                <textarea readOnly value={resumeText} style={{ ...inp, minHeight: 520, lineHeight: 1.65, opacity: 0.55, cursor: 'default', resize: 'none' }} />
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <label style={lbl}>AI optimized ✦</label>
                  <span style={{ fontSize: 11, color: 'rgba(232,237,245,0.25)' }}>Editable — changes are yours</span>
                </div>
                <textarea value={editOutput} onChange={e => setEditOutput(e.target.value)}
                  style={{ ...inp, minHeight: 520, lineHeight: 1.65, borderColor: 'rgba(79,142,247,0.2)' }}
                  onFocus={e => { e.target.style.borderColor = 'rgba(79,142,247,0.5)'; e.target.style.background = 'rgba(79,142,247,0.03)' }}
                  onBlur={e => { e.target.style.borderColor = 'rgba(79,142,247,0.2)'; e.target.style.background = 'rgba(255,255,255,0.04)' }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 12, padding: '12px 18px', marginTop: 16, color: '#ef4444', fontSize: 13, display: 'flex', gap: 8 }}>
            <span>⚠</span>{error}
          </div>
        )}

        {/* CTA */}
        {activeTab !== 'output' && (
          <div style={{ marginTop: 20 }}>
            <button onClick={handleOptimize} disabled={loading || !resumeText.trim()}
              style={{ width: '100%', padding: '14px 0', borderRadius: 14, border: 'none', fontSize: 15, fontWeight: 600, fontFamily: 'inherit', cursor: loading || !resumeText.trim() ? 'not-allowed' : 'pointer', background: loading || !resumeText.trim() ? 'rgba(79,142,247,0.15)' : 'linear-gradient(135deg, #4f8ef7, #8b5cf6)', color: loading || !resumeText.trim() ? 'rgba(232,237,245,0.3)' : '#fff', boxShadow: loading || !resumeText.trim() ? 'none' : '0 0 28px rgba(79,142,247,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, transition: 'all .2s' }}
            >
              {loading ? <><div style={{ width: 14, height: 14, borderRadius: '50%', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', animation: 'spin .7s linear infinite' }} />Optimizing your resume…</> : '✦ Optimize with AI →'}
            </button>
            {result && <button onClick={() => setActiveTab('output')} style={{ width: '100%', marginTop: 8, padding: '10px 0', borderRadius: 14, border: '1px solid rgba(79,142,247,0.25)', background: 'transparent', color: '#7aadff', fontSize: 13, fontWeight: 500, fontFamily: 'inherit', cursor: 'pointer' }}>View last output →</button>}
          </div>
        )}

        {activeTab === 'output' && (
          <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
            <button onClick={handleOptimize} disabled={loading} style={{ flex: 1, padding: '12px 0', borderRadius: 14, border: 'none', background: 'linear-gradient(135deg, #4f8ef7, #8b5cf6)', color: '#fff', fontSize: 14, fontWeight: 600, fontFamily: 'inherit', cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              {loading ? <><div style={{ width: 12, height: 12, borderRadius: '50%', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', animation: 'spin .7s linear infinite' }} />Re-optimizing…</> : '↺ Re-optimize'}
            </button>
            <button onClick={() => setActiveTab('input')} style={{ padding: '12px 24px', borderRadius: 14, border: '1px solid rgba(255,255,255,0.09)', background: 'transparent', color: 'rgba(232,237,245,0.45)', fontSize: 13, fontFamily: 'inherit', cursor: 'pointer' }}>← Edit input</button>
          </div>
        )}
      </main>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}} @media(max-width:768px){div[style*="360px"]{grid-template-columns:1fr!important} div[style*="1fr 1fr"]{grid-template-columns:1fr!important}}`}</style>
    </div>
  )
}

export default function BuilderPage() {
  return (
    <Suspense fallback={
      <div style={{ minHeight: '100vh', background: '#060810', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: 28, height: 28, borderRadius: '50%', border: '2.5px solid rgba(255,255,255,0.08)', borderTopColor: '#4f8ef7', animation: 'spin .7s linear infinite' }} />
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    }>
      <BuilderContent />
    </Suspense>
  )
}

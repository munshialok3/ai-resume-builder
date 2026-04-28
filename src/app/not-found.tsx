'use client'
export default function NotFound() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16, textAlign: 'center', padding: 40 }}>
      <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 100, color: 'rgba(232,237,245,0.06)', lineHeight: 1 }}>404</div>
      <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 28, color: '#fff', marginTop: -20 }}>Page not found</h1>
      <p style={{ color: 'var(--muted)', fontSize: 15 }}>This page doesn&apos;t exist.</p>
      <a href="/" className="btn-primary" style={{ marginTop: 8 }}>← Go home</a>
    </div>
  )
}

import { useEffect, useState } from 'react'
import {
  Activity, ArrowRight, BookOpen, Building2, CheckCircle2,
  GraduationCap, LayoutDashboard, LockKeyhole, LogOut,
  Mail, ShieldCheck, Users, WalletCards
} from 'lucide-react'
import { supabase } from './lib/supabase'

function Brand({ compact = false }) {
  return (
    <div className="brand-lockup">
      <div className="brand-mark"><GraduationCap size={25} strokeWidth={2.2} /></div>
      {!compact && <div><div className="brand-name">MedRecord</div><div className="brand-tagline">COLLEGE MANAGEMENT</div></div>}
    </div>
  )
}


function Login({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event) {
    event.preventDefault()
    setError('')
    if (!supabase) {
      setError('Supabase is not configured. Add the project URL and publishable key to the environment variables.')
      return
    }
    setBusy(true)
    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim(), password,
    })
    setBusy(false)
    if (authError) {
      setError(authError.message)
      return
    }
    onLogin(data.session)
  }

  return (
    <main className="login-page">
      <section className="login-story">
        <div className="story-top"><Brand /></div>
        <div className="story-content">
          <div className="eyebrow"><span className="eyebrow-dot" /> THE SMARTER WAY TO MANAGE INSTITUTIONS</div>
          <h1>One platform.<br /><span>Every part</span> of<br />your college.</h1>
          <p className="story-copy">Bring admissions, student records, academics and finance together in one secure workspace built for modern institutions.</p>
          <div className="feature-list">
            <div><span><Users size={17} /></span> Student and staff administration</div>
            <div><span><BookOpen size={17} /></span> Academic records and results</div>
            <div><span><WalletCards size={17} /></span> Fees and payment management</div>
          </div>
        </div>
        <div className="story-footer">SECURE INSTITUTIONAL MANAGEMENT <span>•</span> BUILT FOR AFRICA</div>
        <div className="decor decor-one" /><div className="decor decor-two" />
      </section>

      <section className="login-side">
        <div className="mobile-brand"><Brand /></div>
        <div className="login-card-wrap">
          <div className="login-heading">
            <div className="login-icon"><LockKeyhole size={22} /></div>
            <div className="eyebrow light">ADMINISTRATOR ACCESS</div>
            <h2>Welcome back</h2>
            <p>Sign in to continue to your MedRecord workspace.</p>
          </div>
          <form className="login-form" onSubmit={submit}>
            <label htmlFor="email">Email address</label>
            <div className="input-wrap"><Mail size={18} /><input id="email" type="email" autoComplete="username" placeholder="you@institution.edu.ng" value={email} onChange={e => setEmail(e.target.value)} required /></div>
            <div className="password-label"><label htmlFor="password">Password</label></div>
            <div className="input-wrap"><LockKeyhole size={18} /><input id="password" type="password" autoComplete="current-password" placeholder="Enter your password" value={password} onChange={e => setPassword(e.target.value)} required /></div>
            {error && <div className="error-message" role="alert">{error}</div>}
            <button className="sign-in-button" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'} <ArrowRight size={18} /></button>
          </form>
          <div className="secure-note"><ShieldCheck size={16} /> Your connection is protected by Supabase authentication.</div>
        </div>
        <div className="side-footer"><span>© {new Date().getFullYear()} MedRecord</span><span>Secure college administration</span></div>
      </section>
    </main>
  )
}

function AdminHome({ email, onSignOut }) {
  return (
    <div className="dashboard-shell">
      <aside className="sidebar">
        <Brand />
        <div className="sidebar-label">WORKSPACE</div>
        <div className="nav-item active"><LayoutDashboard size={18} /> Overview</div>
        <div className="nav-item muted"><Building2 size={18} /> Colleges <span className="soon">NEXT</span></div>
        <div className="nav-item muted"><Users size={18} /> Platform users</div>
        <div className="nav-item muted"><WalletCards size={18} /> Transactions</div>
        <div className="sidebar-bottom"><div className="admin-avatar">A</div><div className="admin-info"><strong>Platform administrator</strong><span>{email}</span></div><button className="icon-button" onClick={onSignOut} title="Sign out"><LogOut size={18} /></button></div>
      </aside>
      <main className="dashboard-main">
        <header className="dashboard-header"><div><div className="eyebrow light">MEDRECORD CONTROL CENTRE</div><h1>Platform overview</h1><p>Welcome to your administration workspace.</p></div><div className="status-pill"><span /> Secure session active</div></header>
        <section className="welcome-panel"><div><div className="welcome-kicker">YOUR PLATFORM IS READY TO GROW</div><h2>Welcome to MedRecord.</h2><p>Your platform administrator access is active. We will add college onboarding, institutional management and financial operations here in the next stages.</p></div><div className="welcome-art"><div className="art-circle"><GraduationCap size={54} /></div></div></section>
        <div className="section-heading"><div><h3>Platform modules</h3><p>These modules will be connected as we build the system.</p></div></div>
        <section className="module-grid">
          <article className="module-card"><div className="module-icon blue"><Building2 /></div><div><h4>College management</h4><p>Register and manage institutions on MedRecord.</p></div><span className="module-status">Planned</span></article>
          <article className="module-card"><div className="module-icon purple"><Users /></div><div><h4>Users and access</h4><p>Manage platform and college administrator access.</p></div><span className="module-status">Planned</span></article>
          <article className="module-card"><div className="module-icon green"><WalletCards /></div><div><h4>Payments and finance</h4><p>Monitor payment setup, settlements and commission.</p></div><span className="module-status">Planned</span></article>
          <article className="module-card"><div className="module-icon amber"><Activity /></div><div><h4>Platform activity</h4><p>Review operational activity and system health.</p></div><span className="module-status">Planned</span></article>
        </section>
        <div className="dashboard-foot"><CheckCircle2 size={16} /> Signed in securely as a verified MedRecord platform administrator.</div>
      </main>
    </div>
  )
}

export default function App() {
  const [session, setSession] = useState(null)
  const [checking, setChecking] = useState(true)
  const [adminState, setAdminState] = useState('checking')
  const [adminError, setAdminError] = useState('')

  useEffect(() => {
    if (!supabase) { setChecking(false); return }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setChecking(false)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      if (!nextSession) setAdminState('checking')
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    let alive = true
    async function verifyAdmin() {
      if (!session || !supabase) return
      setAdminState('checking')
      setAdminError('')
      const { data, error } = await supabase.rpc('medrecord_is_platform_admin')
      if (!alive) return
      if (error) {
        setAdminState('error')
        setAdminError(error.message)
      } else if (data === true) {
        setAdminState('yes')
      } else {
        setAdminState('no')
      }
    }
    verifyAdmin()
    return () => { alive = false }
  }, [session])

  async function signOut() {
    await supabase?.auth.signOut()
    setSession(null)
    setAdminState('checking')
  }

  if (checking) return <div className="loading-screen"><Brand /><p>Preparing your secure workspace…</p></div>
  if (!session) return <Login onLogin={setSession} />
  if (adminState === 'checking') return <div className="loading-screen"><Brand /><p>Verifying administrator access…</p></div>
  if (adminState === 'error') return <div className="access-screen"><div className="access-card"><ShieldCheck size={32} /><h2>Administrator verification needs setup</h2><p>Your sign-in succeeded, but the secure administrator check is not ready yet.</p><code>{adminError}</code><p>Ask the project setup guide for the SQL step, then refresh this page.</p><button className="sign-in-button" onClick={signOut}>Sign out</button></div></div>
  if (adminState === 'no') return <div className="access-screen"><div className="access-card"><ShieldCheck size={32} /><h2>Administrator access not found</h2><p>This account is not currently authorised as an active MedRecord platform administrator.</p><button className="sign-in-button" onClick={signOut}>Sign out</button></div></div>
  return <AdminHome email={session.user.email} onSignOut={signOut} />
}

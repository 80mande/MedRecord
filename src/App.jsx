import { useEffect, useState } from 'react';
import {
  Activity, ArrowRight, Building2, CheckCircle2,
  GraduationCap, LayoutDashboard, LockKeyhole, LogOut, Mail,
  ShieldCheck, Users, WalletCards, Plus, Search, RefreshCw,
  Pencil, X, Save, Power, Phone, AlertCircle
} from 'lucide-react';
import { supabase } from './lib/supabase';

function Brand() {
  return (
    <div className="brand-lockup">
      <div className="brand-mark"><GraduationCap size={23} /></div>
      <div>
        <div className="brand-name">MedRecord</div>
        <div className="brand-tagline">INSTITUTION MANAGEMENT PLATFORM</div>
      </div>
    </div>
  );
}

function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [forgotMode, setForgotMode] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  async function handleForgotPassword(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResetSent(false);

    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: window.location.origin
    });

    if (error) {
      setError(error.message);
    } else {
      setResetSent(true);
    }
    setLoading(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    onLogin(data.session);
    setLoading(false);
  }

  return (
    <div className="login-page">
      <section className="login-story">
        <Brand />
        <div className="decor decor-one" />
        <div className="decor decor-two" />
        <div className="story-content">
          <div className="eyebrow"><span className="eyebrow-dot" /> THE DIGITAL FOUNDATION FOR HIGHER EDUCATION</div>
          <h1>One platform.<br />Better <span>institutions.</span></h1>
          <p className="story-copy">
            A unified management platform for colleges and higher institutions.
            Manage admissions, students, academics and institutional finance
            from one secure workspace.
          </p>
          <div className="feature-list">
            <div><Building2 size={17} /> Centralised college administration</div>
            <div><GraduationCap size={17} /> Connected academic management</div>
            <div><ShieldCheck size={17} /> Secure institutional records</div>
          </div>
        </div>
        <div className="story-footer">SECURE <span>•</span> CONNECTED <span>•</span> INSTITUTION-READY</div>
      </section>

      <section className="login-side">
        <div className="mobile-brand"><Brand /></div>
        <div className="login-card-wrap">
          <div className="login-heading">
            <div className="login-icon"><LockKeyhole size={23} /></div>
            <div className="eyebrow light">PLATFORM ADMINISTRATION</div>
            <h2>Welcome back</h2>
            <p>Sign in to manage the MedRecord platform.</p>
          </div>

          {forgotMode ? (
            <form className="login-form" onSubmit={handleForgotPassword}>
              <label>Email address</label>
              <div className="input-wrap">
                <Mail size={17} />
                <input
                  type="email"
                  placeholder="Enter your registered email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>

              {error && <div className="error-message">{error}</div>}
              {resetSent && (
                <div className="success-message auth-success">
                  If an account exists for this email, a password reset link has been sent. Check your inbox and spam folder.
                </div>
              )}

              <button className="sign-in-button" type="submit" disabled={loading}>
                {loading ? 'Sending reset link...' : 'Send password reset link'}
                {!loading && <ArrowRight size={17} />}
              </button>
              <button type="button" className="forgot-link back-to-login" onClick={() => {
                setForgotMode(false);
                setError('');
                setResetSent(false);
              }}>
                Back to sign in
              </button>
            </form>
          ) : (
            <form className="login-form" onSubmit={handleSubmit}>
              <label>Email address</label>
              <div className="input-wrap">
                <Mail size={17} />
                <input
                  type="email"
                  placeholder="admin@example.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  autoComplete="username"
                />
              </div>

              <label>Password</label>
              <div className="input-wrap">
                <LockKeyhole size={17} />
                <input
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
              </div>

              <div className="forgot-row">
                <button type="button" className="forgot-link" onClick={() => {
                  setForgotMode(true);
                  setError('');
                  setResetSent(false);
                }}>
                  Forgot password?
                </button>
              </div>

              {error && <div className="error-message">{error}</div>}

              <button className="sign-in-button" type="submit" disabled={loading}>
                {loading ? 'Signing in...' : 'Sign in securely'}
                {!loading && <ArrowRight size={17} />}
              </button>
            </form>
          )}

          <div className="secure-note"><ShieldCheck size={14} /> Protected platform administrator access</div>
        </div>
        <div className="side-footer"><span>© {new Date().getFullYear()} MedRecord</span><span>Secure access</span></div>
      </section>
    </div>
  );
}

function ResetPassword({ onBackToLogin }) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [complete, setComplete] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (password.length < 8) {
      setError('Your password must contain at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('The passwords do not match.');
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      setError(error.message);
    } else {
      setComplete(true);
    }
    setLoading(false);
  }

  return (
    <div className="login-page">
      <section className="login-story">
        <Brand />
        <div className="decor decor-one" />
        <div className="decor decor-two" />
        <div className="story-content">
          <div className="eyebrow"><span className="eyebrow-dot" /> SECURE ACCOUNT RECOVERY</div>
          <h1>A fresh start.<br /><span>Your account.</span></h1>
          <p className="story-copy">Choose a new password to regain secure access to your MedRecord platform account.</p>
        </div>
        <div className="story-footer">SECURE <span>•</span> CONNECTED <span>•</span> INSTITUTION-READY</div>
      </section>
      <section className="login-side">
        <div className="mobile-brand"><Brand /></div>
        <div className="login-card-wrap">
          <div className="login-heading">
            <div className="login-icon"><LockKeyhole size={23} /></div>
            <div className="eyebrow light">ACCOUNT RECOVERY</div>
            <h2>{complete ? 'Password updated' : 'Set a new password'}</h2>
            <p>{complete ? 'Your MedRecord password has been changed successfully.' : 'Enter and confirm your new password below.'}</p>
          </div>
          {complete ? (
            <button className="sign-in-button" type="button" onClick={onBackToLogin}>
              Return to sign in <ArrowRight size={17} />
            </button>
          ) : (
            <form className="login-form" onSubmit={handleSubmit}>
              <label>New password</label>
              <div className="input-wrap">
                <LockKeyhole size={17} />
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength={8} autoComplete="new-password" placeholder="At least 8 characters" />
              </div>
              <label>Confirm new password</label>
              <div className="input-wrap">
                <LockKeyhole size={17} />
                <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required minLength={8} autoComplete="new-password" placeholder="Enter the password again" />
              </div>
              {error && <div className="error-message">{error}</div>}
              <button className="sign-in-button" type="submit" disabled={loading}>
                {loading ? 'Updating password...' : 'Update password'}
                {!loading && <ArrowRight size={17} />}
              </button>
            </form>
          )}
          <div className="secure-note"><ShieldCheck size={14} /> Protected password recovery</div>
        </div>
        <div className="side-footer"><span>© {new Date().getFullYear()} MedRecord</span><span>Secure access</span></div>
      </section>
    </div>
  );
}

const emptyCollege = {
  name: '',
  legal_name: '',
  slug: '',
  subdomain: '',
  email: '',
  phone: '',
  address: '',
  rc_number: ''
};

function CollegeManagement() {
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyCollege);

  async function loadColleges() {
    setLoading(true);
    setError('');

    const { data, error } = await supabase.rpc('medrecord_platform_list_colleges');

    if (error) {
      setError(error.message);
      setColleges([]);
    } else {
      setColleges(data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadColleges();
  }, []);

  function updateField(field, value) {
    setForm(current => ({ ...current, [field]: value }));
  }

  function openCreateForm() {
    setEditing(null);
    setForm(emptyCollege);
    setError('');
    setNotice('');
    setShowForm(true);
  }

  function openEditForm(college) {
    setEditing(college);
    setForm({
      name: college.name || '',
      legal_name: college.legal_name || '',
      slug: college.slug || '',
      subdomain: college.subdomain || '',
      email: college.email || '',
      phone: college.phone || '',
      address: college.address || '',
      rc_number: college.rc_number || ''
    });
    setError('');
    setNotice('');
    setShowForm(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');

    let result;

    if (editing) {
      result = await supabase.rpc('medrecord_platform_update_college', {
        p_college_id: editing.id,
        p_name: form.name.trim(),
        p_legal_name: form.legal_name.trim() || null,
        p_email: form.email.trim() || null,
        p_phone: form.phone.trim() || null,
        p_address: form.address.trim() || null,
        p_rc_number: form.rc_number.trim() || null
      });
    } else {
      result = await supabase.rpc('medrecord_platform_create_college', {
        p_name: form.name.trim(),
        p_legal_name: form.legal_name.trim() || null,
        p_slug: form.slug.trim().toLowerCase(),
        p_subdomain: form.subdomain.trim().toLowerCase(),
        p_email: form.email.trim() || null,
        p_phone: form.phone.trim() || null,
        p_address: form.address.trim() || null,
        p_rc_number: form.rc_number.trim() || null
      });
    }

    if (result.error) {
      setError(result.error.message);
      setSaving(false);
      return;
    }

    setShowForm(false);
    setNotice(editing ? 'College details updated successfully.' : 'College registered successfully.');
    setForm(emptyCollege);
    setEditing(null);
    await loadColleges();
    setSaving(false);
  }

  async function toggleCollege(college) {
    const nextStatus = !college.is_active;
    const confirmed = window.confirm(
      nextStatus
        ? `Activate ${college.name}?`
        : `Suspend ${college.name}?`
    );

    if (!confirmed) return;

    setError('');
    setNotice('');

    const { error } = await supabase.rpc('medrecord_platform_set_college_status', {
      p_college_id: college.id,
      p_is_active: nextStatus
    });

    if (error) {
      setError(error.message);
      return;
    }

    setNotice(`${college.name} has been ${nextStatus ? 'activated' : 'suspended'}.`);
    await loadColleges();
  }

  const filteredColleges = colleges.filter(college => {
    const term = search.toLowerCase().trim();
    if (!term) return true;
    return [
      college.name, college.legal_name, college.slug,
      college.subdomain, college.email, college.phone
    ].some(value => (value || '').toLowerCase().includes(term));
  });

  return (
    <div className="college-management">
      <div className="college-toolbar">
        <div className="college-search">
          <Search size={17} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search colleges by name, subdomain or email..."
          />
        </div>
        <div className="college-toolbar-actions">
          <button className="secondary-button" onClick={loadColleges} disabled={loading}>
            <RefreshCw size={15} /> Refresh
          </button>
          <button className="primary-button" onClick={openCreateForm}>
            <Plus size={16} /> Register college
          </button>
        </div>
      </div>

      {notice && <div className="success-message"><CheckCircle2 size={16} />{notice}</div>}
      {error && <div className="error-message college-alert"><AlertCircle size={16} />{error}</div>}

      {showForm && (
        <div className="college-form-panel">
          <div className="form-panel-heading">
            <div>
              <h3>{editing ? 'Edit college details' : 'Register a new college'}</h3>
              <p>{editing ? 'Update the institution’s basic information.' : 'Create the institution’s MedRecord account.'}</p>
            </div>
            <button className="icon-button" onClick={() => setShowForm(false)} aria-label="Close form">
              <X size={19} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="college-form-grid">
              <div className="field-group">
                <label>College name *</label>
                <input value={form.name} onChange={e => updateField('name', e.target.value)} required placeholder="e.g. Example College of Health Technology" />
              </div>
              <div className="field-group">
                <label>Legal name</label>
                <input value={form.legal_name} onChange={e => updateField('legal_name', e.target.value)} placeholder="Registered legal name" />
              </div>

              {!editing && (
                <>
                  <div className="field-group">
                    <label>College slug *</label>
                    <input value={form.slug} onChange={e => updateField('slug', e.target.value.toLowerCase().replace(/\s+/g, '-'))} required pattern="[a-z0-9][a-z0-9-]{1,48}[a-z0-9]" placeholder="example-college" />
                    <small>Lowercase letters, numbers and hyphens; 3–50 characters.</small>
                  </div>
                  <div className="field-group">
                    <label>Subdomain *</label>
                    <div className="subdomain-input">
                      <input value={form.subdomain} onChange={e => updateField('subdomain', e.target.value.toLowerCase().replace(/\s+/g, '-'))} required pattern="[a-z0-9][a-z0-9-]{1,48}[a-z0-9]" placeholder="example-college" />
                      <span>SUBDOMAIN</span>
                    </div>
                    <small>This is the institution’s unique MedRecord address label.</small>
                  </div>
                </>
              )}

              <div className="field-group">
                <label>Institution email</label>
                <input type="email" value={form.email} onChange={e => updateField('email', e.target.value)} placeholder="info@college.edu.ng" />
              </div>
              <div className="field-group">
                <label>Phone number</label>
                <input value={form.phone} onChange={e => updateField('phone', e.target.value)} placeholder="080..." />
              </div>
              <div className="field-group">
                <label>Address</label>
                <input value={form.address} onChange={e => updateField('address', e.target.value)} placeholder="College address" />
              </div>
              <div className="field-group">
                <label>RC number</label>
                <input value={form.rc_number} onChange={e => updateField('rc_number', e.target.value)} placeholder="Optional registration number" />
              </div>
            </div>

            {error && <div className="error-message">{error}</div>}

            <div className="form-actions">
              <button type="button" className="secondary-button" onClick={() => setShowForm(false)}>Cancel</button>
              <button type="submit" className="primary-button" disabled={saving}>
                <Save size={15} /> {saving ? 'Saving...' : editing ? 'Save changes' : 'Register college'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="college-list-heading">
        <div>
          <h3>Registered institutions</h3>
          <p>{filteredColleges.length} institution{filteredColleges.length === 1 ? '' : 's'} found</p>
        </div>
        <span className="college-count">{colleges.length} total</span>
      </div>

      {loading ? (
        <div className="empty-state"><RefreshCw className="spin-icon" size={22} /><p>Loading colleges...</p></div>
      ) : filteredColleges.length === 0 ? (
        <div className="empty-state">
          <Building2 size={30} />
          <h3>{search ? 'No matching colleges' : 'No colleges registered yet'}</h3>
          <p>{search ? 'Try another search term.' : 'Register your first institution to begin building the MedRecord network.'}</p>
          {!search && <button className="primary-button" onClick={openCreateForm}><Plus size={16} /> Register first college</button>}
        </div>
      ) : (
        <div className="college-table-wrap">
          <table className="college-table">
            <thead>
              <tr>
                <th>Institution</th>
                <th>Contact</th>
                <th>Subdomain</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredColleges.map(college => (
                <tr key={college.id}>
                  <td>
                    <div className="college-name-cell">
                      <div className="college-avatar"><Building2 size={17} /></div>
                      <div><strong>{college.name}</strong><span>{college.legal_name || college.slug}</span></div>
                    </div>
                  </td>
                  <td>
                    <div className="college-contact">
                      {college.email && <span><Mail size={12} />{college.email}</span>}
                      {college.phone && <span><Phone size={12} />{college.phone}</span>}
                      {!college.email && !college.phone && <span>—</span>}
                    </div>
                  </td>
                  <td><span className="subdomain-label">{college.subdomain}</span></td>
                  <td>
                    <span className={`college-status ${college.is_active ? 'active' : 'suspended'}`}>
                      <span />{college.is_active ? 'Active' : 'Suspended'}
                    </span>
                  </td>
                  <td>
                    <div className="table-actions">
                      <button className="table-action" onClick={() => openEditForm(college)} title="Edit college"><Pencil size={15} /></button>
                      <button className={`table-action ${college.is_active ? 'danger-action' : 'activate-action'}`} onClick={() => toggleCollege(college)} title={college.is_active ? 'Suspend college' : 'Activate college'}>
                        <Power size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function AdminHome({ email, onSignOut }) {
  const [page, setPage] = useState('overview');

  const navigation = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'colleges', label: 'Colleges', icon: Building2 },
    { id: 'users', label: 'Platform users', icon: Users, soon: true },
    { id: 'transactions', label: 'Transactions', icon: WalletCards, soon: true }
  ];

  const modules = [
    { id: 'colleges', title: 'College management', description: 'Register institutions and manage their platform access.', icon: Building2, tone: 'blue', status: 'AVAILABLE' },
    { id: 'users', title: 'Users and access', description: 'Manage platform administrators and institutional accounts.', icon: Users, tone: 'purple', status: 'COMING NEXT' },
    { id: 'transactions', title: 'Payments and finance', description: 'Monitor payment activity and platform commissions.', icon: WalletCards, tone: 'green', status: 'COMING NEXT' },
    { id: 'activity', title: 'Platform activity', description: 'Review important events and administrative activity.', icon: Activity, tone: 'amber', status: 'COMING NEXT' }
  ];

  function navigate(id) {
    if (id === 'users' || id === 'transactions' || id === 'activity') return;
    setPage(id);
  }

  return (
    <div className="dashboard-shell">
      <aside className="sidebar">
        <Brand />
        <div className="sidebar-label">PLATFORM</div>
        {navigation.map(item => {
          const Icon = item.icon;
          return (
            <button key={item.id} className={`nav-item ${page === item.id ? 'active' : ''} ${item.soon ? 'muted' : ''}`} onClick={() => navigate(item.id)}>
              <Icon size={17} />
              <span>{item.label}</span>
              {item.soon && <span className="soon">SOON</span>}
            </button>
          );
        })}

        <div className="sidebar-bottom">
          <div className="admin-avatar">A</div>
          <div className="admin-info">
            <strong>Platform admin</strong>
            <span>{email}</span>
          </div>
          <button
            className="secondary-button"
            onClick={onSignOut}
            title="Sign out of MedRecord"
            aria-label="Sign out of MedRecord"
            style={{ marginTop: '12px', width: '100%', justifyContent: 'center' }}
          >
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        {page === 'overview' ? (
          <>
            <header className="dashboard-header">
              <div><div className="eyebrow light">PLATFORM CONTROL CENTRE</div><h1>Overview</h1><p>Manage and monitor the MedRecord network.</p></div>
              <div className="status-pill"><span /> Platform secure</div>
            </header>

            <section className="welcome-panel">
              <div>
                <div className="welcome-kicker">MEDRECORD PLATFORM ADMINISTRATION</div>
                <h2>Welcome to your control centre.</h2>
                <p>Manage colleges, oversee platform operations and build a connected digital environment for higher institutions.</p>
              </div>
              <div className="welcome-art"><div className="art-circle"><GraduationCap size={43} /></div></div>
            </section>

            <div className="section-heading"><h3>Platform modules</h3><p>Tools for managing the MedRecord ecosystem.</p></div>
            <div className="module-grid">
              {modules.map(module => {
                const Icon = module.icon;
                return (
                  <button key={module.id} className={`module-card module-card-button ${module.id === 'colleges' ? 'clickable' : ''}`} onClick={() => navigate(module.id)}>
                    <div className={`module-icon ${module.tone}`}><Icon /></div>
                    <div><h4>{module.title}</h4><p>{module.description}</p></div>
                    <span className="module-status">{module.status}</span>
                  </button>
                );
              })}
            </div>
            <div className="dashboard-foot"><ShieldCheck size={15} /> Signed in as a verified platform administrator.</div>
          </>
        ) : (
          <>
            <header className="dashboard-header">
              <div>
                <div className="eyebrow light">PLATFORM MANAGEMENT</div>
                <h1>College management</h1>
                <p>Register and manage institutions on MedRecord.</p>
              </div>
              <button className="back-button" onClick={() => setPage('overview')}><ArrowRight size={15} /> Overview</button>
            </header>
            <CollegeManagement />
            <div className="dashboard-foot"><ShieldCheck size={15} /> College management actions are restricted to verified platform administrators.</div>
          </>
        )}
      </main>
    </div>
  );
}

export default function App() {
  const [session, setSession] = useState(null);
  const [checking, setChecking] = useState(true);
  const [adminState, setAdminState] = useState('checking');
  const [adminError, setAdminError] = useState('');
  const [recoveryMode, setRecoveryMode] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function verifyAdmin(currentSession) {
      if (!currentSession) {
        if (mounted) {
          setSession(null);
          setAdminState('signed_out');
          setChecking(false);
        }
        return;
      }

      if (mounted) {
        setSession(currentSession);
        setAdminState('checking');
        setAdminError('');
      }

      const { data, error } = await supabase.rpc('medrecord_is_platform_admin');

      if (!mounted) return;

      if (error) {
        setAdminError(error.message);
        setAdminState('error');
      } else {
        setAdminState(data === true ? 'yes' : 'no');
      }

      setChecking(false);
    }

    supabase.auth.getSession().then(({ data }) => {
      verifyAdmin(data.session);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((event, newSession) => {
      if (event === 'PASSWORD_RECOVERY') {
        setSession(newSession);
        setRecoveryMode(true);
        setChecking(false);
        return;
      }
      verifyAdmin(newSession);
    });

    return () => {
      mounted = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  async function handleSignOut() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setAdminError(error.message);
      return;
    }

    setSession(null);
    setAdminState('signed_out');
  }

  if (recoveryMode) {
    return <ResetPassword onBackToLogin={async () => {
      await supabase.auth.signOut();
      setRecoveryMode(false);
      setSession(null);
      setAdminState('signed_out');
      setChecking(false);
    }} />;
  }

  if (checking || adminState === 'checking') {
    return <div className="loading-screen"><Brand /><p>Securing your workspace...</p></div>;
  }

  if (!session || adminState === 'signed_out') {
    return <Login onLogin={newSession => {
      setSession(newSession);
      setChecking(true);
      setAdminState('checking');
    }} />;
  }

  if (adminState === 'error') {
    return (
      <div className="access-screen">
        <div className="access-card">
          <AlertCircle size={34} />
          <h2>Unable to verify access</h2>
          <p>MedRecord could not confirm your platform administrator permissions.</p>
          <code>{adminError}</code>
          <button className="sign-in-button" onClick={handleSignOut}>Return to sign in</button>
        </div>
      </div>
    );
  }

  if (adminState !== 'yes') {
    return (
      <div className="access-screen">
        <div className="access-card">
          <ShieldCheck size={36} />
          <h2>Platform access required</h2>
          <p>This account is signed in, but it does not have active platform administrator access.</p>
          <button className="sign-in-button" onClick={handleSignOut}>Sign out</button>
        </div>
      </div>
    );
  }

  return <AdminHome email={session.user.email} onSignOut={handleSignOut} />;
}

import { useEffect, useState } from 'react';
import {
  Activity, ArrowRight, Building2, CheckCircle2,
  GraduationCap, LayoutDashboard, LockKeyhole, LogOut, Mail,
  ShieldCheck, Users, WalletCards, Plus, Search, RefreshCw,
  Pencil, X, Save, Power, Phone, AlertCircle, CalendarDays, BookOpen, Building, Menu, ChevronDown, UserPlus, GraduationCap as StudentCap, Eye, Filter, Settings, CreditCard, CheckCircle
} from 'lucide-react';
import { supabase } from './lib/supabase';


// Invoke administrator-only registration actions with the current Supabase
// access token explicitly attached to the request.
async function invokeCollegeRegistrationAsAdmin(body) {
  try {
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    const accessToken = sessionData?.session?.access_token;

    if (sessionError) {
      return {
        data: null,
        error: new Error(sessionError.message || 'Could not verify your sign-in session.')
      };
    }

    if (!accessToken) {
      return {
        data: null,
        error: new Error('Your sign-in session has expired. Please sign in again.')
      };
    }

    return await supabase.functions.invoke('college-registration', {
      body,
      headers: {
        Authorization: `Bearer ${accessToken}`
      }
    });
  } catch (err) {
    return {
      data: null,
      error: new Error(err?.message || 'The registration service could not be reached.')
    };
  }
}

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

function Login({ onLogin, onApply }) {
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
          <button type="button" className="forgot-link back-to-login" onClick={onApply}>
            Apply to register your college
          </button>
        </div>
        <div className="side-footer"><span>© {new Date().getFullYear()} MedRecord</span><span>Secure access</span></div>
      </section>
    </div>
  );
}


function PublicCollegeApplication({ onBack }) {
  const [form, setForm] = useState({
    college_name: '', legal_name: '', college_email: '', college_phone: '',
    college_address: '', rc_number: '', website_url: '',
    applicant_full_name: '', applicant_email: '', applicant_phone: '',
    admin_full_name: '', admin_email: '', admin_phone: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  function updateField(field, value) {
    setForm(current => ({ ...current, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const { data, error } = await supabase.functions.invoke('college-registration', {
      body: { action: 'submit_application', ...form }
    });
    if (error || !data?.success) {
      setError(data?.error || error?.message || 'We could not submit your application. Please try again.');
    } else {
      setSubmitted(true);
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
          <div className="eyebrow"><span className="eyebrow-dot" /> JOIN THE MEDRECORD NETWORK</div>
          <h1>Bring your<br /><span>college online.</span></h1>
          <p className="story-copy">Submit your institution's details for review. If approved, the nominated College Administrator will receive an invitation to activate the college workspace.</p>
          <div className="feature-list">
            <div><Building2 size={17} /> A dedicated institutional workspace</div>
            <div><GraduationCap size={17} /> Academic and student administration</div>
            <div><ShieldCheck size={17} /> Secure institutional access</div>
          </div>
        </div>
        <div className="story-footer">SECURE <span>•</span> CONNECTED <span>•</span> INSTITUTION-READY</div>
      </section>
      <section className="login-side">
        <div className="mobile-brand"><Brand /></div>
        <div className="login-card-wrap application-card">
          <div className="login-heading">
            <div className="login-icon"><Building2 size={23} /></div>
            <div className="eyebrow light">COLLEGE REGISTRATION</div>
            <h2>{submitted ? 'Application received' : 'Register your institution'}</h2>
            <p>{submitted ? 'Your application has been submitted for review. The nominated administrator will receive an invitation if the application is approved.' : 'Provide the institution, applicant and nominated administrator details.'}</p>
          </div>
          {submitted ? (
            <>
              <div className="success-message auth-success">Your application was received successfully. Please keep an eye on the applicant email address for updates.</div>
              <button className="sign-in-button" type="button" onClick={onBack}>Return to sign in <ArrowRight size={17} /></button>
            </>
          ) : (
            <form className="login-form application-form" onSubmit={handleSubmit}>
              <h3>Institution details</h3>
              <label>College name *</label>
              <input value={form.college_name} onChange={e => updateField('college_name', e.target.value)} required placeholder="Full institution name" />
              <label>Legal name</label>
              <input value={form.legal_name} onChange={e => updateField('legal_name', e.target.value)} placeholder="Registered legal name (optional)" />
              <label>Institution email</label>
              <input type="email" value={form.college_email} onChange={e => updateField('college_email', e.target.value)} placeholder="info@college.edu.ng" />
              <label>Institution phone</label>
              <input value={form.college_phone} onChange={e => updateField('college_phone', e.target.value)} placeholder="Phone number" />
              <label>Address</label>
              <input value={form.college_address} onChange={e => updateField('college_address', e.target.value)} placeholder="Institution address" />
              <label>RC number</label>
              <input value={form.rc_number} onChange={e => updateField('rc_number', e.target.value)} placeholder="Optional" />
              <label>Website</label>
              <input type="url" value={form.website_url} onChange={e => updateField('website_url', e.target.value)} placeholder="https://" />

              <h3>Applicant details</h3>
              <label>Your full name *</label>
              <input value={form.applicant_full_name} onChange={e => updateField('applicant_full_name', e.target.value)} required />
              <label>Your email *</label>
              <input type="email" value={form.applicant_email} onChange={e => updateField('applicant_email', e.target.value)} required />
              <label>Your phone</label>
              <input value={form.applicant_phone} onChange={e => updateField('applicant_phone', e.target.value)} />

              <h3>Nominated College Administrator</h3>
              <p className="application-help">This person will receive the college administrator invitation if the application is approved. They can be different from the applicant.</p>
              <label>Administrator full name *</label>
              <input value={form.admin_full_name} onChange={e => updateField('admin_full_name', e.target.value)} required />
              <label>Administrator email *</label>
              <input type="email" value={form.admin_email} onChange={e => updateField('admin_email', e.target.value)} required />
              <label>Administrator phone</label>
              <input value={form.admin_phone} onChange={e => updateField('admin_phone', e.target.value)} />

              {error && <div className="error-message">{error}</div>}
              <button className="sign-in-button" type="submit" disabled={loading}>
                {loading ? 'Submitting application...' : 'Submit application'}
                {!loading && <ArrowRight size={17} />}
              </button>
              <button type="button" className="forgot-link back-to-login" onClick={onBack}>Back to sign in</button>
            </form>
          )}
        </div>
        <div className="side-footer"><span>© {new Date().getFullYear()} MedRecord</span><span>College registration</span></div>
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
  rc_number: '',
  admin_full_name: '',
  admin_email: '',
  admin_phone: ''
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
  const [applications, setApplications] = useState([]);
  const [showApplications, setShowApplications] = useState(false);
  const [applicationLoading, setApplicationLoading] = useState(false);
  const [applicationAction, setApplicationAction] = useState('');

  async function loadApplications() {
    setApplicationLoading(true);
    setError('');

    try {
      const { data, error } = await invokeCollegeRegistrationAsAdmin({
        action: 'list_applications'
      });

      if (error || !data?.success) {
        setError(data?.error || error?.message || 'Could not load registration applications.');
      } else {
        setApplications(data.applications || []);
      }
    } finally {
      setApplicationLoading(false);
    }
  }

  async function handleApplicationAction(action, application) {
    let reason = '';
    if (action === 'reject_application') {
      reason = window.prompt('Enter a reason for rejecting this application:') || '';
      if (!reason.trim()) return;
    } else if (action === 'approve_application' &&
      !window.confirm(`Approve ${application.college_name} and invite ${application.admin_email} as its first College Administrator?`)) {
      return;
    } else if (action === 'retry_provisioning' &&
      !window.confirm(`Retry administrator invitation and setup for ${application.college_name}?`)) {
      return;
    }

    setApplicationAction(application.id);
    setError('');
    try {
      const { data, error } = await invokeCollegeRegistrationAsAdmin({
        action,
        application_id: application.id,
        reason
      });

      if (error || !data?.success) {
        setError(data?.error || error?.message || 'The application action could not be completed.');
      } else {
        setNotice(action === 'reject_application' ? 'Application rejected.' :
          action === 'approve_application' ? 'Application approved and provisioning completed.' :
          'Provisioning retry completed.');
        await loadApplications();
        await loadColleges();
      }
    } finally {
      setApplicationAction('');
    }
  }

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
      result = await invokeCollegeRegistrationAsAdmin({
        action: 'create_college',
        college_name: form.name.trim(),
        legal_name: form.legal_name.trim() || null,
        college_email: form.email.trim() || null,
        college_phone: form.phone.trim() || null,
        college_address: form.address.trim() || null,
        rc_number: form.rc_number.trim() || null,
        admin_full_name: form.admin_full_name.trim(),
        admin_email: form.admin_email.trim(),
        admin_phone: form.admin_phone.trim() || null
      });
    }

    if (result.error || (!editing && !result.data?.success)) {
      setError(result.data?.error || result.error?.message || 'The college could not be registered.');
      setSaving(false);
      return;
    }

    setShowForm(false);
    setNotice(editing
      ? 'College details updated successfully.'
      : result.data?.invitation_sent
        ? 'College registered. The first College Administrator invitation has been sent.'
        : 'College registered. The nominated administrator already has a MedRecord account and can sign in with it.');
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
          <button className="secondary-button" onClick={() => {
            const next = !showApplications;
            setShowApplications(next);
            if (next) loadApplications();
          }}>
            <Mail size={15} /> {showApplications ? 'Hide applications' : 'Review applications'}
          </button>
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
              {!editing && (
                <>
                  <div className="field-group form-section-label"><strong>First College Administrator</strong><small>This person will receive the activation invitation.</small></div>
                  <div className="field-group">
                    <label>Administrator full name *</label>
                    <input value={form.admin_full_name} onChange={e => updateField('admin_full_name', e.target.value)} required placeholder="Full name" />
                  </div>
                  <div className="field-group">
                    <label>Administrator email *</label>
                    <input type="email" value={form.admin_email} onChange={e => updateField('admin_email', e.target.value)} required placeholder="admin@college.edu.ng" />
                  </div>
                  <div className="field-group">
                    <label>Administrator phone</label>
                    <input value={form.admin_phone} onChange={e => updateField('admin_phone', e.target.value)} placeholder="Optional phone number" />
                  </div>
                </>
              )}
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


      {showApplications && (
        <div className="college-form-panel application-review-panel">
          <div className="form-panel-heading">
            <div>
              <h3>College registration applications</h3>
              <p>Review online requests and provision approved institutions.</p>
            </div>
            <button className="secondary-button" onClick={loadApplications} disabled={applicationLoading}>
              <RefreshCw size={14} /> Refresh
            </button>
          </div>
          {applicationLoading ? (
            <div className="empty-state"><RefreshCw className="spin-icon" size={20} /><p>Loading applications...</p></div>
          ) : applications.length === 0 ? (
            <div className="empty-state"><p>No registration applications have been submitted.</p></div>
          ) : (
            <div className="application-review-list">
              {applications.map(application => (
                <div className="application-review-item" key={application.id}>
                  <div className="application-review-main">
                    <strong>{application.college_name}</strong>
                    <span>Applicant: {application.applicant_full_name} · {application.applicant_email}</span>
                    <span>Proposed administrator: {application.admin_full_name} · {application.admin_email}</span>
                    <span className="application-state">
                      {application.application_status.replace('_', ' ')} · {application.provisioning_status.replace('_', ' ')}
                    </span>
                    {application.provisioning_error && <span className="error-message">{application.provisioning_error}</span>}
                  </div>
                  <div className="application-review-actions">
                    {application.application_status === 'pending' || application.application_status === 'under_review' ? (
                      <>
                        <button className="primary-button" disabled={applicationAction === application.id} onClick={() => handleApplicationAction('approve_application', application)}>Approve & invite</button>
                        <button className="secondary-button" disabled={applicationAction === application.id} onClick={() => handleApplicationAction('reject_application', application)}>Reject</button>
                      </>
                    ) : application.application_status === 'approved' && application.provisioning_status !== 'completed' ? (
                      <button className="primary-button" disabled={applicationAction === application.id} onClick={() => handleApplicationAction('retry_provisioning', application)}>
                        {applicationAction === application.id ? 'Working...' : 'Retry setup'}
                      </button>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          )}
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


const MEDRECORD_STUDENT_DRAFT_DB = 'medrecord-student-drafts-v1';
const MEDRECORD_STUDENT_DRAFT_STORE = 'drafts';

function openStudentDraftDatabase() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) return reject(new Error('This browser does not support local draft storage.'));
    const request = window.indexedDB.open(MEDRECORD_STUDENT_DRAFT_DB, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(MEDRECORD_STUDENT_DRAFT_STORE)) db.createObjectStore(MEDRECORD_STUDENT_DRAFT_STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Could not open local draft storage.'));
  });
}

async function saveStudentDraftLocally(key, draft) {
  const db = await openStudentDraftDatabase();
  try {
    await new Promise((resolve, reject) => {
      const tx = db.transaction(MEDRECORD_STUDENT_DRAFT_STORE, 'readwrite');
      tx.objectStore(MEDRECORD_STUDENT_DRAFT_STORE).put(draft, key);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error || new Error('Could not save the student draft.'));
      tx.onabort = () => reject(tx.error || new Error('Student draft save was interrupted.'));
    });
  } finally { db.close(); }
}

async function readStudentDraftLocally(key) {
  const db = await openStudentDraftDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(MEDRECORD_STUDENT_DRAFT_STORE, 'readonly');
      const request = tx.objectStore(MEDRECORD_STUDENT_DRAFT_STORE).get(key);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error || new Error('Could not read the saved student draft.'));
    });
  } finally { db.close(); }
}

async function clearStudentDraftLocally(key) {
  const db = await openStudentDraftDatabase();
  try {
    await new Promise((resolve, reject) => {
      const tx = db.transaction(MEDRECORD_STUDENT_DRAFT_STORE, 'readwrite');
      tx.objectStore(MEDRECORD_STUDENT_DRAFT_STORE).delete(key);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error || new Error('Could not clear the saved student draft.'));
    });
  } finally { db.close(); }
}

const workspaceStyles = {
  shell: { minHeight: '100vh', display: 'flex', background: '#F4F7FC', color: '#14213D', fontFamily: 'inherit' },
  side: { width: 248, background: '#102B63', color: '#fff', padding: 22, display: 'flex', flexDirection: 'column', gap: 8, flexShrink: 0 },
  main: { flex: 1, minWidth: 0, padding: '28px clamp(16px, 3vw, 38px)', maxWidth: 1500, margin: '0 auto', width: '100%' },
  nav: { display: 'flex', alignItems: 'center', gap: 11, width: '100%', padding: '12px 13px', border: 0, borderRadius: 10, color: '#DCE7FF', background: 'transparent', textAlign: 'left', cursor: 'pointer', fontSize: 14, fontWeight: 600 },
  card: { background: '#fff', border: '1px solid #E5EAF3', borderRadius: 15, padding: 20, boxShadow: '0 5px 18px rgba(20,42,80,.035)' },
  field: { width: '100%', padding: '11px 12px', border: '1px solid #D9E1EE', borderRadius: 9, font: 'inherit', boxSizing: 'border-box', background: '#fff' },
  button: { border: 0, borderRadius: 9, padding: '10px 14px', background: '#1746A2', color: '#fff', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 7 },
  secondary: { border: '1px solid #D9E1EE', borderRadius: 9, padding: '10px 14px', background: '#fff', color: '#263957', fontWeight: 650, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 7 }
};


function FinancePage({ collegeId, sessions, currentSession }) {
  const [tab, setTab] = useState('invoices');
  const [invoices, setInvoices] = useState([]);
  const [payments, setPayments] = useState([]);
  const [students, setStudents] = useState([]);
  const [invoiceTotal, setInvoiceTotal] = useState(0);
  const [paymentTotal, setPaymentTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [studentSearch, setStudentSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [invoiceForm, setInvoiceForm] = useState({
    student_id: '', session_id: currentSession?.id || '', description: '',
    due_date: '', invoice_purpose: 'other', item_description: 'Test payment',
    quantity: '1', unit_amount: '100'
  });

  const card = { background: '#fff', border: '1px solid #E4EAF2', borderRadius: 13, padding: 16, boxShadow: '0 2px 8px rgba(20,45,85,.03)' };
  const field = { width: '100%', boxSizing: 'border-box', border: '1px solid #D9E1EE', borderRadius: 9, padding: '11px 12px', background: '#fff', color: '#263957', fontSize: 13 };
  const label = { display: 'block', fontSize: 12, fontWeight: 750, color: '#344563', marginBottom: 6 };
  const primary = { border: 0, borderRadius: 9, padding: '10px 14px', background: '#1746A2', color: '#fff', fontWeight: 750, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 7 };
  const secondary = { border: '1px solid #D9E1EE', borderRadius: 9, padding: '10px 14px', background: '#fff', color: '#263957', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 7 };
  const money = value => `₦${Number(value || 0).toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const date = value => value ? new Date(value).toLocaleDateString('en-NG') : '—';

  async function loadInvoices() {
    setLoading(true); setError('');
    const { data, error: rpcError } = await supabase.rpc('medrecord_college_admin_list_invoices', {
      p_college_id: collegeId, p_search: search.trim() || null,
      p_status: null, p_limit: 50, p_offset: 0
    });
    if (rpcError) setError(rpcError.message);
    else { setInvoices(data?.invoices || []); setInvoiceTotal(Number(data?.total || 0)); }
    setLoading(false);
  }

  async function loadPayments() {
    setLoading(true); setError('');
    const { data, error: rpcError } = await supabase.rpc('medrecord_college_admin_list_payments', {
      p_college_id: collegeId, p_search: search.trim() || null,
      p_status: null, p_limit: 50, p_offset: 0
    });
    if (rpcError) setError(rpcError.message);
    else { setPayments(data?.payments || []); setPaymentTotal(Number(data?.total || 0)); }
    setLoading(false);
  }

  async function loadStudents(term = '') {
    const { data, error: rpcError } = await supabase.rpc('medrecord_college_admin_list_students', {
      p_college_id: collegeId, p_search: term.trim() || null,
      p_department_id: null, p_status: 'active', p_limit: 50, p_offset: 0
    });
    if (rpcError) setError(rpcError.message);
    else setStudents(data?.students || []);
  }

  useEffect(() => { loadInvoices(); loadPayments(); loadStudents(); }, [collegeId]);
  useEffect(() => {
    if (tab === 'invoices') loadInvoices();
    if (tab === 'payments') loadPayments();
  }, [tab]);
  useEffect(() => { if (showCreate) loadStudents(studentSearch); }, [studentSearch, showCreate]);
  useEffect(() => {
    if (currentSession?.id) setInvoiceForm(f => ({ ...f, session_id: f.session_id || currentSession.id }));
  }, [currentSession?.id]);

  async function createInvoice(event) {
    event.preventDefault(); setSaving(true); setError(''); setNotice('');
    try {
      if (!invoiceForm.student_id) throw new Error('Select a student.');
      if (!invoiceForm.item_description.trim()) throw new Error('Enter an invoice item description.');
      const amount = Number(invoiceForm.unit_amount);
      const quantity = Number(invoiceForm.quantity);
      if (!Number.isFinite(amount) || amount <= 0) throw new Error('Enter an amount greater than zero.');
      if (!Number.isInteger(quantity) || quantity < 1) throw new Error('Quantity must be a whole number of at least 1.');
      const { data, error: rpcError } = await supabase.rpc('edurecord_create_invoice', {
        p_college_id: collegeId,
        p_student_id: invoiceForm.student_id,
        p_admission_id: null,
        p_session_id: invoiceForm.session_id || null,
        p_description: invoiceForm.description.trim() || invoiceForm.item_description.trim(),
        p_due_date: invoiceForm.due_date || null,
        p_invoice_purpose: invoiceForm.invoice_purpose,
        p_items: [{ fee_structure_id: null, description: invoiceForm.item_description.trim(), quantity, unit_amount: amount }]
      });
      if (rpcError) throw new Error(rpcError.message);
      setNotice(`Invoice created successfully. Invoice ID: ${data}`);
      setShowCreate(false);
      setInvoiceForm({ student_id: '', session_id: currentSession?.id || '', description: '', due_date: '', invoice_purpose: 'other', item_description: 'Test payment', quantity: '1', unit_amount: '100' });
      await loadInvoices();
      setTab('invoices');
    } catch (err) { setError(err?.message || 'The invoice could not be created.'); }
    finally { setSaving(false); }
  }

  async function viewInvoice(invoice) {
    setLoading(true); setError(''); setSelectedInvoice(null);
    const { data, error: rpcError } = await supabase.rpc('medrecord_college_admin_get_invoice', {
      p_college_id: collegeId, p_invoice_id: invoice.id
    });
    if (rpcError) setError(rpcError.message); else setSelectedInvoice(data);
    setLoading(false);
  }

  async function startPaystack(invoice) {
    if (Number(invoice.balance ?? (Number(invoice.total_amount) - Number(invoice.amount_paid))) <= 0) {
      setError('This invoice has no outstanding balance.'); return;
    }
    setSaving(true); setError(''); setNotice('');
    try {
      const { data, error: fnError } = await supabase.functions.invoke('paystack-payments', {
        body: { action: 'initialize', college_id: collegeId, invoice_id: invoice.id }
      });
      if (fnError) throw new Error(data?.message || fnError.message || 'Could not initialize Paystack payment.');
      if (!data?.success || !data?.authorization_url) throw new Error(data?.message || 'Paystack did not return a payment link.');
      window.location.assign(data.authorization_url);
    } catch (err) { setError(err?.message || 'Payment could not be initialized.'); setSaving(false); }
  }

  async function verifyPayment(payment) {
    if (!payment.paystack_reference) return;
    setSaving(true); setError(''); setNotice('');
    try {
      const { data, error: fnError } = await supabase.functions.invoke('paystack-payments', {
        body: { action: 'verify', reference: payment.paystack_reference }
      });
      if (fnError) throw new Error(data?.message || fnError.message || 'Payment verification failed.');
      setNotice(data?.receipt_number ? `Payment verified. Receipt: ${data.receipt_number}` : 'Payment verification completed.');
      await loadPayments(); await loadInvoices();
    } catch (err) { setError(err?.message || 'Payment verification failed.'); }
    finally { setSaving(false); }
  }

  const statusStyle = status => ({ display: 'inline-block', padding: '4px 8px', borderRadius: 20, fontSize: 11, fontWeight: 800, background: status === 'paid' || status === 'successful' ? '#E7F7EF' : status === 'part_paid' || status === 'pending' ? '#FFF5DB' : status === 'cancelled' || status === 'failed' || status === 'rejected' ? '#FDECEC' : '#EEF2F7', color: status === 'paid' || status === 'successful' ? '#16794B' : status === 'part_paid' || status === 'pending' ? '#946200' : status === 'cancelled' || status === 'failed' || status === 'rejected' ? '#B42318' : '#52627A' });

  return <div>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
      <div><div style={{ fontSize: 22, fontWeight: 850, color: '#172B4D' }}>Finance</div><div style={{ fontSize: 13, color: '#718096', marginTop: 4 }}>Manage student invoices, payments and receipts.</div></div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button style={secondary} onClick={() => { loadInvoices(); loadPayments(); }} disabled={loading}><RefreshCw size={15}/> Refresh</button>
        <button style={primary} onClick={() => { setShowCreate(v => !v); setSelectedInvoice(null); setError(''); }}><Plus size={15}/> Create invoice</button>
      </div>
    </div>
    {error && <div style={{ ...card, borderColor: '#F2B8B5', color: '#B42318', marginBottom: 12 }}>{error}</div>}
    {notice && <div style={{ ...card, borderColor: '#A9DEC3', color: '#16794B', marginBottom: 12 }}>{notice}</div>}
    {showCreate && <form onSubmit={createInvoice} style={{ ...card, marginBottom: 16 }}>
      <h3 style={{ margin: '0 0 14px', color: '#172B4D' }}>Create student invoice</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(210px,1fr))', gap: 12 }}>
        <div><label style={label}>Find active student</label><input style={field} placeholder="Search name or matric number" value={studentSearch} onChange={e => setStudentSearch(e.target.value)}/><select style={{ ...field, marginTop: 7 }} value={invoiceForm.student_id} onChange={e => setInvoiceForm(f => ({ ...f, student_id: e.target.value }))} required><option value="">Select student</option>{students.map(st => <option key={st.id} value={st.id}>{[st.first_name, st.middle_name, st.last_name].filter(Boolean).join(' ')} · {st.matric_number}</option>)}</select></div>
        <div><label style={label}>Academic session</label><select style={field} value={invoiceForm.session_id} onChange={e => setInvoiceForm(f => ({ ...f, session_id: e.target.value }))}><option value="">No session</option>{sessions.map(ss => <option key={ss.id} value={ss.id}>{ss.name}{ss.is_current ? ' (Current)' : ''}</option>)}</select></div>
        <div><label style={label}>Invoice purpose</label><select style={field} value={invoiceForm.invoice_purpose} onChange={e => setInvoiceForm(f => ({ ...f, invoice_purpose: e.target.value }))}>{[['admission_form','Admission form'],['acceptance_fee','Acceptance fee'],['registration_fee','Registration fee'],['tuition','Tuition'],['departmental_fee','Departmental fee'],['course_fee','Course fee'],['examination_fee','Examination fee'],['accommodation_fee','Accommodation fee'],['other','Other']].map(([v,t]) => <option key={v} value={v}>{t}</option>)}</select></div>
        <div><label style={label}>Due date (optional)</label><input type="date" style={field} value={invoiceForm.due_date} onChange={e => setInvoiceForm(f => ({ ...f, due_date: e.target.value }))}/></div>
        <div><label style={label}>Invoice description (optional)</label><input style={field} value={invoiceForm.description} onChange={e => setInvoiceForm(f => ({ ...f, description: e.target.value }))} placeholder="e.g. 2026/2027 test invoice"/></div>
        <div><label style={label}>Item description</label><input style={field} value={invoiceForm.item_description} onChange={e => setInvoiceForm(f => ({ ...f, item_description: e.target.value }))} required/></div>
        <div><label style={label}>Quantity</label><input type="number" min="1" step="1" style={field} value={invoiceForm.quantity} onChange={e => setInvoiceForm(f => ({ ...f, quantity: e.target.value }))} required/></div>
        <div><label style={label}>Unit amount (NGN)</label><input type="number" min="0.01" step="0.01" style={field} value={invoiceForm.unit_amount} onChange={e => setInvoiceForm(f => ({ ...f, unit_amount: e.target.value }))} required/></div>
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}><button type="button" style={secondary} onClick={() => setShowCreate(false)}>Cancel</button><button type="submit" style={primary} disabled={saving}>{saving ? 'Creating…' : 'Create invoice'}</button></div>
      <p style={{ fontSize: 11, color: '#718096', margin: '12px 0 0' }}>Invoices are created through MedRecord's existing secure invoice function. The fee structure link is left empty when issuing a one-off invoice.</p>
    </form>}
    <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
      <button style={tab === 'invoices' ? primary : secondary} onClick={() => { setTab('invoices'); setSelectedInvoice(null); }}>Invoices ({invoiceTotal})</button>
      <button style={tab === 'payments' ? primary : secondary} onClick={() => { setTab('payments'); setSelectedInvoice(null); }}>Payments ({paymentTotal})</button>
    </div>
    {selectedInvoice ? <section style={card}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}><div><h3 style={{ margin: 0, color: '#172B4D' }}>Invoice {selectedInvoice.invoice?.invoice_number || ''}</h3><p style={{ margin: '5px 0 0', color: '#718096', fontSize: 12 }}>{selectedInvoice.invoice?.student_name || ''} · {selectedInvoice.invoice?.matric_number || ''}</p></div><button style={secondary} onClick={() => setSelectedInvoice(null)}>Back to invoices</button></div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(130px,1fr))', gap: 10, margin: '16px 0' }}>{[['Total',money(selectedInvoice.invoice?.total_amount)],['Paid',money(selectedInvoice.invoice?.amount_paid)],['Balance',money(selectedInvoice.invoice?.balance ?? (Number(selectedInvoice.invoice?.total_amount)-Number(selectedInvoice.invoice?.amount_paid)))],['Status',selectedInvoice.invoice?.status]].map(([k,v]) => <div key={k} style={{ background: '#F7F9FC', borderRadius: 9, padding: 12 }}><div style={{ fontSize: 11, color: '#718096' }}>{k}</div><strong style={{ display: 'block', marginTop: 5 }}>{v}</strong></div>)}</div>
      <h4>Invoice items</h4><div style={{ overflowX: 'auto' }}><table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}><thead><tr>{['Description','Quantity','Unit amount','Total'].map(h => <th key={h} style={{ textAlign: 'left', padding: 9, borderBottom: '1px solid #E4EAF2' }}>{h}</th>)}</tr></thead><tbody>{(selectedInvoice.items || []).map(it => <tr key={it.id}><td style={{ padding: 9, borderBottom: '1px solid #EEF2F7' }}>{it.description}</td><td style={{ padding: 9 }}>{it.quantity}</td><td style={{ padding: 9 }}>{money(it.unit_amount)}</td><td style={{ padding: 9 }}>{money(it.total_amount ?? Number(it.quantity)*Number(it.unit_amount))}</td></tr>)}</tbody></table></div>
      {selectedInvoice.invoice?.status !== 'paid' && selectedInvoice.invoice?.status !== 'cancelled' && <button style={{ ...primary, marginTop: 14 }} onClick={() => startPaystack(selectedInvoice.invoice)} disabled={saving}><CreditCard size={15}/>{saving ? 'Preparing payment…' : 'Pay outstanding balance with Paystack'}</button>}
    </section> : tab === 'invoices' ? <section style={card}>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}><input style={field} value={search} onChange={e => setSearch(e.target.value)} placeholder="Search invoice, student or matric number"/><button style={secondary} onClick={loadInvoices}><Search size={15}/> Search</button></div>
      {loading ? <p>Loading invoices…</p> : invoices.length === 0 ? <p style={{ color: '#718096', fontSize: 13 }}>No invoices found. Create an invoice to get started.</p> : <div style={{ overflowX: 'auto' }}><table style={{ width: '100%', minWidth: 680, borderCollapse: 'collapse', fontSize: 12 }}><thead><tr>{['Invoice','Student','Date','Total','Paid','Balance','Status',''].map(h => <th key={h} style={{ textAlign: 'left', padding: 9, borderBottom: '1px solid #E4EAF2' }}>{h}</th>)}</tr></thead><tbody>{invoices.map(inv => <tr key={inv.id}><td style={{ padding: 9, borderBottom: '1px solid #EEF2F7', fontWeight: 750 }}>{inv.invoice_number}</td><td style={{ padding: 9, borderBottom: '1px solid #EEF2F7' }}>{inv.student_name || 'Applicant'}<div style={{ color: '#718096' }}>{inv.matric_number || ''}</div></td><td style={{ padding: 9 }}>{date(inv.created_at)}</td><td style={{ padding: 9 }}>{money(inv.total_amount)}</td><td style={{ padding: 9 }}>{money(inv.amount_paid)}</td><td style={{ padding: 9 }}>{money(inv.balance ?? (Number(inv.total_amount)-Number(inv.amount_paid)))}</td><td style={{ padding: 9 }}><span style={statusStyle(inv.status)}>{inv.status}</span></td><td style={{ padding: 9 }}><button style={secondary} onClick={() => viewInvoice(inv)}>View</button></td></tr>)}</tbody></table></div>}
    </section> : <section style={card}>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}><input style={field} value={search} onChange={e => setSearch(e.target.value)} placeholder="Search payment, invoice or student"/><button style={secondary} onClick={loadPayments}><Search size={15}/> Search</button></div>
      {loading ? <p>Loading payments…</p> : payments.length === 0 ? <p style={{ color: '#718096', fontSize: 13 }}>No payment records found.</p> : <div style={{ overflowX: 'auto' }}><table style={{ width: '100%', minWidth: 650, borderCollapse: 'collapse', fontSize: 12 }}><thead><tr>{['Date','Student','Invoice','Amount','Method','Status','Receipt',''].map(h => <th key={h} style={{ textAlign: 'left', padding: 9, borderBottom: '1px solid #E4EAF2' }}>{h}</th>)}</tr></thead><tbody>{payments.map(pay => <tr key={pay.id}><td style={{ padding: 9 }}>{date(pay.transaction_date || pay.created_at)}</td><td style={{ padding: 9 }}>{pay.student_name || '—'}<div style={{ color: '#718096' }}>{pay.matric_number || ''}</div></td><td style={{ padding: 9 }}>{pay.invoice_number || '—'}</td><td style={{ padding: 9 }}>{money(pay.amount)}</td><td style={{ padding: 9 }}>{pay.method}</td><td style={{ padding: 9 }}><span style={statusStyle(pay.status)}>{pay.status}</span></td><td style={{ padding: 9 }}>{pay.receipt_number || '—'}</td><td style={{ padding: 9 }}>{pay.method === 'paystack' && pay.status === 'pending' && <button style={secondary} onClick={() => verifyPayment(pay)} disabled={saving}>Verify</button>}</td></tr>)}</tbody></table></div>}
    </section>}
  </div>;
}

function CollegeAdminWorkspace({ collegeId, email, onSignOut }) {
  const [workspace, setWorkspace] = useState(null);
  const [page, setPage] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [bankList, setBankList] = useState([]);
  const [bankLoading, setBankLoading] = useState(false);
  const [bankCode, setBankCode] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [verifiedAccount, setVerifiedAccount] = useState(null);
  const [paymentBusy, setPaymentBusy] = useState(false);
  const [form, setForm] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [students, setStudents] = useState([]);
  const [studentTotal, setStudentTotal] = useState(0);
  const [studentLoading, setStudentLoading] = useState(false);
  const [studentSearch, setStudentSearch] = useState('');
  const [studentDepartmentFilter, setStudentDepartmentFilter] = useState('');
  const [studentStatusFilter, setStudentStatusFilter] = useState('');
  const [studentOffset, setStudentOffset] = useState(0);
  const [studentMode, setStudentMode] = useState('list');
  const [studentForm, setStudentForm] = useState({});
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentDocuments, setStudentDocuments] = useState([]);
  const [documentFiles, setDocumentFiles] = useState({ passport: null, olevel: null, other: [] });
  const [documentBusy, setDocumentBusy] = useState(false);
  const studentPageSize = 25;
  const [studentDraftReady, setStudentDraftReady] = useState(false);
  const [admissions, setAdmissions] = useState([]);
  const [admissionTotal, setAdmissionTotal] = useState(0);
  const [admissionLoading, setAdmissionLoading] = useState(false);
  const [admissionSearch, setAdmissionSearch] = useState('');
  const [admissionStatusFilter, setAdmissionStatusFilter] = useState('');
  const [admissionSessionFilter, setAdmissionSessionFilter] = useState('');
  const [admissionDepartmentFilter, setAdmissionDepartmentFilter] = useState('');
  const [admissionOffset, setAdmissionOffset] = useState(0);
  const [selectedAdmission, setSelectedAdmission] = useState(null);
  const [admissionReviewNote, setAdmissionReviewNote] = useState('');
  const [admissionPageMode, setAdmissionPageMode] = useState('list');
  const admissionPageSize = 25;
  const studentDraftKey = `college:${collegeId}:user:${String(email || '').toLowerCase()}:student-work`;
  async function signOutAndClearStudentDraft() {
    await clearStudentDraftLocally(studentDraftKey).catch(() => {});
    onSignOut();
  }

  useEffect(() => {
    let cancelled = false;
    setStudentDraftReady(false);
    (async () => {
      try {
        const draft = await readStudentDraftLocally(studentDraftKey);
        if (cancelled) return;
        if (draft && draft.updatedAt && Date.now() - draft.updatedAt < 7 * 24 * 60 * 60 * 1000) {
          setPage(draft.page || 'overview');
          setStudentMode(draft.studentMode || 'list');
          setStudentForm(draft.studentForm || {});
          setSelectedStudent(draft.selectedStudent || null);
          setDocumentFiles(draft.documentFiles || { passport: null, olevel: null, other: [] });
          setStudentSearch(draft.studentSearch || '');
          setStudentDepartmentFilter(draft.studentDepartmentFilter || '');
          setStudentStatusFilter(draft.studentStatusFilter || '');
          setStudentOffset(Number(draft.studentOffset || 0));
          if (draft.page === 'students' && draft.studentMode && draft.studentMode !== 'list') {
            setNotice('Your unfinished student work has been restored from this device.');
          }
        }
      } catch (draftError) {
        console.warn('Student draft recovery is unavailable:', draftError);
      } finally {
        if (!cancelled) setStudentDraftReady(true);
      }
    })();
    return () => { cancelled = true; };
  }, [studentDraftKey]);

  useEffect(() => {
    if (!studentDraftReady) return;
    const draft = {
      page, studentMode, studentForm, selectedStudent, documentFiles,
      studentSearch, studentDepartmentFilter, studentStatusFilter, studentOffset,
      updatedAt: Date.now()
    };
    const timeout = window.setTimeout(() => {
      saveStudentDraftLocally(studentDraftKey, draft).catch(err =>
        console.warn('Could not preserve student work on this device:', err)
      );
    }, 250);
    return () => window.clearTimeout(timeout);
  }, [studentDraftReady, studentDraftKey, page, studentMode, studentForm, selectedStudent,
      documentFiles, studentSearch, studentDepartmentFilter, studentStatusFilter, studentOffset]);

  useEffect(() => {
    if (studentDraftReady && page === 'students' && studentMode === 'view' && selectedStudent?.id) {
      loadStudentDocuments(selectedStudent.id);
    }
  }, [studentDraftReady, page, studentMode, selectedStudent?.id]);

  const navItems = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'profile', label: 'College profile', icon: Building2 },
    { id: 'sessions', label: 'Academic sessions', icon: CalendarDays },
    { id: 'departments', label: 'Departments', icon: Building },
    { id: 'programmes', label: 'Programmes', icon: BookOpen },
    { id: 'students', label: 'Students', icon: StudentCap },
    { id: 'admissions', label: 'Admissions', icon: UserPlus },
    { id: 'finance', label: 'Finance', icon: WalletCards },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  async function loadWorkspace(showSpinner = true) {
    if (showSpinner) setLoading(true);
    setError('');
    const { data, error: rpcError } = await supabase.rpc('medrecord_college_admin_get_workspace', {
      p_college_id: collegeId
    });
    if (rpcError) setError(rpcError.message);
    else if (!data?.college) setError('College information could not be loaded.');
    else setWorkspace(data);
    setLoading(false);
  }

  useEffect(() => { loadWorkspace(); }, [collegeId]);

  async function loadNigerianBanks() {
    setBankLoading(true);
    setError('');
    try {
      const { data, error: fnError } = await supabase.functions.invoke('college-paystack-accounts', {
        body: { action: 'banks' }
      });
      if (fnError) throw new Error(fnError.message || 'Could not retrieve the bank list.');
      if (!data?.success || !Array.isArray(data.banks)) throw new Error(data?.error || 'The bank list could not be loaded.');
      setBankList(data.banks.filter(b => b && b.name && b.code).sort((a, b) => a.name.localeCompare(b.name)));
    } catch (err) {
      setError(err?.message || 'Could not retrieve Nigerian banks.');
    } finally {
      setBankLoading(false);
    }
  }

  useEffect(() => {
    if (page === 'settings' && bankList.length === 0) loadNigerianBanks();
  }, [page]);

  async function verifySettlementAccount() {
    setPaymentBusy(true); setError(''); setNotice(''); setVerifiedAccount(null);
    try {
      if (!/^\d{10}$/.test(accountNumber)) throw new Error('Enter a valid 10-digit account number.');
      if (!bankCode) throw new Error('Select a bank first.');
      const { data, error: fnError } = await supabase.functions.invoke('college-paystack-accounts', {
        body: { action: 'resolve_account', account_number: accountNumber, bank_code: bankCode }
      });
      if (fnError) throw new Error(fnError.message || 'Account verification failed.');
      if (!data?.success || !data.account_name) throw new Error(data?.error || 'Paystack could not verify this account.');
      setVerifiedAccount({ account_name: data.account_name, account_number: data.account_number || accountNumber });
      setNotice('Bank account verified. Check the account name before registering it.');
    } catch (err) { setError(err?.message || 'Account verification failed.'); }
    finally { setPaymentBusy(false); }
  }

  async function registerSettlementAccount() {
    if (!verifiedAccount) { setError('Verify the bank account before registering it.'); return; }
    if (!collegeId) { setError('The college could not be identified. Refresh the page and sign in again.'); return; }
    const confirmed = window.confirm(`Register this settlement account for ${college?.name || 'your college'}?\n\nAccount name: ${verifiedAccount.account_name}\nBank: ${bankList.find(b => String(b.code) === String(bankCode))?.name || 'Selected bank'}\nAccount ending: ${accountNumber.slice(-4)}\n\nMedRecord's configured commission will be applied.`);
    if (!confirmed) return;
    setPaymentBusy(true); setError(''); setNotice('');
    try {
      // Explicitly attach the current signed-in user's access token.
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      const accessToken = sessionData?.session?.access_token;
      if (sessionError || !accessToken) {
        throw new Error('Your sign-in session could not be confirmed. Please sign out, sign in again, and retry.');
      }

      const { data, error: fnError } = await supabase.functions.invoke('college-paystack-accounts', {
        headers: { Authorization: `Bearer ${accessToken}` },
        body: {
          action: 'create_subaccount',
          college_id: collegeId,
          account_number: accountNumber,
          bank_code: String(bankCode),
          expected_account_name: verifiedAccount.account_name
        }
      });

      if (fnError) {
        let serverMessage = '';
        try {
          const response = fnError.context;
          if (response && typeof response.clone === 'function') {
            const payload = await response.clone().json();
            serverMessage = payload?.error || payload?.message || '';
          }
        } catch (_) {}
        throw new Error(serverMessage || fnError.message || 'Settlement account registration failed.');
      }
      if (!data?.success) throw new Error(data?.error || 'Settlement account registration failed.');
      setNotice(`${data.message || 'Settlement account registered.'} Status: ${data.status || 'pending'}. Account ending: ${data.account_number_last4 || accountNumber.slice(-4)}.`);
      setVerifiedAccount(null); setAccountNumber(''); setBankCode('');
    } catch (err) { setError(err?.message || 'Settlement account registration failed.'); }
    finally { setPaymentBusy(false); }
  }

  async function loadStudents(nextOffset = studentOffset) {
    setStudentLoading(true);
    setError('');
    const { data, error: rpcError } = await supabase.rpc('medrecord_college_admin_list_students', {
      p_college_id: collegeId,
      p_search: studentSearch.trim() || null,
      p_department_id: studentDepartmentFilter || null,
      p_status: studentStatusFilter || null,
      p_limit: studentPageSize,
      p_offset: nextOffset
    });
    if (rpcError) {
      setError(rpcError.message);
    } else {
      setStudents(data?.students || []);
      setStudentTotal(Number(data?.total || 0));
      setStudentOffset(nextOffset);
    }
    setStudentLoading(false);
  }

  useEffect(() => {
    if (page === 'students') loadStudents(0);
  }, [page, collegeId]);

  async function loadAdmissions(nextOffset = 0) {
    setAdmissionLoading(true);
    setError('');
    const { data, error: rpcError } = await supabase.rpc('medrecord_college_admin_list_admissions', {
      p_college_id: collegeId, p_search: admissionSearch.trim() || null,
      p_status: admissionStatusFilter || null, p_session_id: admissionSessionFilter || null,
      p_department_id: admissionDepartmentFilter || null, p_limit: admissionPageSize, p_offset: nextOffset
    });
    if (rpcError) setError(rpcError.message);
    else {
      setAdmissions(data?.admissions || []);
      setAdmissionTotal(Number(data?.total || 0));
      setAdmissionOffset(nextOffset);
    }
    setAdmissionLoading(false);
  }

  useEffect(() => {
    if (page === 'admissions') loadAdmissions(0);
  }, [page, collegeId]);

  async function openAdmission(admission) {
    setAdmissionLoading(true);
    setError('');
    const { data, error: rpcError } = await supabase.rpc('medrecord_college_admin_get_admission', {
      p_college_id: collegeId, p_admission_id: admission.id
    });
    if (rpcError) setError(rpcError.message);
    else {
      setSelectedAdmission(data);
      setAdmissionReviewNote(data?.review_note || '');
      setAdmissionPageMode('view');
    }
    setAdmissionLoading(false);
  }

  async function reviewAdmission(decision) {
    if (!selectedAdmission || !window.confirm(decision === 'approved' ? 'Approve this application?' : 'Reject this application?')) return;
    setSaving(true);
    setError('');
    setNotice('');
    const { data, error: rpcError } = await supabase.rpc('medrecord_college_admin_review_admission', {
      p_college_id: collegeId, p_admission_id: selectedAdmission.id,
      p_decision: decision, p_review_note: admissionReviewNote.trim() || null
    });
    if (rpcError) setError(rpcError.message);
    else {
      setSelectedAdmission(data);
      setNotice(`Application ${decision}. Final admission and student creation are separate steps.`);
      await loadAdmissions(admissionOffset);
    }
    setSaving(false);
  }

  function setStudentField(key, value) {
    setStudentForm(current => ({ ...current, [key]: value }));
  }

  function setStudentDocumentFile(type, fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;

    const chosen = type === 'other' ? files : files[0];
    const nextFiles = { ...documentFiles, [type]: chosen };
    setDocumentFiles(nextFiles);
    setError('');
    setNotice(
      type === 'other'
        ? `${files.length} supporting document(s) selected. Save changes to upload them.`
        : `${chosen.name} selected. Save changes to upload it.`
    );

    // Start the IndexedDB write immediately so Android Chrome can preserve the
    // selected File even if the browser backgrounds this page after the picker closes.
    saveStudentDraftLocally(studentDraftKey, {
      page: 'students', studentMode, studentForm, selectedStudent,
      documentFiles: nextFiles,
      studentSearch, studentDepartmentFilter, studentStatusFilter, studentOffset,
      updatedAt: Date.now()
    }).catch(err => {
      console.warn('Could not preserve the selected student document:', err);
      setError(`The file was selected, but this device could not save a recovery copy: ${err?.message || 'local storage unavailable'}`);
    });
  }

  function startStudentRegistration() {
    setSelectedStudent(null);
    setStudentForm({
      session_id: workspace?.sessions?.find(s => s.is_current)?.id || '',
      department_id: workspace?.departments?.find(d => d.is_active)?.id || '',
      programme_id: '',
      current_level: 1,
      first_name: '',
      middle_name: '',
      last_name: '',
      email: '',
      phone: '',
      passport_path: '',
      date_of_birth: '',
      sex: '',
      address: ''
    });
    setDocumentFiles({ passport: null, olevel: null, other: [] });
    setStudentDocuments([]);
    setStudentMode('register');
    setError('');
    setNotice('');
  }

  async function loadStudentDocuments(studentId) {
    const { data, error: rpcError } = await supabase.rpc('medrecord_college_admin_list_student_documents', {
      p_college_id: collegeId,
      p_student_id: studentId
    });
    if (rpcError) {
      setError(rpcError.message);
      return;
    }
    const docs = data?.documents || [];
    const withLinks = await Promise.all(docs.map(async doc => {
      const { data: signed, error: signedError } = await supabase.storage
        .from('student-private-documents')
        .createSignedUrl(doc.storage_path, 300);
      return { ...doc, signedUrl: signedError ? null : signed?.signedUrl || null,
        signedUrlError: signedError?.message || '' };
    }));
    setStudentDocuments(withLinks);
  }

  async function uploadStudentDocument(studentId, documentType, file) {
    if (!file) return { ok: true };
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    if (!allowed.includes(file.type)) return { ok: false, error: `${file.name}: unsupported file format.` };
    if (file.size <= 0 || file.size > 10485760) return { ok: false, error: `${file.name}: file must be between 1 byte and 10 MB.` };
    const safeName = file.name.normalize('NFKD').replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(-100) || 'document';
    const storagePath = `${collegeId}/${studentId}/${documentType}/${Date.now()}-${Math.random().toString(36).slice(2, 10)}-${safeName}`;
    const { error: uploadError } = await supabase.storage
      .from('student-private-documents')
      .upload(storagePath, file, { contentType: file.type, upsert: false });
    if (uploadError) return { ok: false, error: `${file.name}: ${uploadError.message}` };

    const { data, error: registerError } = await supabase.rpc('medrecord_college_admin_register_student_document', {
      p_college_id: collegeId,
      p_student_id: studentId,
      p_document_type: documentType,
      p_file_name: file.name,
      p_storage_path: storagePath,
      p_mime_type: file.type,
      p_file_size: file.size
    });
    if (registerError) {
      await supabase.storage.from('student-private-documents').remove([storagePath]);
      return { ok: false, error: `${file.name}: ${registerError.message}` };
    }
    const previousPath = data?.previous_storage_path;
    if (previousPath) {
      const { error: cleanupError } = await supabase.storage.from('student-private-documents').remove([previousPath]);
      if (cleanupError) return { ok: true, warning: `New ${documentType} saved, but the previous file could not be removed: ${cleanupError.message}` };
    }
    return { ok: true };
  }

  async function uploadPendingStudentDocuments(studentId) {
    const tasks = [];
    if (documentFiles.passport) tasks.push(['passport', documentFiles.passport]);
    if (documentFiles.olevel) tasks.push(['olevel', documentFiles.olevel]);
    (documentFiles.other || []).forEach(file => tasks.push(['other', file]));
    const failures = [];
    const warnings = [];
    for (const [type, file] of tasks) {
      const result = await uploadStudentDocument(studentId, type, file);
      if (!result.ok) failures.push(result.error);
      if (result.warning) warnings.push(result.warning);
    }
    setDocumentFiles({ passport: null, olevel: null, other: [] });
    return { failures, warnings };
  }

  async function deleteStudentDocument(doc) {
    if (!window.confirm(`Delete ${doc.file_name}? This cannot be undone.`)) return;
    setDocumentBusy(true);
    setError('');
    const { data, error: rpcError } = await supabase.rpc('medrecord_college_admin_delete_student_document', {
      p_college_id: collegeId,
      p_student_id: selectedStudent.id,
      p_document_id: doc.id
    });
    if (rpcError) {
      setError(rpcError.message);
      setDocumentBusy(false);
      return;
    }
    const { error: storageError } = await supabase.storage.from('student-private-documents').remove([data.storage_path]);
    if (storageError) setError(`Document record deleted, but the stored file could not be removed: ${storageError.message}`);
    await loadStudentDocuments(selectedStudent.id);
    const { data: refreshedStudent } = await supabase.rpc('medrecord_college_admin_get_student', {
      p_college_id: collegeId, p_student_id: selectedStudent.id
    });
    if (refreshedStudent) setSelectedStudent(refreshedStudent);
    setDocumentBusy(false);
  }

  async function uploadFromStudentProfile(documentType, files) {
    const selectedFiles = Array.from(files || []);
    if (!selectedFiles.length || !selectedStudent) return;
    setDocumentBusy(true);
    setError('');
    const failures = [];
    const warnings = [];
    for (const file of selectedFiles) {
      const result = await uploadStudentDocument(selectedStudent.id, documentType, file);
      if (!result.ok) failures.push(result.error);
      if (result.warning) warnings.push(result.warning);
    }
    if (failures.length) setError(failures.join(' '));
    if (warnings.length) setNotice(warnings.join(' '));
    await loadStudentDocuments(selectedStudent.id);
    const { data: refreshedStudent } = await supabase.rpc('medrecord_college_admin_get_student', {
      p_college_id: collegeId, p_student_id: selectedStudent.id
    });
    if (refreshedStudent) setSelectedStudent(refreshedStudent);
    setDocumentBusy(false);
  }

  async function saveStudent(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    const args = {
      p_college_id: collegeId,
      p_first_name: studentForm.first_name,
      p_middle_name: studentForm.middle_name || null,
      p_last_name: studentForm.last_name,
      p_email: studentForm.email || null,
      p_phone: studentForm.phone || null,
      p_passport_path: studentForm.passport_path || null,
      p_date_of_birth: studentForm.date_of_birth || null,
      p_sex: studentForm.sex || null,
      p_address: studentForm.address || null
    };
    let rpcName;
    if (studentMode === 'register') {
      rpcName = 'medrecord_college_admin_register_student';
      Object.assign(args, {
        p_session_id: studentForm.session_id,
        p_department_id: studentForm.department_id,
        p_programme_id: studentForm.programme_id || null,
        p_current_level: Number(studentForm.current_level || 1)
      });
    } else {
      rpcName = 'medrecord_college_admin_update_student';
      args.p_student_id = selectedStudent.id;
    }
    const { data, error: rpcError } = await supabase.rpc(rpcName, args);
    if (rpcError) {
      setError(rpcError.message);
      setSaving(false);
      return;
    }
    const documentResult = await uploadPendingStudentDocuments(data?.id || selectedStudent?.id);
    const baseNotice = studentMode === 'register'
      ? `Student registered successfully. Matriculation number: ${data?.matric_number || 'generated'}.`
      : 'Student biodata updated successfully.';
    setNotice([baseNotice, ...documentResult.warnings].join(' '));
    if (documentResult.failures.length) setError(`Student details were saved, but some documents were not uploaded: ${documentResult.failures.join(' ')}`);
    setStudentMode('list');
    setSelectedStudent(null);
    setStudentForm({});
    await clearStudentDraftLocally(studentDraftKey).catch(err => console.warn('Could not clear completed student draft:', err));
    await loadStudents(0);
    setSaving(false);
  }

  async function openStudent(student) {
    setStudentLoading(true);
    setError('');
    const { data, error: rpcError } = await supabase.rpc('medrecord_college_admin_get_student', {
      p_college_id: collegeId,
      p_student_id: student.id
    });
    setStudentLoading(false);
    if (rpcError) {
      setError(rpcError.message);
      return;
    }
    setSelectedStudent(data);
    setStudentForm({
      first_name: data.first_name || '',
      middle_name: data.middle_name || '',
      last_name: data.last_name || '',
      email: data.email || '',
      phone: data.phone || '',
      passport_path: data.passport_path || '',
      date_of_birth: data.date_of_birth || '',
      sex: data.sex || '',
      address: data.address || ''
    });
    setDocumentFiles({ passport: null, olevel: null, other: [] });
    setStudentDocuments([]);
    setStudentMode('view');
  }

  async function changeStudentStatus(student, status) {
    setSaving(true);
    setError('');
    setNotice('');
    const { error: rpcError } = await supabase.rpc('medrecord_college_admin_update_student_status', {
      p_college_id: collegeId,
      p_student_id: student.id,
      p_status: status
    });
    if (rpcError) setError(rpcError.message);
    else {
      setNotice(`Student status changed to ${status}.`);
      await loadStudents(studentOffset);
      if (selectedStudent?.id === student.id) {
        const { data } = await supabase.rpc('medrecord_college_admin_get_student', {
          p_college_id: collegeId, p_student_id: student.id
        });
        if (data) setSelectedStudent(data);
      }
    }
    setSaving(false);
  }

  useEffect(() => {
    if (page === 'profile' && workspace?.college) setForm(current => Object.keys(current).length ? current : { ...workspace.college });
  }, [page, workspace]);

  function startForm(values) {
    setForm(values);
    setEditingId(values.id || null);
    setError('');
    setNotice('');
  }

  async function callRpc(name, args, successMessage) {
    setSaving(true);
    setError('');
    setNotice('');
    const { data, error: rpcError } = await supabase.rpc(name, args);
    if (rpcError) {
      setError(rpcError.message);
      setSaving(false);
      return false;
    }
    setNotice(successMessage || data?.message || 'Changes saved successfully.');
    setForm({});
    setEditingId(null);
    await loadWorkspace(false);
    setSaving(false);
    return true;
  }

  function setField(key, value) {
    setForm(current => ({ ...current, [key]: value }));
  }

  const inputStyle = workspaceStyles.field;
  const labelStyle = { display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 6, color: '#344563' };
  const fieldWrap = { display: 'grid', gap: 6, marginBottom: 14 };
  const heading = (title, subtitle, action) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14, flexWrap: 'wrap', marginBottom: 22 }}>
      <div><h1 style={{ margin: 0, fontSize: 25 }}>{title}</h1><p style={{ margin: '6px 0 0', color: '#718096', fontSize: 14 }}>{subtitle}</p></div>
      {action}
    </div>
  );
  const field = (key, label, type = 'text', placeholder = '') => (
    <div style={fieldWrap} key={key}>
      <label style={labelStyle}>{label}</label>
      <input style={inputStyle} type={type} value={form[key] ?? ''} placeholder={placeholder}
        onChange={e => setField(key, e.target.value)} />
    </div>
  );
  const textarea = (key, label, placeholder = '') => (
    <div style={fieldWrap} key={key}>
      <label style={labelStyle}>{label}</label>
      <textarea style={{ ...inputStyle, minHeight: 90, resize: 'vertical' }} value={form[key] ?? ''} placeholder={placeholder}
        onChange={e => setField(key, e.target.value)} />
    </div>
  );
  const table = (headers, rows, empty) => (
    <div style={{ overflowX: 'auto' }}>
      {rows.length === 0 ? <div style={{ padding: 30, textAlign: 'center', color: '#718096' }}>{empty}</div> :
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
          <thead><tr>{headers.map(h => <th key={h} style={{ textAlign: 'left', padding: 12, color: '#718096', borderBottom: '1px solid #E5EAF3', whiteSpace: 'nowrap' }}>{h}</th>)}</tr></thead>
          <tbody>{rows}</tbody>
        </table>}
    </div>
  );
  const cell = { padding: 12, borderBottom: '1px solid #EDF1F7', verticalAlign: 'middle' };
  const smallAction = { ...workspaceStyles.secondary, padding: '7px 10px', fontSize: 12 };

  if (loading && !workspace) return <div className="loading-screen"><Brand /><p>Loading your college workspace...</p></div>;
  if (!workspace) return <div className="access-screen"><div className="access-card"><AlertCircle size={32}/><h2>Workspace unavailable</h2><p>{error || 'We could not load your college information.'}</p><button className="sign-in-button" onClick={() => loadWorkspace()}>Try again</button><button className="forgot-link" onClick={signOutAndClearStudentDraft}>Sign out</button></div></div>;

  const college = workspace.college;
  const counts = workspace.counts || {};
  const currentSession = (workspace.sessions || []).find(s => s.is_current);

  async function saveProfile(e) {
    e.preventDefault();
    await callRpc('medrecord_college_admin_update_profile', {
      p_college_id: collegeId,
      p_name: form.name ?? college.name,
      p_legal_name: form.legal_name ?? college.legal_name ?? '',
      p_email: form.email ?? college.email ?? '',
      p_phone: form.phone ?? college.phone ?? '',
      p_address: form.address ?? college.address ?? '',
      p_website_url: form.website_url ?? college.website_url ?? '',
      p_rc_number: form.rc_number ?? college.rc_number ?? '',
      p_motto: form.motto ?? college.motto ?? '',
      p_about_text: form.about_text ?? college.about_text ?? '',
      p_provost_name: form.provost_name ?? college.provost_name ?? '',
      p_provost_message: form.provost_message ?? college.provost_message ?? ''
    }, 'College profile updated.');
  }

  async function saveSession(e) {
    e.preventDefault();
    if (editingId) return;
    await callRpc('medrecord_college_admin_create_session', {
      p_college_id: collegeId, p_name: form.name,
      p_starts_on: form.starts_on || null, p_ends_on: form.ends_on || null
    }, 'Academic session created.');
  }

  async function saveDepartment(e) {
    e.preventDefault();
    const args = editingId
      ? { p_college_id: collegeId, p_department_id: editingId, p_name: form.name, p_code: form.code, p_description: form.description ?? '', p_is_active: form.is_active }
      : { p_college_id: collegeId, p_name: form.name, p_code: form.code, p_description: form.description || '' };
    await callRpc(editingId ? 'medrecord_college_admin_update_department' : 'medrecord_college_admin_create_department', args, editingId ? 'Department updated.' : 'Department created.');
  }

  async function saveProgramme(e) {
    e.preventDefault();
    const args = editingId
      ? { p_college_id: collegeId, p_programme_id: editingId, p_department_id: form.department_id, p_name: form.name, p_code: form.code, p_award: form.award ?? '', p_duration_years: Number(form.duration_years || 2), p_is_active: form.is_active }
      : { p_college_id: collegeId, p_department_id: form.department_id, p_name: form.name, p_code: form.code, p_award: form.award || '', p_duration_years: Number(form.duration_years || 2) };
    await callRpc(editingId ? 'medrecord_college_admin_update_programme' : 'medrecord_college_admin_create_programme', args, editingId ? 'Programme updated.' : 'Programme created.');
  }

  const departmentName = id => workspace.departments.find(d => d.id === id)?.name || '—';
  const pageContent = () => {
    if (page === 'overview') return <>
      {heading('College dashboard', 'Your institution at a glance.', <button style={workspaceStyles.secondary} onClick={() => loadWorkspace()}><RefreshCw size={15}/> Refresh</button>)}
      <section style={{ ...workspaceStyles.card, background: 'linear-gradient(120deg,#123477,#1C55B5)', color: '#fff', marginBottom: 18 }}>
        <div style={{ fontSize: 11, letterSpacing: 1.2, opacity: .8, fontWeight: 800 }}>COLLEGE ADMINISTRATION</div>
        <h2 style={{ fontSize: 24, margin: '9px 0 5px' }}>{college.name}</h2>
        <p style={{ margin: 0, opacity: .82 }}>{currentSession ? `Current academic session: ${currentSession.name}` : 'No active academic session selected yet.'}</p>
      </section>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: 14, marginBottom: 18 }}>
        {[['Academic sessions', counts.sessions ?? 0, CalendarDays], ['Departments', counts.departments ?? 0, Building], ['Programmes', counts.programmes ?? 0, BookOpen], ['Active staff', counts.staff ?? 0, Users]].map(([label, value, Icon]) => <div key={label} style={workspaceStyles.card}><Icon color="#1746A2" size={21}/><div style={{ fontSize: 27, fontWeight: 800, marginTop: 12 }}>{value}</div><div style={{ color: '#718096', fontSize: 13 }}>{label}</div></div>)}
      </div>
      <div style={workspaceStyles.card}>
        <h3 style={{ marginTop: 0 }}>Institutional setup</h3>
        {[['College profile', !!college.name, 'profile'], ['Academic session', !!currentSession, 'sessions'], ['At least one department', (workspace.departments || []).length > 0, 'departments'], ['At least one programme', (workspace.programmes || []).length > 0, 'programmes']].map(([label, done, target]) => <button key={label} onClick={() => setPage(target)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 0', width: '100%', border: 0, borderBottom: '1px solid #EDF1F7', background: 'transparent', textAlign: 'left', cursor: 'pointer', color: '#263957' }}><CheckCircle2 color={done ? '#16A36A' : '#AAB5C5'} size={18}/><span style={{ flex: 1 }}>{label}</span><ArrowRight size={15}/></button>)}
      </div>
    </>;

    if (page === 'profile') return <>
      {heading('College profile', 'Maintain the official information for your institution.')}
      <form style={workspaceStyles.card} onSubmit={saveProfile}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(230px,1fr))', gap: '0 18px' }}>
          {field('name', 'College name *')}
          {field('legal_name', 'Legal name')}
          {field('email', 'Institution email', 'email')}
          {field('phone', 'Phone number')}
          {field('website_url', 'Website')}
          {field('rc_number', 'RC number')}
          {field('motto', 'Institution motto')}
          {field('provost_name', 'Provost / Rector name')}
        </div>
        {textarea('address', 'Address')}
        {textarea('about_text', 'About the institution')}
        {textarea('provost_message', 'Provost / Rector message')}
        <button style={workspaceStyles.button} disabled={saving}><Save size={15}/>{saving ? 'Saving...' : 'Save profile'}</button>
      </form>
    </>;

    if (page === 'sessions') return <>
      {heading('Academic sessions', 'Create sessions and choose the institution’s active session.', <button style={workspaceStyles.button} onClick={() => startForm({ name: '', starts_on: '', ends_on: '' })}><Plus size={15}/> New session</button>)}
      {form.name !== undefined && !editingId && <form style={{ ...workspaceStyles.card, marginBottom: 16 }} onSubmit={saveSession}>
        <h3 style={{ marginTop: 0 }}>Create academic session</h3>
        {field('name', 'Session name *', 'text', 'e.g. 2026/2027')}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(190px,1fr))', gap: 14 }}>{field('starts_on', 'Start date', 'date')}{field('ends_on', 'End date', 'date')}</div>
        <button style={workspaceStyles.button} disabled={saving}><Save size={15}/> Create session</button> <button type="button" style={workspaceStyles.secondary} onClick={() => setForm({})}>Cancel</button>
      </form>}
      <div style={workspaceStyles.card}>{table(['Session', 'Start date', 'End date', 'Status', 'Action'], (workspace.sessions || []).map(s => <tr key={s.id}><td style={cell}><strong>{s.name}</strong></td><td style={cell}>{s.starts_on || '—'}</td><td style={cell}>{s.ends_on || '—'}</td><td style={cell}>{s.is_current ? <span style={{ color: '#12845A', fontWeight: 700 }}>Active session</span> : 'Not active'}</td><td style={cell}>{!s.is_current && <button style={smallAction} disabled={saving} onClick={() => callRpc('medrecord_college_admin_set_current_session', { p_college_id: collegeId, p_session_id: s.id }, `${s.name} is now the active session.`)}>Make active</button>}</td></tr>), 'No academic sessions have been created yet.')}</div>
    </>;

    if (page === 'departments') return <>
      {heading('Departments', 'Organise your institution into academic departments.', <button style={workspaceStyles.button} onClick={() => startForm({ name: '', code: '', description: '', is_active: true })}><Plus size={15}/> Add department</button>)}
      {form.name !== undefined && <form style={{ ...workspaceStyles.card, marginBottom: 16 }} onSubmit={saveDepartment}>
        <h3 style={{ marginTop: 0 }}>{editingId ? 'Edit department' : 'New department'}</h3>
        {field('name', 'Department name *')}{field('code', 'Department code *', 'text', 'e.g. CHN')}
        {textarea('description', 'Description')}
        {editingId && <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 15 }}><input type="checkbox" checked={form.is_active !== false} onChange={e => setField('is_active', e.target.checked)}/> Department is active</label>}
        <button style={workspaceStyles.button} disabled={saving}><Save size={15}/> Save department</button> <button type="button" style={workspaceStyles.secondary} onClick={() => setForm({})}>Cancel</button>
      </form>}
      <div style={workspaceStyles.card}>{table(['Department', 'Code', 'Status', ''], (workspace.departments || []).map(d => <tr key={d.id}><td style={cell}><strong>{d.name}</strong><div style={{ color: '#718096', fontSize: 12 }}>{d.description || ''}</div></td><td style={cell}>{d.code}</td><td style={cell}>{d.is_active ? 'Active' : 'Inactive'}</td><td style={cell}><button style={smallAction} onClick={() => startForm({ ...d })}><Pencil size={13}/> Edit</button></td></tr>), 'No departments have been added yet.')}</div>
    </>;

    if (page === 'admissions') return <>
      {heading('Admissions management', 'Review applications submitted to your college.', <button style={workspaceStyles.secondary} onClick={() => { setAdmissionPageMode('list'); setSelectedAdmission(null); loadAdmissions(admissionOffset); }}><RefreshCw size={15}/> Refresh</button>)}
      {admissionPageMode === 'view' && selectedAdmission ? (
        <div style={workspaceStyles.card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <div><h3 style={{ margin: 0 }}>{[selectedAdmission.first_name, selectedAdmission.middle_name, selectedAdmission.last_name].filter(Boolean).join(' ')}</h3><div style={{ color: '#1746A2', fontWeight: 800, marginTop: 5 }}>{selectedAdmission.application_number}</div></div>
            <button type="button" style={workspaceStyles.secondary} onClick={() => setAdmissionPageMode('list')}>Back to applications</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(190px,1fr))', gap: 14, marginTop: 20 }}>
            {[
              ['Status', selectedAdmission.status], ['Email', selectedAdmission.email || '—'], ['Phone', selectedAdmission.phone || '—'],
              ['Date of birth', selectedAdmission.date_of_birth || '—'], ['Sex', selectedAdmission.sex || '—'], ['Address', selectedAdmission.address || '—'],
              ['Session', workspace.sessions?.find(x => x.id === selectedAdmission.session_id)?.name || '—'],
              ['Department', departmentName(selectedAdmission.department_id)],
              ['Programme', workspace.programmes?.find(x => x.id === selectedAdmission.programme_id)?.name || '—'],
              ['Submitted', selectedAdmission.submitted_at ? new Date(selectedAdmission.submitted_at).toLocaleString() : '—']
            ].map(([label, value]) => <div key={label}><div style={{ color: '#718096', fontSize: 12 }}>{label}</div><div style={{ fontWeight: 700, marginTop: 4, textTransform: label === 'Status' ? 'capitalize' : 'none' }}>{value}</div></div>)}
          </div>
          <div style={{ marginTop: 18, borderTop: '1px solid #E5EAF3', paddingTop: 16 }}>
            <h4 style={{ margin: '0 0 8px' }}>O’Level details</h4>
            <pre style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', background: '#F7F9FC', padding: 12, borderRadius: 8, fontSize: 12 }}>{JSON.stringify(selectedAdmission.olevel_details || {}, null, 2)}</pre>
            <label style={labelStyle}>Review note</label>
            <textarea style={{ ...inputStyle, minHeight: 85 }} value={admissionReviewNote} onChange={e => setAdmissionReviewNote(e.target.value)} placeholder="Optional note for this decision" />
            {['submitted','form_paid','under_review'].includes(selectedAdmission.status) ? <div style={{ display: 'flex', gap: 9, flexWrap: 'wrap', marginTop: 12 }}>
              <button type="button" style={workspaceStyles.button} disabled={saving} onClick={() => reviewAdmission('approved')}>Approve application</button>
              <button type="button" style={workspaceStyles.secondary} disabled={saving} onClick={() => reviewAdmission('rejected')}>Reject application</button>
            </div> : <p style={{ color: '#718096', fontSize: 13 }}>This application has already been reviewed. Only submitted, form-paid or under-review applications can be reviewed.</p>}
          </div>
        </div>
      ) : <>
        <div style={{ ...workspaceStyles.card, marginBottom: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 10 }}>
            <input style={inputStyle} value={admissionSearch} onChange={e => setAdmissionSearch(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') loadAdmissions(0); }} placeholder="Search applicant or application number"/>
            <select style={inputStyle} value={admissionStatusFilter} onChange={e => setAdmissionStatusFilter(e.target.value)}><option value="">All statuses</option>{['draft','submitted','form_paid','under_review','approved','rejected','admitted'].map(x => <option key={x} value={x}>{x.replace('_',' ')}</option>)}</select>
            <select style={inputStyle} value={admissionSessionFilter} onChange={e => setAdmissionSessionFilter(e.target.value)}><option value="">All sessions</option>{(workspace.sessions || []).map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
            <select style={inputStyle} value={admissionDepartmentFilter} onChange={e => setAdmissionDepartmentFilter(e.target.value)}><option value="">All departments</option>{(workspace.departments || []).map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
            <button type="button" style={workspaceStyles.button} disabled={admissionLoading} onClick={() => loadAdmissions(0)}><Filter size={15}/> Apply filters</button>
          </div>
        </div>
        <div style={workspaceStyles.card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}><h3 style={{ margin: 0 }}>Applications</h3><span style={{ color: '#718096', fontSize: 13 }}>{admissionTotal} application{admissionTotal === 1 ? '' : 's'}</span></div>
          {admissionLoading ? <div style={{ padding: 25, textAlign: 'center', color: '#718096' }}>Loading applications...</div> :
            table(['Applicant', 'Application number', 'Department', 'Session', 'Status', ''], admissions.map(a => <tr key={a.id}>
              <td style={cell}><strong>{[a.first_name, a.middle_name, a.last_name].filter(Boolean).join(' ')}</strong><div style={{ color: '#718096', fontSize: 12 }}>{a.email || a.phone}</div></td>
              <td style={cell}><strong>{a.application_number}</strong></td><td style={cell}>{departmentName(a.department_id)}</td>
              <td style={cell}>{workspace.sessions?.find(x => x.id === a.session_id)?.name || '—'}</td>
              <td style={{ ...cell, textTransform: 'capitalize' }}>{a.status?.replace('_',' ')}</td>
              <td style={cell}><button type="button" style={smallAction} onClick={() => openAdmission(a)}><Eye size={13}/> Review</button></td>
            </tr>), 'No applications found.')}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14, gap: 10 }}>
            <button type="button" style={smallAction} disabled={admissionOffset === 0 || admissionLoading} onClick={() => loadAdmissions(Math.max(0, admissionOffset-admissionPageSize))}>Previous</button>
            <span style={{ fontSize: 12, color: '#718096' }}>Showing {admissionTotal ? admissionOffset+1 : 0}–{Math.min(admissionOffset+admissionPageSize,admissionTotal)} of {admissionTotal}</span>
            <button type="button" style={smallAction} disabled={admissionOffset+admissionPageSize >= admissionTotal || admissionLoading} onClick={() => loadAdmissions(admissionOffset+admissionPageSize)}>Next</button>
          </div>
        </div>
      </>}
    </>;

    if (page === 'students') return <>
      {heading('Student management', 'Register students directly and manage your college student records.',
        <button style={workspaceStyles.button} onClick={startStudentRegistration}><UserPlus size={15}/> Register student</button>)}

      {studentMode === 'register' || studentMode === 'edit' ? (
        <form style={workspaceStyles.card} onSubmit={saveStudent}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <h3 style={{ margin: 0 }}>{studentMode === 'register' ? 'Register a student' : 'Edit student biodata'}</h3>
            <button type="button" style={smallAction} onClick={() => { setStudentMode('list'); setStudentForm({}); setDocumentFiles({ passport: null, olevel: null, other: [] }); clearStudentDraftLocally(studentDraftKey).catch(() => {}); }}> <X size={14}/> Close</button>
          </div>
          {studentMode === 'register' && <div style={{ padding: 12, borderRadius: 9, background: '#EEF4FF', color: '#23477F', fontSize: 13, marginBottom: 16 }}>
            This registration does not require an admission application. A matriculation number will be generated automatically.
          </div>}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: '0 16px' }}>
            <div style={fieldWrap}><label style={labelStyle}>First name *</label><input required style={inputStyle} value={studentForm.first_name || ''} onChange={e => setStudentField('first_name', e.target.value)}/></div>
            <div style={fieldWrap}><label style={labelStyle}>Middle name</label><input style={inputStyle} value={studentForm.middle_name || ''} onChange={e => setStudentField('middle_name', e.target.value)}/></div>
            <div style={fieldWrap}><label style={labelStyle}>Last name *</label><input required style={inputStyle} value={studentForm.last_name || ''} onChange={e => setStudentField('last_name', e.target.value)}/></div>
            <div style={fieldWrap}><label style={labelStyle}>Email address</label><input type="email" style={inputStyle} value={studentForm.email || ''} onChange={e => setStudentField('email', e.target.value)}/></div>
            <div style={fieldWrap}><label style={labelStyle}>Phone number</label><input style={inputStyle} value={studentForm.phone || ''} onChange={e => setStudentField('phone', e.target.value)}/></div>
            <div style={fieldWrap}><label style={labelStyle}>Date of birth</label><input type="date" style={inputStyle} value={studentForm.date_of_birth || ''} onChange={e => setStudentField('date_of_birth', e.target.value)}/></div>
            <div style={fieldWrap}><label style={labelStyle}>Sex</label><select style={inputStyle} value={studentForm.sex || ''} onChange={e => setStudentField('sex', e.target.value)}><option value="">Select sex</option><option value="Male">Male</option><option value="Female">Female</option></select></div>
          </div>
          <div style={fieldWrap}><label style={labelStyle}>Residential address</label><textarea rows={3} style={{ ...inputStyle, resize: 'vertical' }} value={studentForm.address || ''} onChange={e => setStudentField('address', e.target.value)} placeholder="Enter student's residential address"/></div>
          <div style={{ borderTop: '1px solid #E5EAF3', marginTop: 16, paddingTop: 16 }}>
            <h4 style={{ margin: '0 0 10px' }}>Student documents (optional)</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(210px,1fr))', gap: 12 }}>
              <div style={fieldWrap}><label style={labelStyle}>Passport photograph</label><input type="file" accept="image/jpeg,image/png,image/webp" style={inputStyle} onChange={e => { const files = e.currentTarget.files; setStudentDocumentFile('passport', files); e.currentTarget.value = ''; }}/><small style={{ color: '#718096' }}>{documentFiles.passport?.name || 'JPG, PNG or WebP · max 10 MB'}</small></div>
              <div style={fieldWrap}><label style={labelStyle}>O’Level document</label><input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" style={inputStyle} onChange={e => { const files = e.currentTarget.files; setStudentDocumentFile('olevel', files); e.currentTarget.value = ''; }}/><small style={{ color: '#718096' }}>{documentFiles.olevel?.name || 'Image or PDF · max 10 MB'}</small></div>
              <div style={fieldWrap}><label style={labelStyle}>Other supporting documents</label><input type="file" multiple accept="image/jpeg,image/png,image/webp,application/pdf" style={inputStyle} onChange={e => { const files = e.currentTarget.files; setStudentDocumentFile('other', files); e.currentTarget.value = ''; }}/><small style={{ color: '#718096' }}>{documentFiles.other?.length ? `${documentFiles.other.length} file(s) selected` : 'Multiple images or PDFs · max 10 MB each'}</small></div>
            </div>
            <small style={{ color: '#718096' }}>Files upload after the student record is saved. Existing documents are replaced only after the new file is registered successfully.</small>
          </div>
          {studentMode === 'register' && <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: '0 16px' }}>
              <div style={fieldWrap}><label style={labelStyle}>Academic session *</label><select required style={inputStyle} value={studentForm.session_id || ''} onChange={e => setStudentField('session_id', e.target.value)}><option value="">Choose session</option>{(workspace.sessions || []).map(x => <option key={x.id} value={x.id}>{x.name}{x.is_current ? ' (Current)' : ''}</option>)}</select></div>
              <div style={fieldWrap}><label style={labelStyle}>Department *</label><select required style={inputStyle} value={studentForm.department_id || ''} onChange={e => { setStudentField('department_id', e.target.value); setStudentField('programme_id', ''); }}><option value="">Choose department</option>{(workspace.departments || []).filter(x => x.is_active).map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select></div>
              <div style={fieldWrap}><label style={labelStyle}>Programme</label><select style={inputStyle} value={studentForm.programme_id || ''} onChange={e => setStudentField('programme_id', e.target.value)}><option value="">No programme selected</option>{(workspace.programmes || []).filter(x => x.is_active && x.department_id === studentForm.department_id).map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select></div>
              <div style={fieldWrap}><label style={labelStyle}>Current level *</label><select required style={inputStyle} value={studentForm.current_level || 1} onChange={e => setStudentField('current_level', Number(e.target.value))}>{[1,2,3,4,5,6].map(x => <option key={x} value={x}>Level {x}</option>)}</select></div>
            </div>
          </>}
          <div style={{ display: 'flex', gap: 9, flexWrap: 'wrap' }}>
            <button style={workspaceStyles.button} disabled={saving}><Save size={15}/>{saving ? 'Saving...' : studentMode === 'register' ? 'Register student' : 'Save changes'}</button>
            <button type="button" style={workspaceStyles.secondary} onClick={() => { setStudentMode('list'); setStudentForm({}); setDocumentFiles({ passport: null, olevel: null, other: [] }); clearStudentDraftLocally(studentDraftKey).catch(() => {}); }}>Cancel</button>
          </div>
        </form>
      ) : studentMode === 'view' && selectedStudent ? (
        <div style={workspaceStyles.card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div><h3 style={{ margin: 0 }}>{[selectedStudent.first_name, selectedStudent.middle_name, selectedStudent.last_name].filter(Boolean).join(' ')}</h3><div style={{ color: '#1746A2', fontWeight: 800, marginTop: 5 }}>{selectedStudent.matric_number}</div></div>
            <div style={{ display: 'flex', gap: 8 }}><button style={smallAction} onClick={() => setStudentMode('edit')}><Pencil size={13}/> Edit biodata</button><button style={smallAction} onClick={() => { setStudentMode('list'); setSelectedStudent(null); }}><X size={13}/> Close</button></div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 14, marginTop: 20 }}>
            {[
              ['Email', selectedStudent.email || '—'], ['Phone', selectedStudent.phone || '—'],
              ['Date of birth', selectedStudent.date_of_birth || '—'], ['Sex', selectedStudent.sex || '—'],
              ['Residential address', selectedStudent.address || '—'],
              ['Academic session', (workspace.sessions || []).find(x => x.id === selectedStudent.session_admitted_id)?.name || '—'],
              ['Department', departmentName(selectedStudent.department_id)],
              ['Programme', (workspace.programmes || []).find(x => x.id === selectedStudent.programme_id)?.name || '—'],
              ['Current level', `Level ${selectedStudent.current_level}`],
              ['Registration route', selectedStudent.admission_id ? 'Admission' : 'Direct registration'],
              ['Status', selectedStudent.status]
            ].map(([label, value]) => <div key={label}><div style={{ color: '#718096', fontSize: 12 }}>{label}</div><div style={{ fontWeight: 700, marginTop: 4 }}>{value}</div></div>)}
          </div>
          <div style={{ borderTop: '1px solid #E5EAF3', marginTop: 20, paddingTop: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}><h3 style={{ margin: 0 }}>Private student documents</h3><span style={{ color: '#718096', fontSize: 12 }}>College-restricted access</span></div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(190px,1fr))', gap: 10, marginTop: 12 }}>
              {[
                ['passport', 'Upload / replace passport'],
                ['olevel', 'Upload / replace O’Level document'],
                ['other', 'Add supporting documents']
              ].map(([type, title]) => <label key={type} style={{ ...fieldWrap, padding: 10, border: '1px solid #E5EAF3', borderRadius: 9 }}><span style={labelStyle}>{title}</span><input type="file" multiple={type === 'other'} accept={type === 'passport' ? 'image/jpeg,image/png,image/webp' : 'image/jpeg,image/png,image/webp,application/pdf'} disabled={documentBusy} onChange={e => { uploadFromStudentProfile(type, e.target.files); e.target.value = ''; }}/></label>)}
            </div>
            {documentBusy && <div style={{ color: '#718096', fontSize: 13, marginTop: 10 }}>Processing document...</div>}
            <div style={{ display: 'grid', gap: 8, marginTop: 14 }}>
              {studentDocuments.length === 0 ? <div style={{ color: '#718096', fontSize: 13 }}>No documents have been uploaded for this student.</div> : studentDocuments.map(doc => <div key={doc.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, padding: 10, border: '1px solid #E5EAF3', borderRadius: 8, flexWrap: 'wrap' }}><div><strong style={{ fontSize: 13 }}>{doc.file_name}</strong><div style={{ color: '#718096', fontSize: 11, textTransform: 'capitalize' }}>{doc.document_type} · {Math.max(1, Math.round(Number(doc.file_size || 0) / 1024))} KB</div></div><div style={{ display: 'flex', gap: 7 }}>{doc.signedUrl ? <a href={doc.signedUrl} target="_blank" rel="noreferrer" style={smallAction}>View</a> : <span style={{ color: '#A12B2B', fontSize: 12 }}>Link unavailable</span>}<button type="button" style={smallAction} disabled={documentBusy} onClick={() => deleteStudentDocument(doc)}><X size={13}/> Delete</button></div></div>)}
            </div>
          </div>
          <div style={{ borderTop: '1px solid #E5EAF3', marginTop: 20, paddingTop: 16, display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <label style={{ fontSize: 13, fontWeight: 700 }}>Change status</label>
            <select style={{ ...inputStyle, width: 190 }} value={selectedStudent.status} disabled={saving} onChange={e => changeStudentStatus(selectedStudent, e.target.value)}>
              {['active','deferred','withdrawn','graduated','suspended'].map(x => <option key={x} value={x}>{x[0].toUpperCase()+x.slice(1)}</option>)}
            </select>
          </div>
        </div>
      ) : <>
        <div style={{ ...workspaceStyles.card, marginBottom: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(190px,1fr))', gap: 10 }}>
            <input style={inputStyle} value={studentSearch} onChange={e => setStudentSearch(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') loadStudents(0); }} placeholder="Search name, matric number, email or phone"/>
            <select style={inputStyle} value={studentDepartmentFilter} onChange={e => setStudentDepartmentFilter(e.target.value)}><option value="">All departments</option>{(workspace.departments || []).map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
            <select style={inputStyle} value={studentStatusFilter} onChange={e => setStudentStatusFilter(e.target.value)}><option value="">All statuses</option>{['active','deferred','withdrawn','graduated','suspended'].map(x => <option key={x} value={x}>{x[0].toUpperCase()+x.slice(1)}</option>)}</select>
            <button style={workspaceStyles.button} onClick={() => loadStudents(0)} disabled={studentLoading}><Filter size={15}/> Apply filters</button>
          </div>
        </div>
        <div style={workspaceStyles.card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 10 }}><h3 style={{ margin: 0 }}>Student directory</h3><span style={{ color: '#718096', fontSize: 13 }}>{studentTotal} student{studentTotal === 1 ? '' : 's'}</span></div>
          {studentLoading ? <div style={{ padding: 28, textAlign: 'center', color: '#718096' }}>Loading student records...</div> :
            table(['Student', 'Matric number', 'Department', 'Level', 'Status', ''], students.map(st => <tr key={st.id}>
              <td style={cell}><strong>{[st.first_name, st.middle_name, st.last_name].filter(Boolean).join(' ')}</strong><div style={{ color: '#718096', fontSize: 12 }}>{st.email || st.phone || ''}</div></td>
              <td style={cell}><strong>{st.matric_number}</strong></td>
              <td style={cell}>{departmentName(st.department_id)}</td>
              <td style={cell}>Level {st.current_level}</td>
              <td style={cell}><span style={{ textTransform: 'capitalize' }}>{st.status}</span></td>
              <td style={cell}><button style={smallAction} onClick={() => openStudent(st)}><Eye size={13}/> View</button></td>
            </tr>), 'No students found. Register a student to get started.')}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14, gap: 10 }}>
            <button style={smallAction} disabled={studentOffset === 0 || studentLoading} onClick={() => loadStudents(Math.max(0, studentOffset-studentPageSize))}>Previous</button>
            <span style={{ fontSize: 12, color: '#718096' }}>Showing {studentTotal ? studentOffset+1 : 0}–{Math.min(studentOffset+studentPageSize,studentTotal)} of {studentTotal}</span>
            <button style={smallAction} disabled={studentOffset+studentPageSize >= studentTotal || studentLoading} onClick={() => loadStudents(studentOffset+studentPageSize)}>Next</button>
          </div>
        </div>
      </>}
    </>;

    if (page === 'finance') return <FinancePage collegeId={collegeId} sessions={workspace.sessions || []} currentSession={currentSession} />;

    if (page === 'settings') return <>
      {heading('College settings', 'Configure the bank account used for college settlements.')}
      <section style={{ ...workspaceStyles.card, marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}><CreditCard color="#1746A2" size={22}/><h3 style={{ margin: 0 }}>Payment account</h3></div>
        <p style={{ color: '#718096', fontSize: 13, lineHeight: 1.6, marginTop: 5 }}>Register your college’s Nigerian bank account for Paystack settlements. Your account number is sent securely for verification and is not saved in this page’s local form state after successful registration.</p>
        <div style={fieldWrap}>
          <label style={labelStyle}>Bank</label>
          <select style={inputStyle} value={bankCode} onChange={e => { setBankCode(e.target.value); setVerifiedAccount(null); }} disabled={bankLoading || paymentBusy}>
            <option value="">{bankLoading ? 'Loading Nigerian banks…' : 'Select your bank'}</option>
            {bankList.map((bank, i) => <option key={`${bank.code}-${i}`} value={String(bank.code)}>{bank.name}</option>)}
          </select>
          {bankLoading && <span style={{ color: '#718096', fontSize: 12 }}>Retrieving bank list…</span>}
          {!bankLoading && bankList.length === 0 && <button type="button" style={{ ...workspaceStyles.secondary, alignSelf: 'start' }} onClick={loadNigerianBanks}>Retry bank list</button>}
        </div>
        <div style={fieldWrap}>
          <label style={labelStyle}>10-digit bank account number</label>
          <input style={inputStyle} inputMode="numeric" autoComplete="off" maxLength={10} value={accountNumber} disabled={paymentBusy} placeholder="Enter account number" onChange={e => { setAccountNumber(e.target.value.replace(/\D/g, '').slice(0, 10)); setVerifiedAccount(null); }}/>
        </div>
        <button type="button" style={workspaceStyles.button} disabled={paymentBusy || bankLoading || !bankCode || accountNumber.length !== 10} onClick={verifySettlementAccount}>{paymentBusy ? 'Please wait…' : 'Verify bank account'}</button>
        {verifiedAccount && <div style={{ marginTop: 18, padding: 15, borderRadius: 10, border: '1px solid #B8E4CD', background: '#F0FBF5' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#176B45', fontWeight: 800 }}><CheckCircle size={18}/> Account verified</div>
          <div style={{ marginTop: 10, fontSize: 13, color: '#344563' }}>Account name</div><div style={{ fontWeight: 800, marginTop: 3 }}>{verifiedAccount.account_name}</div>
          <div style={{ marginTop: 8, fontSize: 13, color: '#344563' }}>Account number ending</div><div style={{ fontWeight: 700 }}>•••• {accountNumber.slice(-4)}</div>
          <button type="button" style={{ ...workspaceStyles.button, marginTop: 14 }} disabled={paymentBusy} onClick={registerSettlementAccount}>{paymentBusy ? 'Registering…' : 'Confirm and register settlement account'}</button>
        </div>}
      </section>
      <section style={workspaceStyles.card}>
        <h3 style={{ marginTop: 0 }}>Important</h3>
        <ul style={{ color: '#5D6B82', fontSize: 13, lineHeight: 1.8, paddingLeft: 20, marginBottom: 0 }}>
          <li>Use an account belonging to the college or its authorised institution.</li>
          <li>Confirm that the verified account name is correct before registration.</li>
          <li>MedRecord’s current platform commission setting is applied automatically.</li>
          <li>If registration reports that it is already in progress or pending, contact platform support before trying again. Do not repeatedly submit the request.</li>
        </ul>
      </section>
    </>;

    return <>
      {heading('Programmes', 'Create and manage programmes under your departments.', <button style={workspaceStyles.button} onClick={() => startForm({ department_id: workspace.departments?.[0]?.id || '', name: '', code: '', award: '', duration_years: 2 })}><Plus size={15}/> Add programme</button>)}
      {form.name !== undefined && <form style={{ ...workspaceStyles.card, marginBottom: 16 }} onSubmit={saveProgramme}>
        <h3 style={{ marginTop: 0 }}>{editingId ? 'Edit programme' : 'New programme'}</h3>
        <div style={fieldWrap}><label style={labelStyle}>Department *</label><select style={inputStyle} value={form.department_id || ''} onChange={e => setField('department_id', e.target.value)} required><option value="">Choose department</option>{workspace.departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select></div>
        {field('name', 'Programme name *')}{field('code', 'Programme code *')}{field('award', 'Award / qualification', 'text', 'e.g. ND, HND, Diploma')}
        {field('duration_years', 'Duration (years)', 'number')}
        {editingId && <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 15 }}><input type="checkbox" checked={form.is_active !== false} onChange={e => setField('is_active', e.target.checked)}/> Programme is active</label>}
        <button style={workspaceStyles.button} disabled={saving}><Save size={15}/> Save programme</button> <button type="button" style={workspaceStyles.secondary} onClick={() => setForm({})}>Cancel</button>
      </form>}
      <div style={workspaceStyles.card}>{table(['Programme', 'Code', 'Department', 'Duration', 'Status', ''], (workspace.programmes || []).map(pr => <tr key={pr.id}><td style={cell}><strong>{pr.name}</strong><div style={{ color: '#718096', fontSize: 12 }}>{pr.award || ''}</div></td><td style={cell}>{pr.code}</td><td style={cell}>{departmentName(pr.department_id)}</td><td style={cell}>{pr.duration_years} years</td><td style={cell}>{pr.is_active ? 'Active' : 'Inactive'}</td><td style={cell}><button style={smallAction} onClick={() => startForm({ ...pr })}><Pencil size={13}/> Edit</button></td></tr>), 'No programmes have been added yet.')}</div>
    </>;
  };

  return <div style={workspaceStyles.shell}>
    <aside className="medrecord-college-sidebar" style={workspaceStyles.side}>
      <Brand />
      <div style={{ margin: '28px 0 8px', fontSize: 10, letterSpacing: 1.3, color: '#9FB4DE', fontWeight: 800 }}>COLLEGE WORKSPACE</div>
      {navItems.map(item => { const Icon = item.icon; return <button key={item.id} onClick={() => { setPage(item.id); setForm({}); setError(''); setNotice(''); }} style={{ ...workspaceStyles.nav, background: page === item.id ? '#fff' : 'transparent', color: page === item.id ? '#123477' : '#DCE7FF' }}><Icon size={17}/>{item.label}</button>; })}
      <div style={{ marginTop: 'auto', paddingTop: 20, borderTop: '1px solid rgba(255,255,255,.18)' }}>
        <div style={{ fontWeight: 700, fontSize: 13 }}>{college.name}</div><div style={{ color: '#B7C8E8', fontSize: 11, marginTop: 4, overflowWrap: 'anywhere' }}>{email}</div>
        <button onClick={signOutAndClearStudentDraft} style={{ ...workspaceStyles.nav, marginTop: 14, background: 'rgba(255,255,255,.1)' }}><LogOut size={16}/> Sign out</button>
      </div>
    </aside>
    <main style={workspaceStyles.main}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, gap: 12 }}>
        <div><div style={{ color: '#718096', fontSize: 11, fontWeight: 800, letterSpacing: 1 }}>MEDRECORD / COLLEGE ADMINISTRATION</div><div style={{ fontWeight: 750, marginTop: 4 }}>{college.name}</div></div>
        <span style={{ background: '#E6F7EF', color: '#12845A', borderRadius: 20, padding: '7px 11px', fontSize: 12, fontWeight: 750 }}>Administrator access active</span>
      </div>
      {error && <div style={{ padding: 13, borderRadius: 9, background: '#FFF0F0', color: '#A12B2B', marginBottom: 15, fontSize: 13 }}>{error}</div>}
      {notice && <div style={{ padding: 13, borderRadius: 9, background: '#EAF8F0', color: '#176B45', marginBottom: 15, fontSize: 13 }}>{notice}</div>}
      {pageContent()}
      <div style={{ marginTop: 28, color: '#91A0B5', fontSize: 11 }}>MedRecord · Institutional administration</div>
    </main>
    <style>{`@media(max-width:760px){.medrecord-college-sidebar{width:auto!important;flex-direction:row!important;align-items:center;overflow-x:auto;padding:10px!important;gap:6px!important}.medrecord-college-sidebar .brand-lockup{min-width:150px}.medrecord-college-sidebar>div[style*="margin: 28px"]{display:none}.medrecord-college-sidebar button{white-space:nowrap;width:auto!important}.medrecord-college-sidebar>div[style*="margin-top: auto"]{margin-top:0!important;margin-left:auto;min-width:150px}.medrecord-college-sidebar>div[style*="margin-top: auto"]>div{display:none}.medrecord-college-sidebar>div[style*="margin-top: auto"] button{margin-top:0!important}.medrecord-college-sidebar button{font-size:12px!important;padding:9px!important}}`}</style>
  </div>;
}


export default function App() {
  const [session, setSession] = useState(null);
  const [checking, setChecking] = useState(true);
  const [adminState, setAdminState] = useState('checking');
  const [adminError, setAdminError] = useState('');
  const [collegeAdminAccess, setCollegeAdminAccess] = useState(false);
  const [collegeId, setCollegeId] = useState(null);
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [applicationMode, setApplicationMode] = useState(false);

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
      } else if (data === true) {
        setCollegeId(null);
        setCollegeAdminAccess(false);
        setAdminState('yes');
      } else {
        const { data: membership, error: membershipError } = await supabase
          .from('college_memberships')
          .select('college_id')
          .eq('user_id', currentSession.user.id)
          .eq('role', 'college_admin')
          .eq('is_active', true)
          .limit(1)
          .maybeSingle();

        if (!mounted) return;
        if (!membershipError && membership) {
          setCollegeId(membership.college_id);
          setCollegeAdminAccess(true);
          setAdminState('college_admin');
        } else {
          setCollegeId(null);
          setCollegeAdminAccess(false);
          setAdminState('no');
        }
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

  if (applicationMode) {
    return <PublicCollegeApplication onBack={() => setApplicationMode(false)} />;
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
    return <Login
      onApply={() => setApplicationMode(true)}
      onLogin={newSession => {
        setSession(newSession);
        setChecking(true);
        setAdminState('checking');
      }}
    />;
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

  if (adminState === 'college_admin' && collegeAdminAccess && collegeId) {
    return <CollegeAdminWorkspace collegeId={collegeId} email={session.user.email} onSignOut={handleSignOut} />;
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

// test

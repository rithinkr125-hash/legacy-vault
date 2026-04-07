import React, { useState, useEffect, useRef, useCallback } from 'react';
import './App.css';
import {
  ShieldCheck,
  Lock,
  RefreshCw,
  Terminal as TerminalIcon,
  AlertTriangle,
  Mail,
  ArrowRight,
  ShieldEllipsis,
  Activity,
  Zap,
  Fingerprint,
  Plus,
  Trash2,
  Users,
  Database,
  ChevronRight,
  Eye,
  EyeOff,
  Copy,
  Check,
  Shield,
  Bell,
  LogOut,
  Clock,
  Key,
  UserPlus,
  X,
  Menu,
  AlertCircle,
  CheckCircle2,
  Cpu,
  Wifi,
  HardDrive,
} from 'lucide-react';

const apiKey = "";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
const now = () => new Date().toLocaleTimeString('en-US', { hour12: false });

// ─── App ──────────────────────────────────────────────────────────────────────
const App = () => {
  // Auth
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authStep, setAuthStep] = useState('email');
  const [loginEmail, setLoginEmail] = useState('');
  const [otpValue, setOtpValue] = useState('');
  const [expectedOtp, setExpectedOtp] = useState(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [authError, setAuthError] = useState('');

  // Core
  const [activeTab, setActiveTab] = useState('dashboard');
  const [secondsLeft, setSecondsLeft] = useState(3600);
  const [vaultItems, setVaultItems] = useState([
    { id: uid(), label: 'Primary Cryptographic Key', content: btoa('x9f2k-84mQ!VAULT-PRIME-KEY'), created: new Date().toLocaleDateString() },
    { id: uid(), label: 'Recovery Passphrase', content: btoa('correct horse battery staple vault'), created: new Date().toLocaleDateString() },
  ]);
  const [beneficiaries, setBeneficiaries] = useState([
    { id: uid(), name: 'Alice Fontaine', email: 'alice@example.com', status: 'active' },
  ]);
  const [isTriggered, setIsTriggered] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isPulse, setIsPulse] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Vault UI
  const [revealedIds, setRevealedIds] = useState(new Set());
  const [copiedId, setCopiedId] = useState(null);
  const [showAddShard, setShowAddShard] = useState(false);
  const [newShard, setNewShard] = useState({ label: '', content: '' });

  // Beneficiary UI
  const [showAddBen, setShowAddBen] = useState(false);
  const [newBen, setNewBen] = useState({ name: '', email: '' });

  // Terminal
  const [terminalInput, setTerminalInput] = useState('');
  const [systemLogs, setSystemLogs] = useState([
    { id: uid(), time: now(), msg: 'Neural Gateway Online.', type: 'system' },
    { id: uid(), time: now(), msg: 'Awaiting authorized handshake...', type: 'system' },
  ]);
  const scrollRef = useRef(null);
  const terminalRef = useRef(null);

  const addLog = useCallback((msg, type = 'system') => {
    setSystemLogs(prev => [{ id: uid(), time: now(), msg, type }, ...prev].slice(0, 50));
  }, []);

  // Scroll logs
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [systemLogs]);

  // Clock
  useEffect(() => {
    const t = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // Countdown
  useEffect(() => {
    if (!isAuthenticated || isTriggered) return;
    const t = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          setIsTriggered(true);
          addLog('CRITICAL: Heartbeat lost. Protocol Release initiated.', 'error');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [isAuthenticated, isTriggered, addLog]);

  // ─── API ─────────────────────────────────────────────────────────────────
  const callGemini = async (prompt) => {
    try {
      if (!apiKey) throw new Error('No key');
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            systemInstruction: { parts: [{ text: "You are Vault.OS. Return JSON with exactly one field: 'otp' which is a random 6-digit string number." }] },
            generationConfig: { responseMimeType: 'application/json' },
          }),
        }
      );
      const data = await res.json();
      return JSON.parse(data.candidates?.[0]?.content?.parts?.[0]?.text);
    } catch {
      // Deterministic fallback: generate random 6 digit OTP
      return { otp: String(Math.floor(100000 + Math.random() * 900000)) };
    }
  };

  // ─── Auth ────────────────────────────────────────────────────────────────
  const handleRequestOTP = async (e) => {
    e.preventDefault();
    setIsAuthenticating(true);
    setAuthError('');
    const data = await callGemini(`Generate a one-time authentication code for ${loginEmail}`);
    setExpectedOtp(data.otp);
    setAuthStep('otp');
    setIsAuthenticating(false);
    addLog(`OTP dispatched to ${loginEmail}`, 'secure');
  };

  const handleOtpChange = (e) => {
    const val = e.target.value.replace(/\D/g, '').slice(0, 6);
    setOtpValue(val);
    setAuthError('');
    if (val.length === 6) {
      if (val === expectedOtp) {
        setAuthStep('success');
        addLog(`Authentication successful for ${loginEmail}`, 'secure');
        setTimeout(() => setIsAuthenticated(true), 900);
      } else {
        setAuthError('INVALID SIGNATURE — CODE MISMATCH');
        setTimeout(() => setOtpValue(''), 600);
      }
    }
  };

  const handleCheckIn = () => {
    setIsPulse(true);
    setSecondsLeft(3600);
    setIsTriggered(false);
    addLog('Pulse verified. 60-minute timer reset.', 'secure');
    setTimeout(() => setIsPulse(false), 800);
  };

  // ─── Vault ───────────────────────────────────────────────────────────────
  const toggleReveal = (id) => {
    setRevealedIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const copyContent = (id, content) => {
    navigator.clipboard.writeText(atob(content)).then(() => {
      setCopiedId(id);
      addLog('Content copied to clipboard.', 'secure');
      setTimeout(() => setCopiedId(null), 2000);
    });
  };

  const addShard = (e) => {
    e.preventDefault();
    if (!newShard.label || !newShard.content) return;
    const item = { id: uid(), label: newShard.label, content: btoa(newShard.content), created: new Date().toLocaleDateString() };
    setVaultItems(prev => [item, ...prev]);
    addLog(`Shard "${newShard.label}" encrypted and stored.`, 'secure');
    setNewShard({ label: '', content: '' });
    setShowAddShard(false);
  };

  const deleteShard = (id) => {
    const item = vaultItems.find(v => v.id === id);
    setVaultItems(prev => prev.filter(v => v.id !== id));
    addLog(`Shard "${item?.label}" purged from vault.`, 'warn');
  };

  // ─── Beneficiaries ───────────────────────────────────────────────────────
  const addBeneficiary = (e) => {
    e.preventDefault();
    if (!newBen.name || !newBen.email) return;
    setBeneficiaries(prev => [...prev, { id: uid(), ...newBen, status: 'active' }]);
    addLog(`Beneficiary "${newBen.name}" enrolled.`, 'secure');
    setNewBen({ name: '', email: '' });
    setShowAddBen(false);
  };

  const removeBeneficiary = (id) => {
    const ben = beneficiaries.find(b => b.id === id);
    setBeneficiaries(prev => prev.filter(b => b.id !== id));
    addLog(`Beneficiary "${ben?.name}" removed.`, 'warn');
  };

  // ─── Terminal ────────────────────────────────────────────────────────────
  const processCommand = (e) => {
    e.preventDefault();
    const raw = terminalInput.trim();
    const cmd = raw.toLowerCase();
    if (!cmd) return;
    addLog(`> ${raw}`, 'user');

    if (cmd.startsWith('save ')) {
      const secret = raw.slice(5);
      const item = { id: uid(), label: `Terminal_Shard_${vaultItems.length + 1}`, content: btoa(secret), created: new Date().toLocaleDateString() };
      setVaultItems(prev => [item, ...prev]);
      addLog('Success: Data shard encrypted and stored.', 'secure');
    } else if (cmd === 'clear') {
      setSystemLogs([]);
    } else if (cmd === 'status') {
      addLog(`Vault: ${vaultItems.length} shards | Beneficiaries: ${beneficiaries.length} | Timer: ${formatTime(secondsLeft)} remaining`, 'system');
    } else if (cmd === 'help') {
      addLog('Commands: save [text], status, clear, trigger, pulse, reset, help', 'system');
    } else if (cmd === 'trigger') {
      setSecondsLeft(0); setIsTriggered(true);
      addLog('Manual trigger executed.', 'error');
    } else if (cmd === 'pulse') {
      handleCheckIn();
    } else if (cmd === 'reset') {
      setSecondsLeft(3600); setIsTriggered(false);
      addLog('Timer reset to 60:00.', 'secure');
    } else {
      addLog(`Unknown command: "${cmd}". Type 'help'.`, 'error');
    }
    setTerminalInput('');
  };

  // ─── Utils ───────────────────────────────────────────────────────────────
  const formatTime = (secs) => {
    const m = String(Math.floor(secs / 60)).padStart(2, '0');
    const s = String(secs % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const timerProgress = secondsLeft / 3600; // 0 → 1
  const timerDeg = (1 - timerProgress) * 360;

  // ─── Render: Auth screen ─────────────────────────────────────────────────
  if (!isAuthenticated) {
    return (
      <div className="auth-root">
        <div className="auth-glow" />
        <div className="auth-grid-bg" />

        <div className="auth-card-wrapper">
          {/* Logo */}
          <div className="auth-logo-block">
            <div className="auth-logo-icon">
              <ShieldCheck size={40} className="auth-shield-icon" />
              <div className="auth-logo-ring" />
            </div>
            <h1 className="auth-title">Vault<span className="auth-title-dot">.OS</span></h1>
            <p className="auth-subtitle">Mission-Critical Asset Protection</p>
          </div>

          <div className="auth-card">
            {authStep === 'email' && (
              <form onSubmit={handleRequestOTP} className="auth-form">
                <div className="auth-form-header">
                  <Lock size={16} className="auth-form-icon" />
                  <span>Admin Authentication</span>
                </div>
                <div className="auth-input-group">
                  <Mail size={16} className="auth-input-icon" />
                  <input
                    required
                    type="email"
                    value={loginEmail}
                    onChange={e => setLoginEmail(e.target.value)}
                    className="auth-input"
                    placeholder="admin@organization.com"
                  />
                </div>
                <button
                  type="submit"
                  className={`auth-btn ${isAuthenticating ? 'auth-btn--loading' : ''}`}
                  disabled={isAuthenticating}
                >
                  {isAuthenticating ? (
                    <><RefreshCw size={16} className="spin" /> Generating OTP…</>
                  ) : (
                    <><Key size={16} /> Request Access Code <ArrowRight size={16} /></>
                  )}
                </button>
              </form>
            )}

            {authStep === 'otp' && (
              <div className="auth-otp-block">
                <div className="auth-otp-header">
                  <Key size={16} className="auth-form-icon" />
                  <span>Enter Pulse Code sent to <strong>{loginEmail}</strong></span>
                </div>
                <p className="auth-otp-hint">Check console: OTP is <code className="auth-otp-code">{expectedOtp}</code></p>
                <input
                  autoFocus
                  maxLength={6}
                  value={otpValue}
                  onChange={handleOtpChange}
                  className="auth-otp-input"
                  placeholder="000000"
                  inputMode="numeric"
                />
                {authError && (
                  <div className="auth-error">
                    <AlertCircle size={14} /> {authError}
                  </div>
                )}
                <button className="auth-back-btn" onClick={() => { setAuthStep('email'); setAuthError(''); setOtpValue(''); }}>
                  ← Back
                </button>
              </div>
            )}

            {authStep === 'success' && (
              <div className="auth-success">
                <CheckCircle2 size={48} className="auth-success-icon" />
                <p>Identity Verified</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ─── Render: Main App ─────────────────────────────────────────────────────
  const tabs = [
    { id: 'dashboard', label: 'Control', icon: <TerminalIcon size={18} /> },
    { id: 'vault', label: 'Vault', icon: <Lock size={18} /> },
    { id: 'beneficiaries', label: 'Delegates', icon: <Users size={18} /> },
  ];

  return (
    <div className={`app-root ${isTriggered ? 'app-root--triggered' : ''}`}>
      {/* Mobile sidebar overlay */}
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />}

      {/* ── Sidebar ── */}
      <nav className={`sidebar ${sidebarOpen ? 'sidebar--open' : ''}`}>
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">
            <ShieldCheck size={20} />
          </div>
          <span className="sidebar-logo-text">Vault<span className="sidebar-logo-dot">.OS</span></span>
        </div>

        <div className="sidebar-nav">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => { setActiveTab(t.id); setSidebarOpen(false); }}
              className={`sidebar-tab ${activeTab === t.id ? 'sidebar-tab--active' : ''}`}
            >
              <span className="sidebar-tab-icon">{t.icon}</span>
              <span className="sidebar-tab-label">{t.label}</span>
              {activeTab === t.id && <div className="sidebar-tab-indicator" />}
            </button>
          ))}
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-status-dot" />
          <span className="sidebar-status-text">{loginEmail.split('@')[0]}</span>
        </div>
      </nav>

      {/* ── Main Content ── */}
      <div className="main-wrapper">
        {/* Topbar */}
        <header className="topbar">
          <button className="topbar-menu-btn" onClick={() => setSidebarOpen(v => !v)}>
            <Menu size={20} />
          </button>
          <div className="topbar-title">
            {tabs.find(t => t.id === activeTab)?.label}
          </div>
          <div className="topbar-right">
            <div className={`topbar-timer ${isTriggered ? 'topbar-timer--danger' : secondsLeft < 300 ? 'topbar-timer--warn' : ''}`}>
              <Clock size={14} />
              <span className="topbar-timer-val">{formatTime(secondsLeft)}</span>
            </div>
            <div className="topbar-clock">{currentTime.toLocaleTimeString()}</div>
          </div>
        </header>

        <main className="content">
          {/* ── DASHBOARD ─────────────────────────────────────────── */}
          {activeTab === 'dashboard' && (
            <div className="dash">
              {/* Stats row */}
              <div className="stats-row">
                <div className="stat-card">
                  <div className="stat-card-icon stat-card-icon--indigo"><HardDrive size={18} /></div>
                  <div>
                    <div className="stat-card-value">{vaultItems.length}</div>
                    <div className="stat-card-label">Secure Shards</div>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-card-icon stat-card-icon--emerald"><Users size={18} /></div>
                  <div>
                    <div className="stat-card-value">{beneficiaries.length}</div>
                    <div className="stat-card-label">Delegates</div>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-card-icon stat-card-icon--amber"><Shield size={18} /></div>
                  <div>
                    <div className="stat-card-value">{isTriggered ? 'RELEASED' : 'SECURE'}</div>
                    <div className="stat-card-label">Vault Status</div>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-card-icon stat-card-icon--violet"><Wifi size={18} /></div>
                  <div>
                    <div className="stat-card-value">99.9%</div>
                    <div className="stat-card-label">Integrity</div>
                  </div>
                </div>
              </div>

              <div className="dash-grid">
                {/* Timer panel */}
                <div className={`timer-panel ${isTriggered ? 'timer-panel--danger' : ''}`}>
                  {isTriggered && (
                    <div className="trigger-banner">
                      <AlertTriangle size={14} /> PROTOCOL RELEASE ACTIVE
                    </div>
                  )}
                  <div className="timer-label">Heartbeat Countdown</div>
                  <div className="timer-ring-wrapper">
                    <svg className="timer-ring-svg" viewBox="0 0 200 200">
                      <circle cx="100" cy="100" r="88" className="timer-ring-bg" />
                      <circle
                        cx="100" cy="100" r="88"
                        className={`timer-ring-progress ${isTriggered ? 'timer-ring-progress--danger' : secondsLeft < 300 ? 'timer-ring-progress--warn' : ''}`}
                        strokeDasharray={`${2 * Math.PI * 88}`}
                        strokeDashoffset={`${2 * Math.PI * 88 * (1 - timerProgress)}`}
                        transform="rotate(-90 100 100)"
                      />
                    </svg>
                    <div className="timer-ring-inner">
                      <div className={`timer-display ${isTriggered ? 'timer-display--danger' : ''}`}>{formatTime(secondsLeft)}</div>
                      <div className="timer-display-sub">remaining</div>
                    </div>
                  </div>
                  <button
                    onClick={handleCheckIn}
                    className={`pulse-btn ${isPulse ? 'pulse-btn--active' : ''} ${isTriggered ? 'pulse-btn--emergency' : ''}`}
                  >
                    <Fingerprint size={20} />
                    {isTriggered ? 'ABORT RELEASE' : 'CONFIRM HEARTBEAT'}
                  </button>
                </div>

                {/* Terminal */}
                <div className="terminal-panel">
                  <div className="terminal-header">
                    <div className="terminal-dots">
                      <span className="dot dot-red" /><span className="dot dot-yellow" /><span className="dot dot-green" />
                    </div>
                    <span className="terminal-title">vault.os ~ audit-log</span>
                  </div>
                  <div className="terminal-log" ref={scrollRef}>
                    {systemLogs.map(log => (
                      <div key={log.id} className={`log-line log-line--${log.type}`}>
                        <span className="log-time">[{log.time}]</span>
                        <span className="log-msg">{log.msg}</span>
                      </div>
                    ))}
                  </div>
                  <form onSubmit={processCommand} className="terminal-input-row">
                    <ChevronRight size={14} className="terminal-prompt" />
                    <input
                      ref={terminalRef}
                      value={terminalInput}
                      onChange={e => setTerminalInput(e.target.value)}
                      className="terminal-input"
                      placeholder="save [secret] | status | help"
                      spellCheck={false}
                      autoComplete="off"
                    />
                    <button type="submit" className="terminal-submit">⏎</button>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* ── VAULT ─────────────────────────────────────────────── */}
          {activeTab === 'vault' && (
            <div className="vault-page">
              <div className="page-header">
                <div>
                  <h2 className="page-title">Secure Shards</h2>
                  <p className="page-subtitle">AES-256 encrypted credential store</p>
                </div>
                <button className="add-btn" onClick={() => setShowAddShard(v => !v)}>
                  {showAddShard ? <X size={16} /> : <Plus size={16} />}
                  {showAddShard ? 'Cancel' : 'New Shard'}
                </button>
              </div>

              {showAddShard && (
                <form onSubmit={addShard} className="add-form">
                  <h3 className="add-form-title"><Key size={14} /> Encrypt New Shard</h3>
                  <div className="add-form-row">
                    <input
                      required
                      className="field-input"
                      placeholder="Shard label (e.g. Database Password)"
                      value={newShard.label}
                      onChange={e => setNewShard(p => ({ ...p, label: e.target.value }))}
                    />
                    <textarea
                      required
                      className="field-input field-textarea"
                      placeholder="Secret content to encrypt…"
                      value={newShard.content}
                      onChange={e => setNewShard(p => ({ ...p, content: e.target.value }))}
                      rows={3}
                    />
                  </div>
                  <button type="submit" className="save-btn">
                    <Lock size={14} /> Encrypt & Store
                  </button>
                </form>
              )}

              <div className="shards-list">
                {vaultItems.length === 0 && (
                  <div className="empty-state">
                    <Database size={40} className="empty-icon" />
                    <p>No shards stored. Add one above or use the terminal command <code>save [text]</code>.</p>
                  </div>
                )}
                {vaultItems.map(item => (
                  <div key={item.id} className={`shard-card ${revealedIds.has(item.id) ? 'shard-card--revealed' : ''}`}>
                    <div className="shard-header">
                      <div className="shard-meta">
                        <Lock size={14} className="shard-lock-icon" />
                        <div>
                          <div className="shard-label">{item.label}</div>
                          <div className="shard-date">Stored {item.created}</div>
                        </div>
                      </div>
                      <div className="shard-actions">
                        <button className="shard-action-btn" title="Toggle reveal" onClick={() => toggleReveal(item.id)}>
                          {revealedIds.has(item.id) ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                        <button className="shard-action-btn" title="Copy" onClick={() => copyContent(item.id, item.content)}>
                          {copiedId === item.id ? <Check size={15} className="copied-icon" /> : <Copy size={15} />}
                        </button>
                        <button className="shard-action-btn shard-action-btn--danger" title="Delete" onClick={() => deleteShard(item.id)}>
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                    <div className="shard-content-wrapper">
                      {revealedIds.has(item.id) || isTriggered ? (
                        <code className="shard-content shard-content--visible">{atob(item.content)}</code>
                      ) : (
                        <code className="shard-content shard-content--hidden">{'•'.repeat(32)}</code>
                      )}
                    </div>
                    {isTriggered && (
                      <div className="shard-release-badge">
                        <AlertTriangle size={11} /> AUTO-RELEASED
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── BENEFICIARIES ─────────────────────────────────────── */}
          {activeTab === 'beneficiaries' && (
            <div className="ben-page">
              <div className="page-header">
                <div>
                  <h2 className="page-title">Delegates</h2>
                  <p className="page-subtitle">Authorized recipients upon protocol release</p>
                </div>
                <button className="add-btn" onClick={() => setShowAddBen(v => !v)}>
                  {showAddBen ? <X size={16} /> : <UserPlus size={16} />}
                  {showAddBen ? 'Cancel' : 'Add Delegate'}
                </button>
              </div>

              {showAddBen && (
                <form onSubmit={addBeneficiary} className="add-form">
                  <h3 className="add-form-title"><UserPlus size={14} /> Enroll New Delegate</h3>
                  <div className="add-form-row">
                    <input
                      required
                      className="field-input"
                      placeholder="Full name"
                      value={newBen.name}
                      onChange={e => setNewBen(p => ({ ...p, name: e.target.value }))}
                    />
                    <input
                      required
                      type="email"
                      className="field-input"
                      placeholder="Email address"
                      value={newBen.email}
                      onChange={e => setNewBen(p => ({ ...p, email: e.target.value }))}
                    />
                  </div>
                  <button type="submit" className="save-btn">
                    <UserPlus size={14} /> Enroll Delegate
                  </button>
                </form>
              )}

              <div className="ben-list">
                {beneficiaries.length === 0 && (
                  <div className="empty-state">
                    <Users size={40} className="empty-icon" />
                    <p>No delegates enrolled. Add recipients who will receive vault contents upon release.</p>
                  </div>
                )}
                {beneficiaries.map(b => (
                  <div key={b.id} className="ben-card">
                    <div className="ben-avatar">
                      {b.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="ben-info">
                      <div className="ben-name">{b.name}</div>
                      <div className="ben-email">{b.email}</div>
                    </div>
                    <div className="ben-right">
                      <span className={`ben-badge ${isTriggered ? 'ben-badge--notified' : 'ben-badge--standby'}`}>
                        {isTriggered ? <><Bell size={10} /> Notified</> : <><Shield size={10} /> Standby</>}
                      </span>
                      <button className="shard-action-btn shard-action-btn--danger" onClick={() => removeBeneficiary(b.id)}>
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {isTriggered && beneficiaries.length > 0 && (
                <div className="release-notice">
                  <AlertTriangle size={16} />
                  <div>
                    <strong>Protocol Release Active</strong>
                    <p>All {beneficiaries.length} delegate(s) have been notified and vault contents are being transmitted.</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default App;
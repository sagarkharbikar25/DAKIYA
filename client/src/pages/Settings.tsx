import React, { useEffect, useState } from 'react';
import {
  Save,
  Check,
  ShieldCheck,
  Mail,
  Sparkles,
  Key,
  CheckCircle,
  AlertTriangle,
  LogOut,
  ExternalLink,
  Lock,
} from 'lucide-react';
import { apiRequest } from '../api/client';

interface AuthStatus {
  connected: boolean;
  email: string | null;
  status: string;
  connected_at: string | null;
  has_client_id: boolean;
  has_client_secret: boolean;
  client_id: string;
  is_smtp?: boolean;
  smtp_user?: string | null;
  sender_mode: 'gmail_oauth' | 'gmail_smtp' | 'mock';
}

export const Settings: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [authStatus, setAuthStatus] = useState<AuthStatus | null>(null);

  // App Password Form state
  const [smtpUser, setSmtpUser] = useState('');
  const [smtpPass, setSmtpPass] = useState('');
  const [connectingSmtp, setConnectingSmtp] = useState(false);

  // OAuth Form state
  const [clientIdInput, setClientIdInput] = useState('');
  const [clientSecretInput, setClientSecretInput] = useState('');
  const [savingCreds, setSavingCreds] = useState(false);
  const [authMethod, setAuthMethod] = useState<'app_pass' | 'oauth'>('app_pass');

  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [settings, setSettings] = useState<Record<string, string>>({
    daily_cap: '70',
    batch_size: '10',
    delay_min_s: '25',
    delay_max_s: '50',
    break_min_s: '180',
    break_max_s: '300',
    window_start: '19:00',
    window_end: '23:00',
    sender_name: 'Sagar Kharbikar',
    sender_phone: '+91 9876543210',
    sender_github: 'https://github.com/sagarkharbikar-bit',
    sender_linkedin: 'https://linkedin.com/in/sagarkharbikar',
    sender_portfolio: 'https://sagarkharbikar.dev',
  });

  const loadAuthStatus = () => {
    apiRequest<AuthStatus>('/api/auth/google/status')
      .then((data) => {
        setAuthStatus(data);
        if (data.client_id) {
          setClientIdInput(data.client_id);
        }
        if (data.smtp_user) {
          setSmtpUser(data.smtp_user);
        }
      })
      .catch((err) => console.error('Failed to load auth status:', err));
  };

  useEffect(() => {
    // Check URL params for OAuth callbacks
    const params = new URLSearchParams(window.location.search);
    if (params.get('connected') === 'true') {
      setNotice({ type: 'success', message: 'Gmail account connected successfully!' });
      window.history.replaceState({}, '', window.location.pathname);
    } else if (params.get('oauth_error')) {
      setNotice({ type: 'error', message: `Google OAuth failed: ${params.get('oauth_error')}` });
      window.history.replaceState({}, '', window.location.pathname);
    }

    Promise.all([
      apiRequest<{ settings: Record<string, string> }>('/api/settings'),
      apiRequest<AuthStatus>('/api/auth/google/status'),
    ])
      .then(([settingsData, authData]) => {
        if (settingsData.settings) {
          setSettings((prev) => ({ ...prev, ...settingsData.settings }));
        }
        setAuthStatus(authData);
        if (authData.client_id) {
          setClientIdInput(authData.client_id);
        }
        if (authData.smtp_user) {
          setSmtpUser(authData.smtp_user);
        }
      })
      .catch((err) => console.error('Failed to load settings:', err))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (key: string, val: string) => {
    setSettings((prev) => ({ ...prev, [key]: val }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedSuccess(false);
    try {
      await apiRequest('/api/settings', {
        method: 'PUT',
        body: JSON.stringify(settings),
      });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err) {
      alert('Failed to save settings: ' + (err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const handleConnectSmtp = async () => {
    if (!smtpUser || !smtpPass) {
      alert('Please enter your Gmail address and 16-character App Password');
      return;
    }
    setConnectingSmtp(true);
    try {
      await apiRequest('/api/auth/smtp', {
        method: 'POST',
        body: JSON.stringify({ user: smtpUser, pass: smtpPass }),
      });
      loadAuthStatus();
      setSmtpPass('');
      setNotice({ type: 'success', message: `Connected to Gmail (${smtpUser}) successfully!` });
      setTimeout(() => setNotice(null), 3000);
    } catch (err: any) {
      setNotice({ type: 'error', message: err.message });
    } finally {
      setConnectingSmtp(false);
    }
  };

  const handleSaveOAuthCredentials = async () => {
    setSavingCreds(true);
    try {
      await apiRequest('/api/auth/google/credentials', {
        method: 'POST',
        body: JSON.stringify({
          client_id: clientIdInput.trim(),
          client_secret: clientSecretInput.trim(),
        }),
      });
      loadAuthStatus();
      setNotice({ type: 'success', message: 'Google OAuth credentials saved.' });
      setTimeout(() => setNotice(null), 3000);
    } catch (err) {
      setNotice({ type: 'error', message: (err as Error).message });
    } finally {
      setSavingCreds(false);
    }
  };

  const handleConnectGoogle = async () => {
    try {
      const { url } = await apiRequest<{ url: string }>('/api/auth/google/url');
      window.location.href = url;
    } catch (err) {
      alert('Could not start Google login: ' + (err as Error).message);
    }
  };

  const handleDisconnect = async () => {
    if (!confirm('Are you sure you want to disconnect your Gmail account? Dakiya will revert to Mock mode.')) {
      return;
    }
    try {
      if (authStatus?.is_smtp) {
        await apiRequest('/api/auth/smtp/disconnect', { method: 'POST' });
      } else {
        await apiRequest('/api/auth/google/disconnect', { method: 'POST' });
      }
      loadAuthStatus();
      setNotice({ type: 'success', message: 'Gmail disconnected. Switched to Mock mode.' });
      setTimeout(() => setNotice(null), 3000);
    } catch (err) {
      alert('Failed to disconnect: ' + (err as Error).message);
    }
  };

  if (loading) {
    return <div className="text-muted text-sm py-16 text-center animate-pulse">Loading settings from database...</div>;
  }

  return (
    <div className="space-y-7 max-w-4xl mx-auto">
      {notice && (
        <div
          className={`p-4 rounded-2xl border flex items-center justify-between backdrop-blur-md animate-fade-in ${
            notice.type === 'success'
              ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300'
              : 'bg-rose-950/40 border-rose-500/30 text-rose-300'
          }`}
        >
          <div className="flex items-center gap-2.5 text-sm font-medium">
            {notice.type === 'success' ? (
              <CheckCircle className="w-5 h-5 text-emerald-400" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-rose-400" />
            )}
            <span>{notice.message}</span>
          </div>
          <button onClick={() => setNotice(null)} className="text-xs hover:underline opacity-80">
            Dismiss
          </button>
        </div>
      )}

      {/* Gmail Account & Dispatch Mode */}
      <div className="bg-surface/80 rounded-2xl border border-white/[0.08] p-6 space-y-6 shadow-card backdrop-blur-md">
        <div className="flex items-center justify-between border-b border-white/[0.06] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-turmeric/10 border border-turmeric/20 flex items-center justify-center text-turmeric shadow-glow">
              <Mail className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-display font-semibold text-ghost text-base">Gmail Account & Dispatch Mode</h4>
              <p className="text-xs text-muted">Direct high-speed delivery using your personal Gmail credentials</p>
            </div>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider font-semibold border ${
              authStatus?.connected
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                : 'bg-turmeric/10 text-turmeric border-turmeric/20'
            }`}
          >
            {authStatus?.connected
              ? authStatus.is_smtp
                ? 'Gmail App Password Active'
                : 'Gmail OAuth Active'
              : 'Mock Mode Active'}
          </span>
        </div>

        {authStatus?.connected ? (
          <div className="flex items-center justify-between bg-surface-raised/80 p-4 rounded-xl border border-white/[0.06]">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-400" />
                <span className="text-sm font-semibold text-ghost">{authStatus.email}</span>
                <span className="text-[10px] font-mono uppercase bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-semibold border border-emerald-500/30">
                  {authStatus.is_smtp ? 'App Password' : 'OAuth 2.0'}
                </span>
              </div>
              <p className="text-xs text-muted">
                Your real Gmail account is verified and ready. Emails dispatched from campaigns will be delivered to real recipient inboxes with attached PDF resumes.
              </p>
            </div>
            <button
              onClick={handleDisconnect}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-500/30 bg-rose-950/30 text-rose-300 text-xs hover:bg-rose-900/50 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Disconnect
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-white/[0.06] pb-3">
              <button
                type="button"
                onClick={() => setAuthMethod('app_pass')}
                className={`text-xs font-semibold px-4 py-2 rounded-xl transition-all ${
                  authMethod === 'app_pass'
                    ? 'bg-turmeric text-obsidian shadow-glow'
                    : 'text-muted hover:text-ghost bg-surface-raised/50 border border-white/[0.05]'
                }`}
              >
                1. Gmail App Password (Recommended)
              </button>
              <button
                type="button"
                onClick={() => setAuthMethod('oauth')}
                className={`text-xs font-semibold px-4 py-2 rounded-xl transition-all ${
                  authMethod === 'oauth'
                    ? 'bg-turmeric text-obsidian shadow-glow'
                    : 'text-muted hover:text-ghost bg-surface-raised/50 border border-white/[0.05]'
                }`}
              >
                2. Google OAuth 2.0
              </button>
            </div>

            {authMethod === 'app_pass' ? (
              <div className="space-y-4">
                <div className="bg-surface-raised/70 p-4 rounded-xl border border-white/[0.06] text-xs text-muted space-y-1">
                  <p className="text-ghost font-medium">Connect using your 16-character Google App Password.</p>
                  <p>
                    Generate an App Password at <a href="https://myaccount.google.com/apppasswords" target="_blank" rel="noreferrer" className="text-turmeric hover:underline">Google Account ➔ Security ➔ App Passwords</a>. Password is encrypted locally via AES-256-GCM.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs text-ghost font-medium">Your Gmail Address</label>
                    <input
                      type="email"
                      placeholder="yourname@gmail.com"
                      value={smtpUser}
                      onChange={(e) => setSmtpUser(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-surface-raised border border-white/10 text-ghost text-xs font-mono focus:outline-none focus:border-turmeric/60 placeholder:text-muted/40"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs text-ghost font-medium">16-Character App Password</label>
                    <input
                      type="password"
                      placeholder="abcd efgh ijkl mnop"
                      value={smtpPass}
                      onChange={(e) => setSmtpPass(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-surface-raised border border-white/10 text-ghost text-xs font-mono focus:outline-none focus:border-turmeric/60 placeholder:text-muted/40"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={handleConnectSmtp}
                    disabled={connectingSmtp || !smtpUser || !smtpPass}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-turmeric to-amber-500 text-obsidian font-semibold text-xs hover:brightness-110 transition-all shadow-glow disabled:opacity-40"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>{connectingSmtp ? 'Verifying with Gmail...' : 'Connect Gmail Account'}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-surface-raised/70 p-4 rounded-xl border border-white/[0.06] text-xs text-muted space-y-1">
                  <p className="text-ghost font-medium">Connect using Google Cloud OAuth 2.0 Web Application credentials.</p>
                  <p>
                    Set redirect URI to <code className="text-turmeric font-mono">http://127.0.0.1:4747/api/auth/google/callback</code>.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs text-ghost font-medium">Google Client ID</label>
                    <input
                      type="text"
                      placeholder="xxxx.apps.googleusercontent.com"
                      value={clientIdInput}
                      onChange={(e) => setClientIdInput(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-surface-raised border border-white/10 text-ghost text-xs font-mono focus:outline-none focus:border-turmeric/60 placeholder:text-muted/40"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs text-ghost font-medium">Google Client Secret</label>
                    <input
                      type="password"
                      placeholder={authStatus?.has_client_secret ? '••••••••••••••••' : 'Client secret'}
                      value={clientSecretInput}
                      onChange={(e) => setClientSecretInput(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-surface-raised border border-white/10 text-ghost text-xs font-mono focus:outline-none focus:border-turmeric/60 placeholder:text-muted/40"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={handleSaveOAuthCredentials}
                    disabled={savingCreds || !clientIdInput}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-raised border border-white/10 text-ghost hover:border-turmeric/60 text-xs font-semibold transition-colors disabled:opacity-40"
                  >
                    <Key className="w-3.5 h-3.5 text-turmeric" />
                    <span>{savingCreds ? 'Saving...' : 'Save Credentials'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleConnectGoogle}
                    disabled={!authStatus?.has_client_id && !clientIdInput}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-turmeric to-amber-500 text-obsidian font-semibold text-xs hover:brightness-110 transition-all shadow-glow disabled:opacity-40"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Connect with Google</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-2xl font-bold tracking-tight text-ghost">App Settings</h3>
            <p className="text-sm text-muted mt-0.5">Configure daily caps, safe sending paces, and sender profile variables</p>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-turmeric to-amber-500 text-obsidian font-semibold text-sm hover:brightness-110 transition-all shadow-glow disabled:opacity-40"
          >
            {savedSuccess ? (
              <>
                <Check className="w-4 h-4 text-obsidian stroke-[3]" />
                <span>Saved!</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Save Settings'}</span>
              </>
            )}
          </button>
        </div>

        {/* Sending Limits & Controls */}
        <div className="bg-surface/80 rounded-2xl border border-white/[0.08] p-6 space-y-5 shadow-card backdrop-blur-md">
          <div className="flex items-center gap-3 border-b border-white/[0.06] pb-3">
            <div className="w-8 h-8 rounded-lg bg-turmeric/10 border border-turmeric/20 flex items-center justify-center text-turmeric">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-display font-semibold text-ghost text-base">Daily Sending Quota & Safe Window</h4>
              <p className="text-xs text-muted">Protect sender reputation with human-like jitter delays</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-ghost block">Daily Limit (Emails / Day)</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="1"
                  max="500"
                  value={settings.daily_cap || '70'}
                  onChange={(e) => handleChange('daily_cap', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-surface-raised border border-white/10 text-ghost font-mono text-sm focus:outline-none focus:border-turmeric/60"
                />
                <button
                  type="button"
                  onClick={() => handleChange('daily_cap', '70')}
                  className="px-3.5 py-2.5 rounded-xl bg-surface-raised border border-white/10 text-turmeric text-xs font-semibold hover:border-turmeric/60 transition-colors whitespace-nowrap"
                >
                  Set 70
                </button>
                <button
                  type="button"
                  onClick={() => handleChange('daily_cap', '200')}
                  className="px-3.5 py-2.5 rounded-xl bg-surface-raised border border-white/10 text-muted hover:text-ghost text-xs font-semibold hover:border-white/20 transition-colors whitespace-nowrap"
                >
                  Def 200
                </button>
              </div>
              <p className="text-[11px] text-muted">Configured to 70 for your routine. Default is 200.</p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-ghost block">Batch Size (Emails)</label>
              <input
                type="number"
                min="1"
                max="50"
                value={settings.batch_size || '10'}
                onChange={(e) => handleChange('batch_size', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-raised border border-white/10 text-ghost font-mono text-sm focus:outline-none focus:border-turmeric/60"
              />
              <p className="text-[11px] text-muted">Default 10 emails sent before taking a resting break</p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-ghost block">IST Window Hours (24h format)</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="19:00"
                  value={settings.window_start || '19:00'}
                  onChange={(e) => handleChange('window_start', e.target.value)}
                  className="w-1/2 px-3 py-2.5 rounded-xl bg-surface-raised border border-white/10 text-ghost font-mono text-sm focus:outline-none focus:border-turmeric/60"
                />
                <span className="text-muted text-xs">to</span>
                <input
                  type="text"
                  placeholder="23:00"
                  value={settings.window_end || '23:00'}
                  onChange={(e) => handleChange('window_end', e.target.value)}
                  className="w-1/2 px-3 py-2.5 rounded-xl bg-surface-raised border border-white/10 text-ghost font-mono text-sm focus:outline-none focus:border-turmeric/60"
                />
              </div>
              <p className="text-[11px] text-muted">Default 19:00–23:00 (7 PM to 11 PM IST)</p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-ghost block">Delay Between Emails (seconds)</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="5"
                  value={settings.delay_min_s || '25'}
                  onChange={(e) => handleChange('delay_min_s', e.target.value)}
                  className="w-1/2 px-3 py-2.5 rounded-xl bg-surface-raised border border-white/10 text-ghost font-mono text-sm focus:outline-none focus:border-turmeric/60"
                />
                <span className="text-muted text-xs">to</span>
                <input
                  type="number"
                  min="5"
                  value={settings.delay_max_s || '50'}
                  onChange={(e) => handleChange('delay_max_s', e.target.value)}
                  className="w-1/2 px-3 py-2.5 rounded-xl bg-surface-raised border border-white/10 text-ghost font-mono text-sm focus:outline-none focus:border-turmeric/60"
                />
              </div>
              <p className="text-[11px] text-muted">Random delay between successive emails (25–50s)</p>
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label className="text-xs font-medium text-ghost block">Batch Break Rest (seconds)</label>
              <div className="flex items-center gap-2 max-w-sm">
                <input
                  type="number"
                  min="30"
                  value={settings.break_min_s || '180'}
                  onChange={(e) => handleChange('break_min_s', e.target.value)}
                  className="w-1/2 px-3 py-2.5 rounded-xl bg-surface-raised border border-white/10 text-ghost font-mono text-sm focus:outline-none focus:border-turmeric/60"
                />
                <span className="text-muted text-xs">to</span>
                <input
                  type="number"
                  min="30"
                  value={settings.break_max_s || '300'}
                  onChange={(e) => handleChange('break_max_s', e.target.value)}
                  className="w-1/2 px-3 py-2.5 rounded-xl bg-surface-raised border border-white/10 text-ghost font-mono text-sm focus:outline-none focus:border-turmeric/60"
                />
              </div>
              <p className="text-[11px] text-muted">Random rest between 10-email batches (180–300s / 3–5 mins)</p>
            </div>
          </div>
        </div>

        {/* Sender Profile */}
        <div className="bg-surface/80 rounded-2xl border border-white/[0.08] p-6 space-y-4 shadow-card backdrop-blur-md">
          <div className="flex items-center gap-3 border-b border-white/[0.06] pb-3">
            <div className="w-8 h-8 rounded-lg bg-turmeric/10 border border-turmeric/20 flex items-center justify-center text-turmeric">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-display font-semibold text-ghost text-base">Sender Profile Variables</h4>
              <p className="text-xs text-muted">Values entered here will be available in all templates as dynamic variables</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs text-ghost font-medium">Your Full Name {'{{my_name}}'}</label>
              <input
                type="text"
                placeholder="Sagar Kharbikar"
                value={settings.sender_name || ''}
                onChange={(e) => handleChange('sender_name', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-raised border border-white/10 text-ghost text-sm focus:outline-none focus:border-turmeric/60 placeholder:text-muted/40"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-ghost font-medium">Phone Number {'{{my_phone}}'}</label>
              <input
                type="text"
                placeholder="+91 9876543210"
                value={settings.sender_phone || ''}
                onChange={(e) => handleChange('sender_phone', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-raised border border-white/10 text-ghost text-sm focus:outline-none focus:border-turmeric/60 placeholder:text-muted/40"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-ghost font-medium">GitHub Profile {'{{my_github}}'}</label>
              <input
                type="text"
                placeholder="https://github.com/sagarkharbikar-bit"
                value={settings.sender_github || ''}
                onChange={(e) => handleChange('sender_github', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-raised border border-white/10 text-ghost text-sm focus:outline-none focus:border-turmeric/60 placeholder:text-muted/40"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-ghost font-medium">LinkedIn Profile {'{{my_linkedin}}'}</label>
              <input
                type="text"
                placeholder="https://linkedin.com/in/sagarkharbikar"
                value={settings.sender_linkedin || ''}
                onChange={(e) => handleChange('sender_linkedin', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-raised border border-white/10 text-ghost text-sm focus:outline-none focus:border-turmeric/60 placeholder:text-muted/40"
              />
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label className="text-xs text-ghost font-medium">Portfolio / Website {'{{my_portfolio}}'}</label>
              <input
                type="text"
                placeholder="https://sagarkharbikar.dev"
                value={settings.sender_portfolio || ''}
                onChange={(e) => handleChange('sender_portfolio', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-raised border border-white/10 text-ghost text-sm focus:outline-none focus:border-turmeric/60 placeholder:text-muted/40"
              />
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

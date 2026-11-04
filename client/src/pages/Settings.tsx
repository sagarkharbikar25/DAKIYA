import React, { useEffect, useState } from 'react';
import { Save, Check, ShieldCheck, Mail, Sparkles } from 'lucide-react';
import { apiRequest } from '../api/client';

export const Settings: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [settings, setSettings] = useState<Record<string, string>>({
    daily_cap: '200',
    batch_size: '10',
    delay_min_s: '25',
    delay_max_s: '50',
    break_min_s: '180',
    break_max_s: '300',
    window_start: '19:00',
    window_end: '23:00',
    sender_name: '',
    sender_phone: '',
    sender_github: '',
    sender_linkedin: '',
    sender_portfolio: '',
  });

  useEffect(() => {
    apiRequest<{ settings: Record<string, string> }>('/api/settings')
      .then((data) => {
        if (data.settings) {
          setSettings((prev) => ({ ...prev, ...data.settings }));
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

  if (loading) {
    return <div className="text-muted text-sm">Loading settings from database...</div>;
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-display text-xl font-bold text-ghost">App Settings</h3>
          <p className="text-sm text-muted">Configure daily caps, safe sending paces, and sender profile variables</p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-turmeric text-malt-dark font-medium text-sm hover:brightness-105 transition-all shadow-sm disabled:opacity-50"
        >
          {savedSuccess ? (
            <>
              <Check className="w-4 h-4 text-malt-dark stroke-[3]" />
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
      <div className="bg-malt rounded-xl border border-turmeric/15 p-6 space-y-5">
        <div className="flex items-center gap-2 text-turmeric border-b border-turmeric/10 pb-3">
          <ShieldCheck className="w-5 h-5" />
          <h4 className="font-display font-semibold text-ghost text-base">Daily Sending Quota & Safe Window</h4>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-ghost block">
              Daily Limit (Emails / Day)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="1"
                max="500"
                value={settings.daily_cap || '200'}
                onChange={(e) => handleChange('daily_cap', e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg bg-malt-raised border border-turmeric/15 text-ghost font-mono text-sm focus:outline-none focus:border-turmeric"
              />
              <button
                type="button"
                onClick={() => handleChange('daily_cap', '70')}
                className="px-3 py-2 rounded-lg bg-malt-hover border border-turmeric/20 text-xs text-turmeric font-medium hover:bg-turmeric hover:text-malt-dark transition-all whitespace-nowrap"
              >
                Set 70 (Normal)
              </button>
            </div>
            <p className="text-[11px] text-muted">
              Default is 200. Set to ~70 for regular personal application pace.
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-ghost block">
              Sending Hours Window (Asia/Kolkata)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="time"
                value={settings.window_start || '19:00'}
                onChange={(e) => handleChange('window_start', e.target.value)}
                className="w-1/2 px-3 py-2 rounded-lg bg-malt-raised border border-turmeric/15 text-ghost font-mono text-sm focus:outline-none focus:border-turmeric"
              />
              <span className="text-muted text-xs">to</span>
              <input
                type="time"
                value={settings.window_end || '23:00'}
                onChange={(e) => handleChange('window_end', e.target.value)}
                className="w-1/2 px-3 py-2 rounded-lg bg-malt-raised border border-turmeric/15 text-ghost font-mono text-sm focus:outline-none focus:border-turmeric"
              />
            </div>
            <p className="text-[11px] text-muted">Mails pause outside this window and resume automatically next day.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div className="space-y-1">
            <label className="text-xs font-medium text-ghost block">Batch Size</label>
            <input
              type="number"
              value={settings.batch_size || '10'}
              onChange={(e) => handleChange('batch_size', e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-malt-raised border border-turmeric/15 text-ghost font-mono text-sm focus:outline-none focus:border-turmeric"
            />
            <p className="text-[10px] text-muted">Emails per burst (default 10)</p>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-ghost block">Delay Between Emails (sec)</label>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                value={settings.delay_min_s || '25'}
                onChange={(e) => handleChange('delay_min_s', e.target.value)}
                className="w-1/2 px-2.5 py-2 rounded-lg bg-malt-raised border border-turmeric/15 text-ghost font-mono text-sm focus:outline-none focus:border-turmeric"
              />
              <span className="text-muted text-xs">–</span>
              <input
                type="number"
                value={settings.delay_max_s || '50'}
                onChange={(e) => handleChange('delay_max_s', e.target.value)}
                className="w-1/2 px-2.5 py-2 rounded-lg bg-malt-raised border border-turmeric/15 text-ghost font-mono text-sm focus:outline-none focus:border-turmeric"
              />
            </div>
            <p className="text-[10px] text-muted">Random wait (25–50s)</p>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-ghost block">Break Between Batches (sec)</label>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                value={settings.break_min_s || '180'}
                onChange={(e) => handleChange('break_min_s', e.target.value)}
                className="w-1/2 px-2.5 py-2 rounded-lg bg-malt-raised border border-turmeric/15 text-ghost font-mono text-sm focus:outline-none focus:border-turmeric"
              />
              <span className="text-muted text-xs">–</span>
              <input
                type="number"
                value={settings.break_max_s || '300'}
                onChange={(e) => handleChange('break_max_s', e.target.value)}
                className="w-1/2 px-2.5 py-2 rounded-lg bg-malt-raised border border-turmeric/15 text-ghost font-mono text-sm focus:outline-none focus:border-turmeric"
              />
            </div>
            <p className="text-[10px] text-muted">Random rest (3–5 mins)</p>
          </div>
        </div>
      </div>

      {/* Sender Profile */}
      <div className="bg-malt rounded-xl border border-turmeric/15 p-6 space-y-4">
        <div className="flex items-center gap-2 text-turmeric border-b border-turmeric/10 pb-3">
          <Sparkles className="w-5 h-5" />
          <h4 className="font-display font-semibold text-ghost text-base">Sender Profile Variables</h4>
        </div>
        <p className="text-xs text-muted">
          Values entered here will be available in all templates as dynamic variables.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs text-ghost font-medium">Your Full Name {'{{my_name}}'}</label>
            <input
              type="text"
              placeholder="Sagar Kharbikar"
              value={settings.sender_name || ''}
              onChange={(e) => handleChange('sender_name', e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg bg-malt-raised border border-turmeric/15 text-ghost text-sm focus:outline-none focus:border-turmeric"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs text-ghost font-medium">Phone Number {'{{my_phone}}'}</label>
            <input
              type="text"
              placeholder="+91 9876543210"
              value={settings.sender_phone || ''}
              onChange={(e) => handleChange('sender_phone', e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg bg-malt-raised border border-turmeric/15 text-ghost text-sm focus:outline-none focus:border-turmeric"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs text-ghost font-medium">GitHub Profile {'{{my_github}}'}</label>
            <input
              type="text"
              placeholder="https://github.com/yourhandle"
              value={settings.sender_github || ''}
              onChange={(e) => handleChange('sender_github', e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg bg-malt-raised border border-turmeric/15 text-ghost text-sm focus:outline-none focus:border-turmeric"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs text-ghost font-medium">LinkedIn Profile {'{{my_linkedin}}'}</label>
            <input
              type="text"
              placeholder="https://linkedin.com/in/yourhandle"
              value={settings.sender_linkedin || ''}
              onChange={(e) => handleChange('sender_linkedin', e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg bg-malt-raised border border-turmeric/15 text-ghost text-sm focus:outline-none focus:border-turmeric"
            />
          </div>

          <div className="space-y-1 md:col-span-2">
            <label className="text-xs text-ghost font-medium">Portfolio / Website {'{{my_portfolio}}'}</label>
            <input
              type="text"
              placeholder="https://yourportfolio.dev"
              value={settings.sender_portfolio || ''}
              onChange={(e) => handleChange('sender_portfolio', e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg bg-malt-raised border border-turmeric/15 text-ghost text-sm focus:outline-none focus:border-turmeric"
            />
          </div>
        </div>
      </div>
    </form>
  );
};


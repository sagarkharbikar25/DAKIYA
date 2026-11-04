import React, { useEffect, useState } from 'react';
import { Clock, ShieldCheck, Calculator, ArrowLeft, ArrowRight, Zap } from 'lucide-react';
import { apiRequest } from '../../api/client';

interface StepScheduleProps {
  campaignId: number;
  onBack: () => void;
  onNext: () => void;
}

export const StepSchedule: React.FC<StepScheduleProps> = ({ campaignId, onBack, onNext }) => {
  const [windowStart, setWindowStart] = useState('19:00');
  const [windowEnd, setWindowEnd] = useState('23:00');
  const [dailyCap, setDailyCap] = useState('200');
  const [recipientCount, setRecipientCount] = useState(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // Load current campaign & settings
    Promise.all([
      apiRequest<{ campaign: any; recipients: any[] }>(`/api/campaigns/${campaignId}`),
      apiRequest<{ settings: Record<string, string> }>('/api/settings'),
    ]).then(([campData, settingsData]) => {
      setRecipientCount(campData.recipients?.length || 0);
      if (campData.campaign.window_start) {
        setWindowStart(campData.campaign.window_start);
      } else if (settingsData.settings?.window_start) {
        setWindowStart(settingsData.settings.window_start);
      }
      if (campData.campaign.window_end) {
        setWindowEnd(campData.campaign.window_end);
      } else if (settingsData.settings?.window_end) {
        setWindowEnd(settingsData.settings.window_end);
      }
      if (settingsData.settings?.daily_cap) {
        setDailyCap(settingsData.settings.daily_cap);
      }
    });
  }, [campaignId]);

  // Calculate realistic runtime estimate
  // 10 mails per batch, ~37s random wait per mail, ~4m rest between batches
  const batches = Math.ceil(recipientCount / 10);
  const mailWaitMinutes = Math.round((recipientCount * 37) / 60);
  const breakMinutes = Math.max(0, batches - 1) * 4;
  const totalMinutes = mailWaitMinutes + breakMinutes;
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  const timeString = hours > 0 ? `${hours}h ${mins}m` : `${mins} mins`;

  const handleNext = async () => {
    setSaving(true);
    try {
      await apiRequest(`/api/campaigns/${campaignId}`, {
        method: 'PUT',
        body: JSON.stringify({
          window_start: windowStart,
          window_end: windowEnd,
          wizard_step: 4,
        }),
      });

      // Also update daily_cap setting
      await apiRequest('/api/settings', {
        method: 'PUT',
        body: JSON.stringify({ daily_cap: dailyCap }),
      });

      onNext();
    } catch (err: any) {
      alert('Failed to save schedule: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="bg-malt rounded-xl border border-turmeric/15 p-6 space-y-6">
        <div>
          <h4 className="font-display font-bold text-lg text-ghost">Step 4: Schedule & Daily Sending Limit</h4>
          <p className="text-xs text-muted">
            Configure safe sending hours and daily sending capacity to prevent Gmail spam detection.
          </p>
        </div>

        {/* 1. Daily Limit Customization */}
        <div className="space-y-3 border-t border-turmeric/10 pt-4">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-ghost flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-turmeric" />
              <span>Daily Send Limit (Cap)</span>
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setDailyCap('70')}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-all ${
                  dailyCap === '70'
                    ? 'bg-turmeric text-malt-dark font-semibold'
                    : 'bg-malt-raised border border-turmeric/20 text-turmeric hover:bg-turmeric/10'
                }`}
              >
                Set 70 (Normal Application Pace)
              </button>
              <button
                type="button"
                onClick={() => setDailyCap('200')}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-all ${
                  dailyCap === '200'
                    ? 'bg-turmeric text-malt-dark font-semibold'
                    : 'bg-malt-raised border border-turmeric/20 text-muted hover:text-ghost'
                }`}
              >
                Set 200 (Max Limit)
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="number"
              min="1"
              max="500"
              value={dailyCap}
              onChange={(e) => setDailyCap(e.target.value)}
              className="w-48 px-3.5 py-2.5 rounded-lg bg-malt-raised border border-turmeric/15 text-ghost font-mono text-sm focus:outline-none focus:border-turmeric"
            />
            <span className="text-xs text-muted">
              mails per day across all campaigns. Remainder pauses and continues next day.
            </span>
          </div>
        </div>

        {/* 2. Sending Window */}
        <div className="space-y-3 border-t border-turmeric/10 pt-4">
          <label className="text-xs font-semibold text-ghost flex items-center gap-2">
            <Clock className="w-4 h-4 text-turmeric" />
            <span>Sending Window Hours (Asia/Kolkata IST)</span>
          </label>
          <div className="flex items-center gap-3">
            <input
              type="time"
              value={windowStart}
              onChange={(e) => setWindowStart(e.target.value)}
              className="px-3.5 py-2 rounded-lg bg-malt-raised border border-turmeric/15 text-ghost font-mono text-sm focus:outline-none focus:border-turmeric"
            />
            <span className="text-muted text-xs font-mono">TO</span>
            <input
              type="time"
              value={windowEnd}
              onChange={(e) => setWindowEnd(e.target.value)}
              className="px-3.5 py-2 rounded-lg bg-malt-raised border border-turmeric/15 text-ghost font-mono text-sm focus:outline-none focus:border-turmeric"
            />
          </div>
          <p className="text-[11px] text-muted">
            The queue only fires between these hours. If time runs out, the queue safely sleeps and resumes tomorrow.
          </p>
        </div>

        {/* 3. Runtime Calculation Box */}
        <div className="bg-malt-dark/50 rounded-xl border border-turmeric/20 p-5 space-y-3">
          <div className="flex items-center gap-2 text-turmeric">
            <Calculator className="w-4 h-4" />
            <span className="text-xs font-mono font-semibold uppercase tracking-wider">
              Safe Pace Runtime Estimation
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="bg-malt-raised p-3 rounded-lg border border-turmeric/10">
              <span className="text-muted block text-[11px]">Selected Recipients</span>
              <strong className="text-ghost font-mono text-base">{recipientCount}</strong>
            </div>

            <div className="bg-malt-raised p-3 rounded-lg border border-turmeric/10">
              <span className="text-muted block text-[11px]">Batch Structure</span>
              <strong className="text-ghost font-mono text-base">{batches} batches</strong>
              <span className="text-[10px] text-muted block">10 mails per batch</span>
            </div>

            <div className="bg-malt-raised p-3 rounded-lg border border-turmeric/10">
              <span className="text-muted block text-[11px]">Estimated Sending Time</span>
              <strong className="text-turmeric font-mono text-base">~{timeString}</strong>
              <span className="text-[10px] text-muted block">Fits comfortably in 4-hr window</span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between pt-2">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-malt-raised border border-turmeric/15 text-xs text-ghost hover:text-turmeric transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Preview</span>
        </button>

        <button
          onClick={handleNext}
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-2 rounded-lg bg-turmeric text-malt-dark font-medium text-xs hover:brightness-105 transition-all shadow-sm"
        >
          <span>{saving ? 'Saving...' : 'Next: Review & Confirm'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};


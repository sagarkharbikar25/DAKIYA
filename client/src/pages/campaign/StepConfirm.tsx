import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Send, Clock, ShieldCheck, FileCheck, ArrowLeft, Rocket } from 'lucide-react';
import { apiRequest } from '../../api/client';

interface StepConfirmProps {
  campaignId: number;
  onBack: () => void;
}

export const StepConfirm: React.FC<StepConfirmProps> = ({ campaignId, onBack }) => {
  const navigate = useNavigate();
  const [campaign, setCampaign] = useState<any>(null);
  const [recipientCount, setRecipientCount] = useState(0);
  const [dailyCap, setDailyCap] = useState('200');
  const [resume, setResume] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [launching, setLaunching] = useState(false);

  useEffect(() => {
    Promise.all([
      apiRequest<{ campaign: any; recipients: any[] }>(`/api/campaigns/${campaignId}`),
      apiRequest<{ settings: Record<string, string> }>('/api/settings'),
      apiRequest<{ resumes: any[] }>('/api/resumes'),
    ]).then(([campData, settingsData, resumeData]) => {
      setCampaign(campData.campaign);
      setRecipientCount(campData.recipients?.length || 0);
      setDailyCap(settingsData.settings?.daily_cap || '200');
      if (campData.campaign.resume_id && resumeData.resumes) {
        const found = resumeData.resumes.find((r) => r.id === campData.campaign.resume_id);
        setResume(found || null);
      }
      setLoading(false);
    });
  }, [campaignId]);

  const handleConfirmAndLaunch = async () => {
    setLaunching(true);
    try {
      await apiRequest(`/api/campaigns/${campaignId}/confirm`, {
        method: 'POST',
        body: JSON.stringify({
          daily_cap: dailyCap,
          window_start: campaign.window_start || '19:00',
          window_end: campaign.window_end || '23:00',
        }),
      });

      // Route directly to live Queue page
      navigate('/queue');
    } catch (err: any) {
      alert('Failed to launch campaign: ' + err.message);
      setLaunching(false);
    }
  };

  if (loading) {
    return <div className="text-muted text-sm py-16 text-center animate-pulse">Loading confirmation summary...</div>;
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="bg-surface/80 rounded-2xl border border-white/[0.08] p-7 space-y-6 shadow-card backdrop-blur-md">
        <div className="flex items-center gap-3.5 border-b border-white/[0.06] pb-5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-turmeric to-amber-400 flex items-center justify-center text-obsidian shadow-glow">
            <Rocket className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-turmeric font-semibold px-2 py-0.5 rounded-full bg-turmeric/10 border border-turmeric/20">
              Step 5
            </span>
            <h4 className="font-display font-bold text-xl text-ghost mt-1">Review & Add to Sending Queue</h4>
            <p className="text-xs text-muted">
              Confirm your outreach parameters before freezing templates and scheduling.
            </p>
          </div>
        </div>

        {/* Campaign Summary Grid */}
        <div className="grid grid-cols-2 gap-4 text-xs">
          <div className="bg-surface-raised p-4 rounded-xl border border-white/[0.06] space-y-1">
            <span className="text-muted block text-[11px]">Campaign Name</span>
            <strong className="text-ghost text-sm font-display font-bold">{campaign.name}</strong>
          </div>

          <div className="bg-surface-raised p-4 rounded-xl border border-white/[0.06] space-y-1">
            <span className="text-muted block text-[11px]">Selected Recipients</span>
            <div className="flex items-baseline gap-1.5">
              <strong className="text-turmeric text-sm font-mono font-bold">{recipientCount}</strong>
              <span className="text-muted text-xs">people</span>
            </div>
          </div>

          <div className="bg-surface-raised p-4 rounded-xl border border-white/[0.06] space-y-1">
            <span className="text-muted block text-[11px]">Daily Cap Quota</span>
            <strong className="text-ghost text-sm font-mono font-bold">{dailyCap} mails / day</strong>
          </div>

          <div className="bg-surface-raised p-4 rounded-xl border border-white/[0.06] space-y-1">
            <span className="text-muted block text-[11px]">Sending Window Hours</span>
            <strong className="text-ghost text-sm font-mono font-bold">
              {campaign.window_start || '19:00'} – {campaign.window_end || '23:00'} IST
            </strong>
          </div>

          <div className="bg-surface-raised p-4 rounded-xl border border-white/[0.06] space-y-1 col-span-2">
            <span className="text-muted block text-[11px]">Resume Attached</span>
            <div className="flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-turmeric" />
              <strong className="text-ghost font-mono">
                {resume ? `${resume.send_as_name} [${resume.role_label}]` : 'No resume attached'}
              </strong>
            </div>
          </div>
        </div>

        {/* Pre-flight Checklist */}
        <div className="p-5 rounded-xl bg-obsidian/70 border border-white/[0.08] space-y-3">
          <span className="text-[11px] font-mono uppercase text-turmeric tracking-wider font-semibold block">
            Pre-Flight Safety Verifications
          </span>
          <div className="space-y-2 text-xs text-muted">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>SQLite queue transaction locks active across sleep/restarts</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Batch intervals enforced: 10 emails burst, 25–50s delay, 3–5m breaks</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Template & subject text frozen to prevent accidental retro-edits</span>
            </div>
          </div>
        </div>

        {/* Confirm Action Button */}
        <div className="pt-2">
          <button
            onClick={handleConfirmAndLaunch}
            disabled={launching}
            className="w-full py-4 rounded-xl bg-gradient-to-r from-turmeric to-amber-500 text-obsidian font-display font-bold text-base hover:brightness-110 transition-all shadow-glow flex items-center justify-center gap-2.5 disabled:opacity-40"
          >
            <Send className="w-5 h-5 stroke-[2.2]" />
            <span>{launching ? 'Adding to Queue...' : 'Confirm & Add to Sending Queue'}</span>
          </button>
        </div>
      </div>

      <div className="flex justify-start">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-raised border border-white/10 text-xs font-semibold text-ghost hover:border-turmeric/60 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Schedule</span>
        </button>
      </div>
    </div>
  );
};

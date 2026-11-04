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
    return <div className="text-muted text-sm py-12 text-center">Loading confirmation summary...</div>;
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="bg-malt rounded-xl border border-turmeric/15 p-7 space-y-6">
        <div className="flex items-center gap-3 border-b border-turmeric/15 pb-4">
          <div className="w-10 h-10 rounded-lg bg-turmeric flex items-center justify-center text-malt-dark">
            <Rocket className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div>
            <h4 className="font-display font-bold text-lg text-ghost">Step 5: Review & Add to Queue</h4>
            <p className="text-xs text-muted">
              Confirm your outreach parameters before freezing templates and scheduling.
            </p>
          </div>
        </div>

        {/* Campaign Summary Grid */}
        <div className="grid grid-cols-2 gap-4 text-xs">
          <div className="bg-malt-raised p-3.5 rounded-lg border border-turmeric/10 space-y-1">
            <span className="text-muted block text-[11px]">Campaign Name</span>
            <strong className="text-ghost text-sm font-display">{campaign.name}</strong>
          </div>

          <div className="bg-malt-raised p-3.5 rounded-lg border border-turmeric/10 space-y-1">
            <span className="text-muted block text-[11px]">Selected Recipients</span>
            <div className="flex items-baseline gap-1.5">
              <strong className="text-turmeric text-sm font-mono">{recipientCount}</strong>
              <span className="text-muted">people</span>
            </div>
          </div>

          <div className="bg-malt-raised p-3.5 rounded-lg border border-turmeric/10 space-y-1">
            <span className="text-muted block text-[11px]">Daily Cap Quota</span>
            <strong className="text-ghost text-sm font-mono">{dailyCap} mails / day</strong>
          </div>

          <div className="bg-malt-raised p-3.5 rounded-lg border border-turmeric/10 space-y-1">
            <span className="text-muted block text-[11px]">Sending Window Hours</span>
            <strong className="text-ghost text-sm font-mono">
              {campaign.window_start || '19:00'} – {campaign.window_end || '23:00'} IST
            </strong>
          </div>

          <div className="bg-malt-raised p-3.5 rounded-lg border border-turmeric/10 space-y-1 col-span-2">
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
        <div className="p-4 rounded-xl bg-malt-dark/60 border border-turmeric/20 space-y-2.5">
          <span className="text-[11px] font-mono uppercase text-turmeric tracking-wider font-semibold block">
            Pre-Flight Safety Verifications
          </span>
          <div className="space-y-1.5 text-xs text-muted">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald" />
              <span>SQLite queue transaction locks active across sleep/restarts</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald" />
              <span>Batch intervals enforced: 10 emails burst, 25–50s delay, 3–5m breaks</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald" />
              <span>Template & subject text frozen to prevent accidental retro-edits</span>
            </div>
          </div>
        </div>

        {/* Confirm Action Button */}
        <div className="pt-2">
          <button
            onClick={handleConfirmAndLaunch}
            disabled={launching}
            className="w-full py-3.5 rounded-xl bg-turmeric text-malt-dark font-display font-bold text-base hover:brightness-105 transition-all shadow-postal flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Send className="w-5 h-5 stroke-[2.2]" />
            <span>{launching ? 'Adding to Queue...' : 'Confirm & Add to Sending Queue'}</span>
          </button>
        </div>
      </div>

      <div className="flex justify-start">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-malt-raised border border-turmeric/15 text-xs text-ghost hover:text-turmeric transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Schedule</span>
        </button>
      </div>
    </div>
  );
};


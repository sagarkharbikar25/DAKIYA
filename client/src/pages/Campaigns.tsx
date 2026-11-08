import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Send, Clock, Calendar, CheckCircle2, ChevronRight, Reply, X, Sparkles, Layers } from 'lucide-react';
import { apiRequest } from '../api/client';

interface CampaignItem {
  id: number;
  name: string;
  kind: string;
  status: 'draft' | 'scheduled' | 'running' | 'paused' | 'completed' | 'cancelled';
  wizard_step: number;
  list_name?: string;
  resume_send_as?: string;
  recipient_count: number;
  sent_count: number;
  failed_count: number;
  created_at: string;
}

interface TemplateItem {
  id: number;
  name: string;
  kind: string;
  body: string;
}

export const Campaigns: React.FC = () => {
  const [campaigns, setCampaigns] = useState<CampaignItem[]>([]);
  const [templates, setTemplates] = useState<TemplateItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  // Follow-up modal state
  const [followupCampaign, setFollowupCampaign] = useState<CampaignItem | null>(null);
  const [followupDays, setFollowupDays] = useState(3);
  const [selectedTemplateId, setSelectedTemplateId] = useState<number | null>(null);
  const [candidateCount, setCandidateCount] = useState<number | null>(null);
  const [loadingCandidates, setLoadingCandidates] = useState(false);
  const [creatingFollowup, setCreatingFollowup] = useState(false);

  const navigate = useNavigate();

  const fetchCampaigns = async () => {
    try {
      const [campData, tmplData] = await Promise.all([
        apiRequest<{ campaigns: CampaignItem[] }>('/api/campaigns'),
        apiRequest<{ templates: TemplateItem[] }>('/api/templates'),
      ]);
      setCampaigns(campData.campaigns || []);
      setTemplates(tmplData.templates || []);
    } catch (err) {
      console.error('Failed to load campaigns:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const handleCreateNew = async () => {
    setCreating(true);
    try {
      const data = await apiRequest<{ success: boolean; campaign: { id: number } }>('/api/campaigns', {
        method: 'POST',
        body: JSON.stringify({}),
      });
      navigate(`/campaigns/${data.campaign.id}`);
    } catch (err: any) {
      alert('Failed to start campaign: ' + err.message);
    } finally {
      setCreating(false);
    }
  };

  const openFollowupModal = async (c: CampaignItem, e: React.MouseEvent) => {
    e.stopPropagation();
    setFollowupCampaign(c);
    setFollowupDays(3);
    setCandidateCount(null);
    setLoadingCandidates(true);

    const defaultTmpl = templates.find((t) => t.kind === 'follow_up') || templates[0];
    if (defaultTmpl) {
      setSelectedTemplateId(defaultTmpl.id);
    }

    try {
      const data = await apiRequest<{ candidates: any[] }>(
        `/api/followups/candidates?campaign_id=${c.id}&min_days_ago=3`
      );
      setCandidateCount(data.candidates.length);
    } catch (err) {
      console.error('Failed to load candidates:', err);
    } finally {
      setLoadingCandidates(false);
    }
  };

  const handleDaysChange = async (days: number) => {
    setFollowupDays(days);
    if (!followupCampaign) return;
    setLoadingCandidates(true);
    try {
      const data = await apiRequest<{ candidates: any[] }>(
        `/api/followups/candidates?campaign_id=${followupCampaign.id}&min_days_ago=${days}`
      );
      setCandidateCount(data.candidates.length);
    } catch (err) {
      console.error('Failed to load candidates:', err);
    } finally {
      setLoadingCandidates(false);
    }
  };

  const handleCreateFollowup = async () => {
    if (!followupCampaign || !selectedTemplateId) return;
    setCreatingFollowup(true);
    try {
      await apiRequest<{ success: boolean; campaign_id: number; recipient_count: number }>(
        '/api/followups/create',
        {
          method: 'POST',
          body: JSON.stringify({
            parent_campaign_id: followupCampaign.id,
            template_id: selectedTemplateId,
            min_days_ago: followupDays,
          }),
        }
      );
      setFollowupCampaign(null);
      navigate('/queue');
    } catch (err: any) {
      alert('Failed to generate follow-up campaign: ' + err.message);
    } finally {
      setCreatingFollowup(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-display text-xl font-bold text-ghost">Campaigns</h3>
          <p className="text-xs text-muted font-medium mt-0.5">
            Create, schedule, and review automated cold email outreach
          </p>
        </div>
        <button
          onClick={handleCreateNew}
          disabled={creating}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-turmeric to-amber-500 text-malt-dark font-semibold text-xs hover:brightness-105 transition-all shadow-glow-sm disabled:opacity-50"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>{creating ? 'Starting...' : 'New Campaign'}</span>
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24 text-muted text-sm gap-2">
          <span className="w-2 h-2 rounded-full bg-turmeric animate-ping" />
          <span>Loading campaigns...</span>
        </div>
      ) : campaigns.length === 0 ? (
        <div className="bg-malt/90 backdrop-blur-md rounded-2xl border border-white/[0.08] p-12 text-center space-y-3.5 shadow-card">
          <div className="w-12 h-12 rounded-xl bg-turmeric/10 border border-turmeric/20 flex items-center justify-center mx-auto text-turmeric shadow-glow-sm">
            <Send className="w-6 h-6 stroke-[1.8]" />
          </div>
          <h4 className="font-display text-base font-bold text-ghost">No campaigns created yet</h4>
          <p className="text-xs text-muted max-w-sm mx-auto font-medium">
            Start a new campaign wizard to pick your list, template, and resume.
          </p>
          <div className="pt-2">
            <button
              onClick={handleCreateNew}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-turmeric to-amber-500 text-malt-dark font-semibold text-xs hover:brightness-105 transition-all shadow-glow-sm"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Launch Wizard</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {campaigns.map((c) => {
            const isDraft = c.status === 'draft';
            const canFollowup = c.status === 'completed' || c.sent_count > 0;

            return (
              <div
                key={c.id}
                onClick={() => navigate(`/campaigns/${c.id}`)}
                className="bg-malt/90 backdrop-blur-md rounded-2xl border border-white/[0.08] p-5 hover:border-turmeric/40 hover:bg-malt-raised transition-all duration-200 cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 group shadow-card"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2.5">
                    <h4 className="font-display font-semibold text-ghost text-base group-hover:text-turmeric transition-colors">
                      {c.name}
                    </h4>
                    {c.kind === 'follow_up' && (
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full border bg-indigo-500/10 text-indigo-300 border-indigo-500/25 font-semibold">
                        Follow-up
                      </span>
                    )}
                    <span
                      className={`text-[10px] font-mono uppercase px-2.5 py-0.5 rounded-full border font-semibold ${
                        isDraft
                          ? 'bg-amber-500/10 text-turmeric border-amber-500/25'
                          : c.status === 'running'
                          ? 'bg-turmeric/20 text-turmeric border-turmeric/40 animate-pulse'
                          : c.status === 'completed'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25'
                          : 'bg-malt-raised text-muted border-white/[0.08]'
                      }`}
                    >
                      {c.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-muted font-medium">
                    {c.list_name && (
                      <span>
                        List: <strong className="text-ghost">{c.list_name}</strong>
                      </span>
                    )}
                    {c.resume_send_as && (
                      <span>
                        Resume: <strong className="text-ghost">{c.resume_send_as}</strong>
                      </span>
                    )}
                    <span>
                      Recipients: <strong className="text-turmeric font-mono font-bold">{c.recipient_count}</strong>
                    </span>
                    {c.sent_count > 0 && (
                      <span>
                        Sent: <strong className="text-emerald-400 font-mono font-bold">{c.sent_count}</strong>
                      </span>
                    )}
                    <span>Created: {new Date(c.created_at).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  {canFollowup && (
                    <button
                      type="button"
                      onClick={(e) => openFollowupModal(c, e)}
                      className="px-3 py-1.5 rounded-xl bg-malt-raised border border-indigo-500/30 text-xs font-semibold text-indigo-300 hover:bg-indigo-500/20 transition-colors flex items-center gap-1.5"
                      title="Generate threaded follow-up for non-repliers"
                    >
                      <Reply className="w-3.5 h-3.5" />
                      <span>Follow-up</span>
                    </button>
                  )}

                  <button className="px-3.5 py-1.5 rounded-xl bg-malt-raised border border-white/[0.08] text-xs font-semibold text-ghost group-hover:text-turmeric group-hover:border-turmeric/40 transition-colors flex items-center gap-1.5">
                    <span>{isDraft ? `Resume Draft (Step ${c.wizard_step})` : 'View Details'}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Follow-up Campaign Modal */}
      {followupCampaign && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-malt border border-white/[0.12] rounded-3xl w-full max-w-lg p-6 space-y-5 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3.5">
              <div className="flex items-center gap-2.5 text-turmeric">
                <Reply className="w-5 h-5" />
                <h3 className="font-display font-bold text-ghost text-lg">Generate Threaded Follow-up</h3>
              </div>
              <button
                onClick={() => setFollowupCampaign(null)}
                className="text-muted hover:text-ghost transition-colors p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="bg-malt-raised p-3.5 rounded-2xl border border-white/[0.06] text-xs text-muted space-y-1 font-medium">
                <p>
                  Targeting non-repliers from <strong className="text-ghost">{followupCampaign.name}</strong>.
                </p>
                <p>
                  Emails will be threaded directly into original Gmail conversations reusing the same thread ID with{' '}
                  <code className="text-turmeric font-mono">Re: &lt;original subject&gt;</code>.
                </p>
              </div>

              {/* Waiting Period selector */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-ghost block">
                  Minimum Waiting Period Since Initial Email
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[3, 5, 7].map((days) => (
                    <button
                      key={days}
                      type="button"
                      onClick={() => handleDaysChange(days)}
                      className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-all ${
                        followupDays === days
                          ? 'border-turmeric bg-turmeric/15 text-turmeric shadow-glow-sm'
                          : 'border-white/[0.08] bg-malt-raised text-muted hover:text-ghost hover:border-white/20'
                      }`}
                    >
                      {days} Days Later
                    </button>
                  ))}
                </div>
              </div>

              {/* Candidate Count status */}
              <div className="bg-malt-raised p-3.5 rounded-xl border border-white/[0.06] flex items-center justify-between text-xs">
                <span className="text-muted font-medium">Eligible Non-Repliers:</span>
                <span className="font-mono font-bold text-ghost">
                  {loadingCandidates ? 'Calculating...' : `${candidateCount ?? 0} recipients`}
                </span>
              </div>

              {/* Template picker */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-ghost block">Follow-up Template</label>
                <select
                  value={selectedTemplateId ?? ''}
                  onChange={(e) => setSelectedTemplateId(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-malt-raised border border-white/[0.08] text-ghost text-xs focus:outline-none focus:border-turmeric transition-colors"
                >
                  {templates.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} {t.kind === 'follow_up' ? '(Follow-up)' : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/[0.08]">
              <button
                type="button"
                onClick={() => setFollowupCampaign(null)}
                className="px-4 py-2 rounded-xl border border-white/[0.08] text-muted hover:text-ghost text-xs font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreateFollowup}
                disabled={creatingFollowup || loadingCandidates || (candidateCount ?? 0) === 0}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-turmeric to-amber-500 text-malt-dark font-semibold text-xs hover:brightness-105 transition-all shadow-glow-sm disabled:opacity-50"
              >
                <Reply className="w-3.5 h-3.5" />
                <span>{creatingFollowup ? 'Queuing...' : `Queue Follow-up (${candidateCount ?? 0})`}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

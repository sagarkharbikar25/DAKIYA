import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Send, Clock, Calendar, CheckCircle2, ChevronRight, Reply, X, Sparkles } from 'lucide-react';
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

    // Pick first follow-up template or first template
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
      const res = await apiRequest<{ success: boolean; campaign_id: number; recipient_count: number }>(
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
          <p className="text-sm text-muted">Create, schedule, and review cold email campaigns</p>
        </div>
        <button
          onClick={handleCreateNew}
          disabled={creating}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-turmeric text-malt-dark font-medium text-sm hover:brightness-105 transition-all shadow-sm disabled:opacity-50"
        >
          <Plus className="w-4 h-4" />
          <span>{creating ? 'Starting...' : 'New Campaign'}</span>
        </button>
      </div>

      {loading ? (
        <div className="text-muted text-sm py-12 text-center">Loading campaigns...</div>
      ) : campaigns.length === 0 ? (
        <div className="bg-malt rounded-xl border border-turmeric/15 p-12 text-center space-y-3">
          <Send className="w-10 h-10 text-turmeric/50 mx-auto" />
          <h4 className="font-display text-base font-semibold text-ghost">No campaigns created yet</h4>
          <p className="text-sm text-muted max-w-sm mx-auto">
            Start a new campaign wizard to pick your list, template, and resume.
          </p>
          <div className="pt-2">
            <button
              onClick={handleCreateNew}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-turmeric text-malt-dark font-medium text-xs hover:brightness-105"
            >
              <Plus className="w-3.5 h-3.5" />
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
                className="bg-malt rounded-xl border border-turmeric/15 p-5 hover:border-turmeric/40 hover:bg-malt/90 transition-all cursor-pointer flex items-center justify-between group"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <h4 className="font-display font-semibold text-ghost text-base group-hover:text-turmeric transition-colors">
                      {c.name}
                    </h4>
                    {c.kind === 'follow_up' && (
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded border bg-persian/15 text-persian-light border-persian/30">
                        Follow-up
                      </span>
                    )}
                    <span
                      className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border ${
                        isDraft
                          ? 'bg-warning/10 text-warning border-warning/25'
                          : c.status === 'running'
                          ? 'bg-turmeric/10 text-turmeric border-turmeric/30 animate-pulse'
                          : c.status === 'completed'
                          ? 'bg-emerald/10 text-emerald border-emerald/25'
                          : 'bg-malt-raised text-muted border-turmeric/15'
                      }`}
                    >
                      {c.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-muted">
                    {c.list_name && <span>List: <strong className="text-ghost">{c.list_name}</strong></span>}
                    {c.resume_send_as && <span>Resume: <strong className="text-ghost">{c.resume_send_as}</strong></span>}
                    <span>
                      Recipients: <strong className="text-turmeric font-mono">{c.recipient_count}</strong>
                    </span>
                    {c.sent_count > 0 && (
                      <span>
                        Sent: <strong className="text-emerald font-mono">{c.sent_count}</strong>
                      </span>
                    )}
                    <span>
                      Created: {new Date(c.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  {canFollowup && (
                    <button
                      type="button"
                      onClick={(e) => openFollowupModal(c, e)}
                      className="px-3 py-1.5 rounded-lg bg-malt-raised border border-persian/30 text-xs text-persian-light hover:bg-persian/20 transition-colors flex items-center gap-1.5"
                      title="Generate threaded follow-up for non-repliers"
                    >
                      <Reply className="w-3.5 h-3.5" />
                      <span>Follow-up</span>
                    </button>
                  )}

                  <button className="px-3.5 py-1.5 rounded-lg bg-malt-raised border border-turmeric/15 text-xs text-ghost group-hover:text-turmeric group-hover:border-turmeric/40 transition-colors flex items-center gap-1.5">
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
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-malt-dark border border-turmeric/30 rounded-2xl w-full max-w-lg p-6 space-y-5 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-turmeric/15 pb-3">
              <div className="flex items-center gap-2 text-turmeric">
                <Reply className="w-5 h-5" />
                <h3 className="font-display font-bold text-ghost text-lg">Generate Threaded Follow-up</h3>
              </div>
              <button
                onClick={() => setFollowupCampaign(null)}
                className="text-muted hover:text-ghost transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="bg-malt p-3.5 rounded-xl border border-turmeric/10 text-xs text-muted space-y-1">
                <p>
                  Targeting non-repliers from <strong className="text-ghost">{followupCampaign.name}</strong>.
                </p>
                <p>
                  Emails will be threaded directly into original Gmail conversations reusing the same thread ID with <code className="text-turmeric font-mono">Re: &lt;original subject&gt;</code>.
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
                      className={`py-2 px-3 rounded-lg border text-xs font-medium transition-all ${
                        followupDays === days
                          ? 'border-turmeric bg-turmeric/15 text-turmeric'
                          : 'border-turmeric/15 bg-malt-raised text-muted hover:text-ghost'
                      }`}
                    >
                      {days} Days Later
                    </button>
                  ))}
                </div>
              </div>

              {/* Candidate Count status */}
              <div className="bg-malt-raised p-3 rounded-lg border border-turmeric/10 flex items-center justify-between text-xs">
                <span className="text-muted">Eligible Non-Repliers:</span>
                <span className="font-mono font-semibold text-ghost">
                  {loadingCandidates ? 'Calculating...' : `${candidateCount ?? 0} recipients`}
                </span>
              </div>

              {/* Template picker */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-ghost block">Follow-up Template</label>
                <select
                  value={selectedTemplateId ?? ''}
                  onChange={(e) => setSelectedTemplateId(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-malt-raised border border-turmeric/15 text-ghost text-sm focus:outline-none focus:border-turmeric"
                >
                  {templates.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} {t.kind === 'follow_up' ? '(Follow-up)' : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-turmeric/15">
              <button
                type="button"
                onClick={() => setFollowupCampaign(null)}
                className="px-4 py-2 rounded-lg border border-turmeric/15 text-muted hover:text-ghost text-xs transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreateFollowup}
                disabled={creatingFollowup || loadingCandidates || (candidateCount ?? 0) === 0}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-turmeric text-malt-dark font-medium text-xs hover:brightness-105 transition-all shadow-sm disabled:opacity-50"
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

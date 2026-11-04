import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Send, Clock, Calendar, CheckCircle2, ChevronRight } from 'lucide-react';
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

export const Campaigns: React.FC = () => {
  const [campaigns, setCampaigns] = useState<CampaignItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const navigate = useNavigate();

  const fetchCampaigns = async () => {
    try {
      const data = await apiRequest<{ campaigns: CampaignItem[] }>('/api/campaigns');
      setCampaigns(data.campaigns || []);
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
                    <span>
                      Created: {new Date(c.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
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
    </div>
  );
};

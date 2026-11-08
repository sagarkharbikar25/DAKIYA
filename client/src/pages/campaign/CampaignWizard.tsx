import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Check, Clock, ChevronRight } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { StepChoose } from './StepChoose';
import { StepSelect } from './StepSelect';
import { StepPreview } from './StepPreview';
import { StepSchedule } from './StepSchedule';
import { StepConfirm } from './StepConfirm';

const STEPS = [
  { num: 1, label: 'Choose Assets' },
  { num: 2, label: 'Select People' },
  { num: 3, label: 'Preview Mails' },
  { num: 4, label: 'Schedule & Limits' },
  { num: 5, label: 'Confirm & Launch' },
];

export const CampaignWizard: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [campaign, setCampaign] = useState<any>(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [autosaving, setAutosaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    apiRequest<{ campaign: any }>(`/api/campaigns/${id}`)
      .then((data) => {
        setCampaign(data.campaign);
        setCurrentStep(data.campaign.wizard_step || 1);
      })
      .catch((err) => {
        alert('Failed to load campaign: ' + err.message);
        navigate('/campaigns');
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleUpdateCampaign = async (updates: any) => {
    setAutosaving(true);
    try {
      const data = await apiRequest<{ campaign: any }>(`/api/campaigns/${id}`, {
        method: 'PUT',
        body: JSON.stringify(updates),
      });
      setCampaign(data.campaign);
    } catch (err: any) {
      console.error('Failed to autosave campaign:', err);
    } finally {
      setAutosaving(false);
    }
  };

  const goToStep = async (step: number) => {
    setCurrentStep(step);
    await handleUpdateCampaign({ wizard_step: step });
  };

  if (loading) {
    return <div className="text-muted text-sm py-16 text-center animate-pulse">Loading campaign wizard...</div>;
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto flex flex-col h-full">
      {/* Top Stepper Navigation */}
      <div className="bg-surface/80 rounded-2xl border border-white/[0.08] p-4 flex items-center justify-between shrink-0 shadow-card backdrop-blur-md">
        <div className="flex items-center gap-2 overflow-x-auto">
          {STEPS.map((s, idx) => {
            const isCompleted = currentStep > s.num;
            const isCurrent = currentStep === s.num;

            return (
              <React.Fragment key={s.num}>
                <button
                  type="button"
                  onClick={() => {
                    // Only allow navigating back to completed steps
                    if (s.num <= currentStep) {
                      goToStep(s.num);
                    }
                  }}
                  className={`flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                    isCurrent
                      ? 'bg-turmeric text-obsidian shadow-glow'
                      : isCompleted
                      ? 'text-ghost hover:text-turmeric bg-surface-raised border border-white/[0.06]'
                      : 'text-muted/60 opacity-50 cursor-not-allowed'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono font-bold ${
                      isCurrent
                        ? 'bg-obsidian text-turmeric'
                        : isCompleted
                        ? 'bg-emerald-500 text-obsidian'
                        : 'bg-white/10 text-muted'
                    }`}
                  >
                    {isCompleted ? <Check className="w-3 h-3 stroke-[3]" /> : s.num}
                  </span>
                  <span>{s.label}</span>
                </button>
                {idx < STEPS.length - 1 && (
                  <ChevronRight className="w-4 h-4 text-muted/30 shrink-0" />
                )}
              </React.Fragment>
            );
          })}
        </div>

        <div className="flex items-center gap-2 text-[11px] font-mono text-muted pl-4">
          <Clock className="w-3.5 h-3.5 text-turmeric" />
          <span>{autosaving ? 'Autosaving...' : 'Draft Saved ✓'}</span>
        </div>
      </div>

      {/* Step Views */}
      <div className="flex-1 min-h-0">
        {currentStep === 1 && (
          <StepChoose
            campaign={campaign}
            onUpdate={handleUpdateCampaign}
            onNext={() => goToStep(2)}
          />
        )}

        {currentStep === 2 && (
          <StepSelect
            campaignId={campaign.id}
            onBack={() => goToStep(1)}
            onNext={() => goToStep(3)}
          />
        )}

        {currentStep === 3 && (
          <StepPreview
            campaignId={campaign.id}
            onBack={() => goToStep(2)}
            onNext={() => goToStep(4)}
          />
        )}

        {currentStep === 4 && (
          <StepSchedule
            campaignId={campaign.id}
            onBack={() => goToStep(3)}
            onNext={() => goToStep(5)}
          />
        )}

        {currentStep === 5 && (
          <StepConfirm
            campaignId={campaign.id}
            onBack={() => goToStep(4)}
          />
        )}
      </div>
    </div>
  );
};

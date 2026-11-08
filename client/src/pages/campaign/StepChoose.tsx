import React, { useEffect, useState } from 'react';
import { TableProperties, FileText, Bookmark, FileCheck, ArrowRight, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../../api/client';

interface StepChooseProps {
  campaign: any;
  onUpdate: (data: any) => Promise<void>;
  onNext: () => void;
}

export const StepChoose: React.FC<StepChooseProps> = ({ campaign, onUpdate, onNext }) => {
  const [lists, setLists] = useState<any[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [resumes, setResumes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Selected values
  const [listId, setListId] = useState<number | ''>(campaign.list_id || '');
  const [templateId, setTemplateId] = useState<number | ''>('');
  const [subjectId, setSubjectId] = useState<number | ''>('');
  const [resumeId, setResumeId] = useState<number | ''>(campaign.resume_id || '');

  useEffect(() => {
    Promise.all([
      apiRequest<{ lists: any[] }>('/api/lists'),
      apiRequest<{ templates: any[] }>('/api/templates'),
      apiRequest<{ subjects: any[] }>('/api/subjects'),
      apiRequest<{ resumes: any[] }>('/api/resumes'),
    ])
      .then(([listsData, tplData, subData, resData]) => {
        setLists(listsData.lists || []);
        setTemplates(tplData.templates || []);
        setSubjects(subData.subjects || []);
        setResumes(resData.resumes || []);

        // Pre-select first items if available and not yet set
        if (!campaign.list_id && listsData.lists?.length > 0) {
          setListId(listsData.lists[0].id);
        }
        if (tplData.templates?.length > 0) {
          setTemplateId(tplData.templates[0].id);
        }
        if (subData.subjects?.length > 0) {
          setSubjectId(subData.subjects[0].id);
        }
        if (!campaign.resume_id && resData.resumes?.length > 0) {
          setResumeId(resData.resumes[0].id);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleNext = async () => {
    if (!listId) {
      alert('Please select a data list first');
      return;
    }

    const chosenTemplate = templates.find((t) => t.id === Number(templateId));
    const chosenSubject = subjects.find((s) => s.id === Number(subjectId));

    await onUpdate({
      list_id: Number(listId),
      resume_id: resumeId ? Number(resumeId) : null,
      template_snapshot: chosenTemplate ? chosenTemplate.body : '',
      subject_snapshot: chosenSubject ? chosenSubject.text : '',
      wizard_step: 2,
    });

    onNext();
  };

  if (loading) {
    return <div className="text-muted text-sm py-16 text-center animate-pulse">Loading campaign assets...</div>;
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="bg-surface/80 rounded-2xl border border-white/[0.08] p-7 space-y-6 shadow-card backdrop-blur-md">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-turmeric font-semibold px-2 py-0.5 rounded-full bg-turmeric/10 border border-turmeric/20">
            Step 1
          </span>
          <h4 className="font-display font-bold text-xl text-ghost mt-2">Choose Campaign Assets</h4>
          <p className="text-xs text-muted mt-0.5">
            Select your contact spreadsheet, email template, subject line, and role resume.
          </p>
        </div>

        {/* 1. Data List Selection */}
        <div className="space-y-2 border-t border-white/[0.06] pt-5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-ghost flex items-center gap-2">
              <TableProperties className="w-4 h-4 text-turmeric" />
              <span>Contacts Data List (.xlsx / .csv)</span>
            </label>
            <Link to="/lists" className="text-[11px] text-turmeric hover:underline flex items-center gap-1 font-medium">
              <Plus className="w-3 h-3" /> Upload New List
            </Link>
          </div>
          {lists.length === 0 ? (
            <div className="p-4 rounded-xl bg-surface-raised border border-white/10 text-xs text-muted">
              No lists uploaded yet. <Link to="/lists" className="text-turmeric underline">Upload a CSV or Excel first</Link>.
            </div>
          ) : (
            <select
              value={listId}
              onChange={(e) => setListId(Number(e.target.value))}
              className="w-full px-4 py-2.5 rounded-xl bg-surface-raised border border-white/10 text-ghost text-sm focus:outline-none focus:border-turmeric/60"
            >
              {lists.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name} ({l.valid_rows} valid / {l.total_rows} total rows) — {l.source_filename}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* 2. Template Selection */}
        <div className="space-y-2 border-t border-white/[0.06] pt-5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-ghost flex items-center gap-2">
              <FileText className="w-4 h-4 text-turmeric" />
              <span>Email Template</span>
            </label>
            <Link to="/templates" className="text-[11px] text-turmeric hover:underline flex items-center gap-1 font-medium">
              <Plus className="w-3 h-3" /> Create New Template
            </Link>
          </div>
          {templates.length === 0 ? (
            <div className="p-4 rounded-xl bg-surface-raised border border-white/10 text-xs text-muted">
              No templates found. <Link to="/templates" className="text-turmeric underline">Create a template</Link>.
            </div>
          ) : (
            <select
              value={templateId}
              onChange={(e) => setTemplateId(Number(e.target.value))}
              className="w-full px-4 py-2.5 rounded-xl bg-surface-raised border border-white/10 text-ghost text-sm focus:outline-none focus:border-turmeric/60"
            >
              {templates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} [{t.kind}]
                </option>
              ))}
            </select>
          )}
        </div>

        {/* 3. Subject Selection */}
        <div className="space-y-2 border-t border-white/[0.06] pt-5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-ghost flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-turmeric" />
              <span>Subject Line</span>
            </label>
            <Link to="/subjects" className="text-[11px] text-turmeric hover:underline flex items-center gap-1 font-medium">
              <Plus className="w-3 h-3" /> Create New Subject
            </Link>
          </div>
          {subjects.length === 0 ? (
            <div className="p-4 rounded-xl bg-surface-raised border border-white/10 text-xs text-muted">
              No subjects found. <Link to="/subjects" className="text-turmeric underline">Create a subject</Link>.
            </div>
          ) : (
            <select
              value={subjectId}
              onChange={(e) => setSubjectId(Number(e.target.value))}
              className="w-full px-4 py-2.5 rounded-xl bg-surface-raised border border-white/10 text-ghost text-sm focus:outline-none focus:border-turmeric/60"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}: {s.text}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* 4. Resume Selection */}
        <div className="space-y-2 border-t border-white/[0.06] pt-5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-ghost flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-turmeric" />
              <span>PDF Resume (Attached to every mail)</span>
            </label>
            <Link to="/resumes" className="text-[11px] text-turmeric hover:underline flex items-center gap-1 font-medium">
              <Plus className="w-3 h-3" /> Upload New Resume
            </Link>
          </div>
          {resumes.length === 0 ? (
            <div className="p-4 rounded-xl bg-surface-raised border border-white/10 text-xs text-muted">
              No resumes uploaded yet. <Link to="/resumes" className="text-turmeric underline">Upload a resume</Link>.
            </div>
          ) : (
            <select
              value={resumeId}
              onChange={(e) => setResumeId(Number(e.target.value))}
              className="w-full px-4 py-2.5 rounded-xl bg-surface-raised border border-white/10 text-ghost text-sm focus:outline-none focus:border-turmeric/60"
            >
              {resumes.map((r) => (
                <option key={r.id} value={r.id}>
                  [{r.role_label}] {r.send_as_name} ({(r.size_bytes / 1024).toFixed(0)} KB)
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          onClick={handleNext}
          disabled={!listId}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-turmeric to-amber-500 text-obsidian font-semibold text-sm hover:brightness-110 transition-all shadow-glow disabled:opacity-40"
        >
          <span>Next: Select People</span>
          <ArrowRight className="w-4 h-4 stroke-[2.5]" />
        </button>
      </div>
    </div>
  );
};

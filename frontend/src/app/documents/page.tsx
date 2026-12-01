"use client";

import React, { useState, useEffect } from 'react';
import { FileText, Upload, Star, Eye } from 'lucide-react';
import { api } from '@/lib/api';
import { Resume } from '@/lib/types';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/components/ui/ToastProvider';

export default function DocumentsPage() {
  const { toast } = useToast();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [previewResume, setPreviewResume] = useState<Resume | null>(null);

  const [versionLabel, setVersionLabel] = useState('Master 2026');
  const [rawText, setRawText] = useState('');
  const [isPrimary, setIsPrimary] = useState(true);
  const [uploading, setUploading] = useState(false);

  const fetchResumes = () => {
    setLoading(true);
    api
      .getResumes()
      .then((res) => setResumes(res))
      .catch(() => setResumes([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchResumes();
  }, []);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);
    try {
      await api.uploadResume({
        raw_text: rawText,
        version_label: versionLabel,
        is_primary: isPrimary,
      });
      setShowUploadModal(false);
      setRawText('');
      fetchResumes();
      toast('Resume saved and skills indexed.', 'success');
    } catch (err: any) {
      toast(err.message || 'Unable to upload resume.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSetPrimary = async (id: string) => {
    try {
      await api.setPrimaryResume(id);
      fetchResumes();
      toast('Primary resume updated.', 'success');
    } catch (err: any) {
      toast(err.message || 'Unable to update primary resume.', 'error');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">Resumes</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage resume versions and extracted skills used for role matching.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowUploadModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-[13px] font-medium rounded-lg shadow-card self-start sm:self-auto"
        >
          <Upload className="w-4 h-4" aria-hidden="true" />
          <span>Add Resume Version</span>
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2].map((n) => (
            <div key={n} className="h-44 bg-white rounded-xl border border-slate-200 animate-pulse" />
          ))}
        </div>
      ) : resumes.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-card">
          <FileText className="w-9 h-9 mx-auto text-slate-300 mb-3" aria-hidden="true" />
          <h2 className="text-base font-semibold text-slate-800">No resumes uploaded</h2>
          <p className="text-sm text-slate-500 max-w-sm mx-auto mt-1 mb-4">
            Paste your primary resume so role matching and cover letter drafts pull from accurate experience.
          </p>
          <button
            type="button"
            onClick={() => setShowUploadModal(true)}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium rounded-lg"
          >
            Add Primary Resume
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {resumes.map((resume) => {
            const skills = resume.parsed_json?.extracted_skills || [];
            return (
              <div
                key={resume.id}
                className={`bg-white rounded-xl border p-5 space-y-4 shadow-card transition-colors ${
                  resume.is_primary ? 'border-emerald-500/80 ring-1 ring-emerald-500/15' : 'border-slate-200'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-sm font-semibold text-slate-900">
                        {resume.version_label}
                      </h2>
                      {resume.is_primary && (
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 inline-flex items-center gap-1">
                          <Star className="w-3 h-3 fill-emerald-600 text-emerald-600" aria-hidden="true" />
                          Primary
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-slate-400 font-mono block truncate mt-0.5">
                      {resume.file_name}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setPreviewResume(resume)}
                      className="text-xs text-slate-600 hover:text-slate-900 font-medium px-2.5 py-1 rounded-md border border-slate-200 hover:bg-slate-50 inline-flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Preview</span>
                    </button>
                    {!resume.is_primary && (
                      <button
                        type="button"
                        onClick={() => handleSetPrimary(resume.id)}
                        className="text-xs text-emerald-700 hover:text-emerald-800 font-medium px-2.5 py-1 rounded-md border border-emerald-200 bg-emerald-50 hover:bg-emerald-100/70"
                      >
                        Set Primary
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <span className="text-[11px] font-medium text-slate-500 block mb-2">
                    Extracted skills ({skills.length})
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {skills.map((skill) => (
                      <span
                        key={skill}
                        className="text-xs px-2 py-0.5 rounded bg-slate-50 text-slate-700 border border-slate-200/80"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400 tabular-nums">
                  <span>{resume.parsed_json?.word_count || 0} words</span>
                  <span>Added {new Date(resume.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Upload Modal */}
      <Modal
        open={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        title="Add Resume Version"
        subtitle="Paste your resume text to index skills and use it in application drafts."
      >
        <form onSubmit={handleUpload} className="space-y-4">
          <div>
            <label className="block text-[13px] font-medium text-slate-700 mb-1">
              Version Label *
            </label>
            <input
              type="text"
              required
              value={versionLabel}
              onChange={(e) => setVersionLabel(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-slate-700 mb-1">
              Resume Content *
            </label>
            <textarea
              required
              rows={8}
              placeholder="Paste full resume text..."
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-mono focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <label className="flex items-center gap-2 cursor-pointer text-sm text-slate-700">
            <input
              type="checkbox"
              checked={isPrimary}
              onChange={(e) => setIsPrimary(e.target.checked)}
              className="rounded text-emerald-600 focus:ring-emerald-500"
            />
            <span>Set as primary resume</span>
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowUploadModal(false)}
              className="px-4 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploading}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium disabled:opacity-60"
            >
              {uploading ? 'Saving...' : 'Save Resume'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Preview Modal */}
      <Modal
        open={Boolean(previewResume)}
        onClose={() => setPreviewResume(null)}
        title={previewResume?.version_label || 'Resume Preview'}
        subtitle={previewResume?.file_name}
        maxWidthClass="max-w-2xl"
      >
        {previewResume && (
          <pre className="whitespace-pre-wrap font-mono text-xs text-slate-800 bg-slate-50 border border-slate-200 rounded-lg p-4 leading-relaxed">
            {previewResume.raw_text}
          </pre>
        )}
      </Modal>
    </div>
  );
}

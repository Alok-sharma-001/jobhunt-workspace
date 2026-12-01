"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Briefcase,
  ExternalLink,
  FileCheck2,
  History,
  Copy,
  Check,
  LayoutGrid,
  List,
  Plus,
} from 'lucide-react';
import { api } from '@/lib/api';
import { Application, AuditLog } from '@/lib/types';
import { CompanyAvatar } from '@/components/ui/CompanyAvatar';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/components/ui/ToastProvider';
import { formatRelativeTime, formatSalaryRange, formatStageLabel } from '@/lib/format';

const STAGES = [
  { key: 'SAVED', label: 'Saved', dot: 'bg-slate-400', badge: 'bg-slate-100 text-slate-700 border-slate-200' },
  { key: 'PREPARING', label: 'Preparing', dot: 'bg-sky-500', badge: 'bg-sky-50 text-sky-700 border-sky-200' },
  { key: 'READY_TO_SUBMIT', label: 'Ready to Submit', dot: 'bg-amber-500', badge: 'bg-amber-50 text-amber-800 border-amber-200' },
  { key: 'SUBMITTED', label: 'Submitted', dot: 'bg-emerald-500', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  { key: 'INTERVIEWING', label: 'Interviewing', dot: 'bg-indigo-500', badge: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  { key: 'OFFER', label: 'Offer', dot: 'bg-emerald-700', badge: 'bg-emerald-100 text-emerald-900 border-emerald-300' },
  { key: 'REJECTED', label: 'Archived', dot: 'bg-slate-300', badge: 'bg-slate-100 text-slate-500 border-slate-200' },
];

const QUICK_REASONS = [
  'Submitted directly on company portal',
  'Completed recruiter phone screen',
  'Scheduled technical interview',
  'Drafted tailored cover letter',
];

export default function ApplicationsPage() {
  const { toast } = useToast();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'board' | 'list'>('board');

  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [auditApp, setAuditApp] = useState<Application | null>(null);
  const [statusDialogApp, setStatusDialogApp] = useState<Application | null>(null);
  const [targetStatus, setTargetStatus] = useState<string>('SUBMITTED');
  const [transitionReason, setTransitionReason] = useState<string>('');
  const [copiedCoverLetter, setCopiedCoverLetter] = useState(false);

  const fetchApplications = () => {
    setLoading(true);
    api
      .getApplications()
      .then((res) => setApplications(res))
      .catch(() => setApplications([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handlePreparePacket = async (appId: string) => {
    try {
      const updated = await api.preparePacket(appId);
      fetchApplications();
      setSelectedApp(updated);
      toast('Application packet prepared.', 'success');
    } catch (err: any) {
      toast(err.message || 'Unable to generate packet.', 'error');
    }
  };

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!statusDialogApp) return;

    try {
      await api.updateApplicationStatus(
        statusDialogApp.id,
        targetStatus,
        transitionReason || `Moved to ${formatStageLabel(targetStatus)}`
      );
      setStatusDialogApp(null);
      setTransitionReason('');
      fetchApplications();
      toast(`Updated status to ${formatStageLabel(targetStatus)}.`, 'success');
    } catch (err: any) {
      toast(err.message || 'Error updating status.', 'error');
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCoverLetter(true);
      toast('Cover letter copied to clipboard.', 'success');
      setTimeout(() => setCopiedCoverLetter(false), 2000);
    } catch {
      toast('Unable to copy to clipboard.', 'error');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">Applications</h1>
          <p className="text-sm text-slate-500 mt-1">
            Track roles from initial bookmark to offer, with tailored drafts and stage notes.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center bg-white p-1 rounded-lg border border-slate-200 shadow-card">
            <button
              type="button"
              onClick={() => setViewMode('board')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                viewMode === 'board'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Board</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                viewMode === 'list'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <List className="w-3.5 h-3.5" aria-hidden="true" />
              <span>List</span>
            </button>
          </div>

          <Link
            href="/discover"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium rounded-lg shadow-card transition-colors"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add Role</span>
          </Link>
        </div>
      </div>

      {/* Main Content */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-64 bg-white border border-slate-200 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : applications.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-card">
          <Briefcase className="w-9 h-9 mx-auto text-slate-300 mb-3" aria-hidden="true" />
          <h2 className="text-base font-semibold text-slate-800">No tracked applications</h2>
          <p className="text-sm text-slate-500 max-w-sm mx-auto mt-1 mb-4">
            Save a role from Discover to start tracking stages and preparing materials.
          </p>
          <Link
            href="/discover"
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium rounded-lg inline-block"
          >
            Discover Jobs
          </Link>
        </div>
      ) : viewMode === 'board' ? (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {STAGES.map((stage) => {
            const stageApps = applications.filter((a) => a.status === stage.key);
            return (
              <div
                key={stage.key}
                className="w-72 shrink-0 bg-slate-100/80 rounded-xl p-3 flex flex-col border border-slate-200/80"
              >
                <div className="flex items-center justify-between px-1.5 py-1 mb-2.5">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${stage.dot}`} aria-hidden="true" />
                    <span className="text-xs font-semibold text-slate-700">{stage.label}</span>
                  </div>
                  <span className="text-[11px] font-semibold font-mono tabular-nums px-2 py-0.5 rounded-md bg-white text-slate-600 border border-slate-200/80">
                    {stageApps.length}
                  </span>
                </div>

                <div className="space-y-2.5 flex-1">
                  {stageApps.length === 0 ? (
                    <div className="p-4 rounded-lg border border-dashed border-slate-300/80 text-center text-slate-400 text-xs">
                      No roles
                    </div>
                  ) : (
                    stageApps.map((app) => {
                      const salary = formatSalaryRange(
                        app.job?.salary_min,
                        app.job?.salary_max,
                        app.job?.currency
                      );
                      return (
                        <div
                          key={app.id}
                          className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-card hover:border-slate-300 transition-colors space-y-2.5"
                        >
                          <div className="flex items-start gap-2.5">
                            <CompanyAvatar name={app.job?.company_name} size="sm" />
                            <div className="min-w-0 flex-1">
                              <Link
                                href={`/jobs/${app.job_id}`}
                                className="text-[13px] font-semibold text-slate-900 hover:text-emerald-700 leading-snug block truncate"
                              >
                                {app.job?.title || 'Job Application'}
                              </Link>
                              <p className="text-xs text-slate-500 truncate">
                                {app.job?.company_name}
                                {salary ? ` · ${salary}` : ''}
                              </p>
                            </div>
                          </div>

                          {app.notes && (
                            <p className="text-xs text-slate-600 bg-slate-50 px-2.5 py-1.5 rounded-md border border-slate-100 line-clamp-2">
                              {app.notes}
                            </p>
                          )}

                          <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                            {app.submission_packet ? (
                              <button
                                type="button"
                                onClick={() => setSelectedApp(app)}
                                className="text-emerald-700 hover:text-emerald-800 font-medium inline-flex items-center gap-1"
                              >
                                <FileCheck2 className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Open Packet</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handlePreparePacket(app.id)}
                                className="text-slate-700 hover:text-emerald-700 font-medium"
                              >
                                Draft Packet
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => {
                                setStatusDialogApp(app);
                                setTargetStatus(
                                  app.status === 'SAVED' ? 'READY_TO_SUBMIT' : 'SUBMITTED'
                                );
                              }}
                              className="text-slate-500 hover:text-slate-900 font-medium"
                            >
                              Move &rarr;
                            </button>
                          </div>

                          <div className="flex items-center justify-between text-[11px] text-slate-400">
                            <span className="tabular-nums">
                              {formatRelativeTime(app.updated_at)}
                            </span>
                            <button
                              type="button"
                              onClick={() => setAuditApp(app)}
                              className="hover:text-slate-600 inline-flex items-center gap-1"
                            >
                              <History className="w-3 h-3" aria-hidden="true" />
                              <span>History ({app.audit_logs?.length || 0})</span>
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Role &amp; Company</th>
                  <th className="py-3 px-4">Stage</th>
                  <th className="py-3 px-4">Compensation</th>
                  <th className="py-3 px-4">Updated</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {applications.map((app) => {
                  const stageMeta = STAGES.find((s) => s.key === app.status);
                  const salary = formatSalaryRange(
                    app.job?.salary_min,
                    app.job?.salary_max,
                    app.job?.currency
                  );
                  return (
                    <tr key={app.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <CompanyAvatar name={app.job?.company_name} size="sm" />
                          <div>
                            <Link
                              href={`/jobs/${app.job_id}`}
                              className="font-medium text-slate-900 hover:text-emerald-700"
                            >
                              {app.job?.title || 'Job Application'}
                            </Link>
                            <div className="text-xs text-slate-500">{app.job?.company_name}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-0.5 rounded-md border ${
                            stageMeta?.badge || 'bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          {formatStageLabel(app.status)}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600 tabular-nums">
                        {salary || '—'}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-500 tabular-nums">
                        {formatRelativeTime(app.updated_at)}
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-3 text-xs">
                        {app.submission_packet ? (
                          <button
                            type="button"
                            onClick={() => setSelectedApp(app)}
                            className="text-emerald-700 hover:underline font-medium"
                          >
                            Packet
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handlePreparePacket(app.id)}
                            className="text-slate-700 hover:text-emerald-700 font-medium"
                          >
                            Draft
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setStatusDialogApp(app);
                            setTargetStatus(
                              app.status === 'SAVED' ? 'READY_TO_SUBMIT' : 'SUBMITTED'
                            );
                          }}
                          className="text-slate-600 hover:text-slate-900 font-medium"
                        >
                          Move
                        </button>
                        <button
                          type="button"
                          onClick={() => setAuditApp(app)}
                          className="text-slate-400 hover:text-slate-700"
                        >
                          History
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Application Packet Modal */}
      <Modal
        open={Boolean(selectedApp)}
        onClose={() => setSelectedApp(null)}
        title="Application Packet"
        subtitle={
          selectedApp
            ? `${selectedApp.job?.title} at ${selectedApp.job?.company_name}`
            : undefined
        }
        maxWidthClass="max-w-2xl"
      >
        {selectedApp && (
          <div className="space-y-5 text-sm">
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-[13px] text-slate-600 leading-relaxed">
              Drafted using your verified resume and profile preferences. Review and copy your materials before submitting directly on the company portal.
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Tailored Cover Letter
                </h3>
                <button
                  type="button"
                  onClick={() => copyToClipboard(selectedApp.cover_letter || '')}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md text-xs font-medium transition-colors"
                >
                  {copiedCoverLetter ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>{copiedCoverLetter ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <textarea
                readOnly
                rows={8}
                value={selectedApp.cover_letter || ''}
                className="w-full p-3.5 font-mono text-xs bg-slate-50 border border-slate-200 rounded-lg leading-relaxed text-slate-800 focus:outline-none"
              />
            </div>

            {selectedApp.submission_packet?.verified_answers && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                  Pre-filled Screening Responses
                </h3>
                <div className="bg-slate-50 border border-slate-200 rounded-lg divide-y divide-slate-200/70">
                  {Object.entries(selectedApp.submission_packet.verified_answers).map(
                    ([key, val]: any) => (
                      <div
                        key={key}
                        className="flex justify-between items-center gap-4 px-3.5 py-2.5 text-[13px]"
                      >
                        <span className="text-slate-600 capitalize">
                          {key.replace(/_/g, ' ')}
                        </span>
                        <strong className="text-slate-900 font-medium text-right">{val}</strong>
                      </div>
                    )
                  )}
                </div>
              </div>
            )}

            {selectedApp.submission_packet?.unverified_questions_flagged?.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-800 mb-2">
                  Needs your confirmation
                </h3>
                <ul className="list-disc list-inside bg-amber-50 border border-amber-200 rounded-lg p-3.5 text-[13px] text-amber-900 space-y-1">
                  {selectedApp.submission_packet.unverified_questions_flagged.map(
                    (q: string, idx: number) => (
                      <li key={idx}>{q}</li>
                    )
                  )}
                </ul>
              </div>
            )}

            <div className="pt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200">
              <a
                href={selectedApp.job?.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium text-xs shadow-card"
              >
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Open Application Portal</span>
              </a>

              <button
                type="button"
                onClick={() => {
                  const current = selectedApp;
                  setSelectedApp(null);
                  setStatusDialogApp(current);
                  setTargetStatus('SUBMITTED');
                }}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-medium text-xs"
              >
                Mark as Submitted &rarr;
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Status Update Modal */}
      <Modal
        open={Boolean(statusDialogApp)}
        onClose={() => setStatusDialogApp(null)}
        title="Move Application Stage"
        subtitle={statusDialogApp?.job?.company_name}
        maxWidthClass="max-w-md"
      >
        {statusDialogApp && (
          <form onSubmit={handleUpdateStatus} className="space-y-4">
            <div>
              <label className="block text-[13px] font-medium text-slate-700 mb-1">
                New Stage
              </label>
              <select
                value={targetStatus}
                onChange={(e) => setTargetStatus(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:border-emerald-500 focus:outline-none"
              >
                {STAGES.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[13px] font-medium text-slate-700 mb-1">
                Note / Reason *
              </label>
              <input
                type="text"
                required
                placeholder="What changed?"
                value={transitionReason}
                onChange={(e) => setTransitionReason(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-emerald-500 focus:outline-none"
              />
              <div className="flex flex-wrap gap-1.5 mt-2">
                {QUICK_REASONS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setTransitionReason(preset)}
                    className="text-[11px] px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setStatusDialogApp(null)}
                className="px-4 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium"
              >
                Save Update
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Activity History Modal */}
      <Modal
        open={Boolean(auditApp)}
        onClose={() => setAuditApp(null)}
        title="Activity History"
        subtitle={
          auditApp ? `${auditApp.job?.title} · ${auditApp.job?.company_name}` : undefined
        }
      >
        {auditApp && (
          <div className="space-y-3">
            {!auditApp.audit_logs?.length ? (
              <p className="text-sm text-slate-500">No recorded events yet.</p>
            ) : (
              auditApp.audit_logs.map((log: AuditLog) => (
                <div
                  key={log.id}
                  className="p-3.5 bg-slate-50 rounded-lg border border-slate-200/80 text-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900">
                      {log.from_status ? `${formatStageLabel(log.from_status)} → ` : ''}
                      {formatStageLabel(log.to_status)}
                    </span>
                    <span className="text-[11px] text-slate-400 font-mono tabular-nums">
                      {new Date(log.created_at).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-[13px] text-slate-600">{log.reason}</p>
                </div>
              ))
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

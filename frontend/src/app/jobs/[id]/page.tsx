"use client";

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Building,
  MapPin,
  ExternalLink,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  FileCheck2,
  ArrowLeft,
} from 'lucide-react';
import { api } from '@/lib/api';
import { Job, JobMatch } from '@/lib/types';
import { CompanyAvatar } from '@/components/ui/CompanyAvatar';
import { useToast } from '@/components/ui/ToastProvider';
import { formatRelativeTime, formatSalaryRange } from '@/lib/format';

export default function JobDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const jobId = params?.id as string;

  const [job, setJob] = useState<Job | null>(null);
  const [match, setMatch] = useState<JobMatch | null>(null);
  const [loading, setLoading] = useState(true);
  const [evaluating, setEvaluating] = useState(false);
  const [preparing, setPreparing] = useState(false);

  useEffect(() => {
    if (!jobId) return;
    setLoading(true);
    Promise.allSettled([api.getJob(jobId), api.getMatches()]).then(([jobRes, matchesRes]) => {
      if (jobRes.status === 'fulfilled') setJob(jobRes.value);
      if (matchesRes.status === 'fulfilled') {
        const found = matchesRes.value.find((m) => m.job_id === jobId);
        if (found) setMatch(found);
      }
      setLoading(false);
    });
  }, [jobId]);

  const handleEvaluate = async () => {
    if (!jobId) return;
    setEvaluating(true);
    try {
      const res = await api.evaluateJob(jobId);
      setMatch(res);
      toast(`Fit analysis complete (${res.overall_score}% match).`, 'success');
    } catch (err: any) {
      toast(err.message || 'Unable to run fit check.', 'error');
    } finally {
      setEvaluating(false);
    }
  };

  const handleTrackAndPrepare = async () => {
    if (!jobId) return;
    setPreparing(true);
    try {
      let app = await api.createApplication({ job_id: jobId }).catch(() => null);
      if (!app) {
        const apps = await api.getApplications();
        app = apps.find((a) => a.job_id === jobId) || null;
      }
      if (app) {
        await api.preparePacket(app.id);
        toast('Application packet drafted.', 'success');
        router.push('/applications');
      }
    } catch (err: any) {
      toast(err.message || 'Unable to prepare packet.', 'error');
    } finally {
      setPreparing(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto space-y-4">
        <div className="h-6 w-32 bg-slate-200 rounded animate-pulse" />
        <div className="h-64 bg-white rounded-xl border border-slate-200 animate-pulse" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-12 text-center max-w-lg mx-auto shadow-card">
        <Building className="w-9 h-9 mx-auto text-slate-300 mb-3" aria-hidden="true" />
        <h1 className="text-base font-semibold text-slate-800">Role not found</h1>
        <p className="text-sm text-slate-500 mt-1 mb-4">
          This listing may have expired or been removed.
        </p>
        <Link
          href="/discover"
          className="px-4 py-2 bg-emerald-600 text-white text-xs font-medium rounded-lg inline-block"
        >
          Back to Discover
        </Link>
      </div>
    );
  }

  const salary = formatSalaryRange(job.salary_min, job.salary_max, job.currency);

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      <Link
        href="/discover"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-500 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to Discover</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left: Role Description */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-6 shadow-card space-y-6">
          <div className="flex items-start gap-4 border-b border-slate-100 pb-5">
            <CompanyAvatar name={job.company_name} size="lg" />
            <div className="space-y-1.5 min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-semibold text-slate-900">{job.title}</h1>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-600 capitalize">
                  {job.source_type}
                </span>
              </div>
              <p className="text-sm font-medium text-slate-700">{job.company_name}</p>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-slate-500 pt-1">
                {job.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                    {job.location}
                  </span>
                )}
                {job.is_remote && (
                  <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded text-xs font-medium">
                    Remote
                  </span>
                )}
                {salary && (
                  <span className="font-semibold text-slate-800 tabular-nums">{salary}</span>
                )}
                <span className="text-xs text-slate-400 tabular-nums">
                  Posted {formatRelativeTime(job.discovered_at)}
                </span>
              </div>
            </div>
          </div>

          {job.requirements?.length > 0 && (
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
                Core Requirements
              </h2>
              <div className="flex flex-wrap gap-2">
                {job.requirements.map((req, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 rounded-md bg-slate-50 text-slate-700 border border-slate-200 text-xs font-medium"
                  >
                    {req}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
              About the Role
            </h2>
            <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {job.description}
            </div>
          </div>
        </div>

        {/* Right: Fit & Actions */}
        <aside className="space-y-4 lg:sticky lg:top-6">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-card space-y-4">
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleTrackAndPrepare}
                disabled={preparing}
                className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg inline-flex items-center justify-center gap-2 shadow-card transition-colors disabled:opacity-60"
              >
                <FileCheck2 className="w-4 h-4" aria-hidden="true" />
                <span>{preparing ? 'Preparing...' : 'Prepare Application'}</span>
              </button>

              <button
                type="button"
                onClick={handleEvaluate}
                disabled={evaluating}
                className="w-full py-2 px-4 bg-slate-50 hover:bg-slate-100 text-slate-800 border border-slate-200 text-[13px] font-medium rounded-lg inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
              >
                <Sparkles className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                <span>{evaluating ? 'Analyzing...' : match ? 'Re-run Fit Check' : 'Run Fit Check'}</span>
              </button>

              <a
                href={job.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2 px-4 bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 text-[13px] font-medium rounded-lg inline-flex items-center justify-center gap-2 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Open Original Posting</span>
              </a>
            </div>
          </div>

          {match && (
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-card space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900">Profile Fit</h2>
                <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold tabular-nums bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {match.overall_score}%
                </span>
              </div>

              <div className="space-y-2.5">
                {[
                  { label: 'Skills', value: match.skill_match_score },
                  { label: 'Title alignment', value: match.title_match_score },
                  { label: 'Experience', value: match.experience_match_score },
                ].map((m) => (
                  <div key={m.label}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-600">{m.label}</span>
                      <span className="font-semibold text-slate-900 tabular-nums">{m.value}%</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-600 rounded-full"
                        style={{ width: `${Math.min(100, m.value)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <p className="text-[13px] text-slate-600 leading-relaxed pt-1 border-t border-slate-100">
                {match.match_rationale}
              </p>

              <div className="space-y-2.5 pt-1">
                <div>
                  <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5 mb-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                    Matching ({match.matching_skills.length})
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {match.matching_skills.map((s) => (
                      <span
                        key={s}
                        className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200/70 text-[11px]"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5 mb-1.5">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                    Gaps ({match.missing_skills.length})
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {match.missing_skills.length === 0 ? (
                      <span className="text-xs text-emerald-700">No skill gaps</span>
                    ) : (
                      match.missing_skills.map((s) => (
                        <span
                          key={s}
                          className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200/70 text-[11px]"
                        >
                          {s}
                        </span>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

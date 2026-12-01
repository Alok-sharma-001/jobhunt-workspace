"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Briefcase,
  Sparkles,
  Search,
  ArrowRight,
  FileCheck2,
  MapPin,
  ChevronRight,
} from 'lucide-react';
import { api } from '@/lib/api';
import { Job, JobMatch, Application } from '@/lib/types';
import { CompanyAvatar } from '@/components/ui/CompanyAvatar';
import { formatRelativeTime, formatSalaryRange, formatStageLabel } from '@/lib/format';

const STAGE_PILL_STYLES: Record<string, string> = {
  SAVED: 'bg-slate-100 text-slate-700 border-slate-200',
  PREPARING: 'bg-sky-50 text-sky-700 border-sky-200',
  READY_TO_SUBMIT: 'bg-amber-50 text-amber-800 border-amber-200',
  SUBMITTED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  INTERVIEWING: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  OFFER: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  REJECTED: 'bg-slate-100 text-slate-500 border-slate-200',
};

export default function OverviewPage() {
  const [jobsTotal, setJobsTotal] = useState(0);
  const [matches, setMatches] = useState<JobMatch[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.allSettled([
      api.getJobs({ limit: 20 }),
      api.getMatches(),
      api.getApplications(),
    ]).then(([jobsRes, matchesRes, appsRes]) => {
      if (jobsRes.status === 'fulfilled') {
        setJobsTotal(jobsRes.value.total ?? jobsRes.value.items?.length ?? 0);
      }
      if (matchesRes.status === 'fulfilled') setMatches(matchesRes.value || []);
      if (appsRes.status === 'fulfilled') setApplications(appsRes.value || []);
      setLoading(false);
    });
  }, []);

  const activeApps = applications.filter((a) => !['REJECTED', 'WITHDRAWN'].includes(a.status));
  const readyApps = applications.filter((a) => a.status === 'READY_TO_SUBMIT');
  const interviewingApps = applications.filter((a) => a.status === 'INTERVIEWING');
  const submittedCount = applications.filter((a) =>
    ['SUBMITTED', 'INTERVIEWING', 'OFFER'].includes(a.status)
  ).length;
  const strongMatches = matches.filter((m) => m.overall_score >= 80);

  const pipelineCounts = [
    { key: 'SAVED', label: 'Saved', dot: 'bg-slate-400' },
    { key: 'READY_TO_SUBMIT', label: 'Ready', dot: 'bg-amber-500' },
    { key: 'SUBMITTED', label: 'Submitted', dot: 'bg-emerald-500' },
    { key: 'INTERVIEWING', label: 'Interviewing', dot: 'bg-indigo-500' },
    { key: 'OFFER', label: 'Offer', dot: 'bg-emerald-700' },
  ].map((stage) => ({
    ...stage,
    count: applications.filter((a) => a.status === stage.key).length,
  }));

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">Overview</h1>
          <p className="text-sm text-slate-500 mt-1">
            {loading
              ? 'Loading your search activity...'
              : `${activeApps.length} active application${activeApps.length === 1 ? '' : 's'} · ${interviewingApps.length} interviewing · ${readyApps.length} awaiting review`}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/applications"
            className="inline-flex items-center gap-2 px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-[13px] font-medium rounded-lg shadow-card transition-colors"
          >
            <Briefcase className="w-4 h-4 text-slate-500" aria-hidden="true" />
            <span>Pipeline ({applications.length})</span>
          </Link>
          <Link
            href="/discover"
            className="inline-flex items-center gap-2 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-[13px] font-medium rounded-lg shadow-card transition-colors"
          >
            <Search className="w-4 h-4" aria-hidden="true" />
            <span>Browse Jobs</span>
          </Link>
        </div>
      </div>

      {/* Pending Packet Notice */}
      {readyApps.length > 0 && (
        <div className="bg-white border border-slate-200 border-l-4 border-l-amber-500 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-card">
          <div className="flex items-start sm:items-center gap-3">
            <div className="p-2 bg-amber-50 rounded-lg text-amber-700 shrink-0">
              <FileCheck2 className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                {readyApps.length} application{readyApps.length > 1 ? 's' : ''} ready for final review
              </h2>
              <p className="text-[13px] text-slate-500 mt-0.5">
                Cover letter and pre-filled responses are drafted for{' '}
                <span className="font-medium text-slate-700">
                  {readyApps[0]?.job?.company_name || 'your saved role'}
                </span>
                {readyApps.length > 1 ? ` and ${readyApps.length - 1} more` : ''}.
              </p>
            </div>
          </div>
          <Link
            href="/applications"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium rounded-lg transition-colors shrink-0 self-start sm:self-center"
          >
            <span>Review</span>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          href="/discover"
          className="bg-white p-5 rounded-xl border border-slate-200 shadow-card hover:border-slate-300 transition-colors group"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium text-slate-500">Open Listings</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-500 transition-colors" aria-hidden="true" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-2xl font-semibold text-slate-900 tabular-nums">
              {loading ? '—' : jobsTotal}
            </span>
            <span className="text-xs text-slate-500">indexed roles</span>
          </div>
        </Link>

        <Link
          href="/recommendations"
          className="bg-white p-5 rounded-xl border border-slate-200 shadow-card hover:border-slate-300 transition-colors group"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium text-slate-500">Strong Matches (80%+)</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-500 transition-colors" aria-hidden="true" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-2xl font-semibold text-slate-900 tabular-nums">
              {loading ? '—' : strongMatches.length}
            </span>
            <span className="text-xs text-emerald-700 font-medium">high fit</span>
          </div>
        </Link>

        <Link
          href="/applications"
          className="bg-white p-5 rounded-xl border border-slate-200 shadow-card hover:border-slate-300 transition-colors group"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium text-slate-500">Active Pipeline</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-500 transition-colors" aria-hidden="true" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-2xl font-semibold text-slate-900 tabular-nums">
              {loading ? '—' : activeApps.length}
            </span>
            <span className="text-xs text-slate-500">in progress</span>
          </div>
        </Link>

        <Link
          href="/applications"
          className="bg-white p-5 rounded-xl border border-slate-200 shadow-card hover:border-slate-300 transition-colors group"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium text-slate-500">Submitted &amp; Beyond</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-500 transition-colors" aria-hidden="true" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-2xl font-semibold text-slate-900 tabular-nums">
              {loading ? '—' : submittedCount}
            </span>
            <span className="text-xs text-slate-500">
              {interviewingApps.length > 0 ? `${interviewingApps.length} interviewing` : 'sent'}
            </span>
          </div>
        </Link>
      </div>

      {/* Compact Stage Distribution Bar */}
      <div className="bg-white px-5 py-3.5 rounded-xl border border-slate-200 shadow-card flex flex-wrap items-center justify-between gap-4">
        <span className="text-xs font-medium text-slate-500">Pipeline breakdown</span>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          {pipelineCounts.map((s) => (
            <div key={s.key} className="flex items-center gap-2 text-[13px]">
              <span className={`w-2 h-2 rounded-full ${s.dot}`} aria-hidden="true" />
              <span className="text-slate-600">{s.label}</span>
              <span className="font-semibold font-mono tabular-nums text-slate-900">{s.count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Matches */}
        <section className="bg-white rounded-xl border border-slate-200 shadow-card overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600" aria-hidden="true" />
              <h2 className="font-semibold text-slate-900 text-sm">Matched Roles</h2>
            </div>
            <Link
              href="/recommendations"
              className="text-xs text-emerald-700 font-medium hover:text-emerald-800 inline-flex items-center gap-1"
            >
              <span>All matches ({matches.length})</span>
              <ArrowRight className="w-3 h-3" aria-hidden="true" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100 flex-1">
            {matches.length === 0 ? (
              <div className="p-10 text-center">
                <p className="text-sm font-medium text-slate-700">No evaluated matches yet</p>
                <p className="text-xs text-slate-500 mt-1">
                  Run a fit check on any role in Discover to compare it with your resume.
                </p>
                <Link
                  href="/discover"
                  className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline"
                >
                  Browse open roles <ArrowRight className="w-3 h-3" aria-hidden="true" />
                </Link>
              </div>
            ) : (
              matches.slice(0, 4).map((m) => {
                const salary = formatSalaryRange(m.job?.salary_min, m.job?.salary_max, m.job?.currency);
                return (
                  <Link
                    key={m.id}
                    href={`/jobs/${m.job_id}`}
                    className="block p-4 hover:bg-slate-50/80 transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <CompanyAvatar name={m.job?.company_name} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="text-sm font-medium text-slate-900 truncate">
                              {m.job?.title || 'Engineering Role'}
                            </h3>
                            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-slate-500 mt-0.5">
                              <span className="font-medium text-slate-700">
                                {m.job?.company_name}
                              </span>
                              {m.job?.location && (
                                <span className="inline-flex items-center gap-1">
                                  <MapPin className="w-3 h-3" aria-hidden="true" />
                                  {m.job.location}
                                </span>
                              )}
                              {salary && <span className="tabular-nums">{salary}</span>}
                            </div>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-md text-xs font-semibold tabular-nums shrink-0 ${
                              m.overall_score >= 85
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-slate-100 text-slate-700 border border-slate-200'
                            }`}
                          >
                            {m.overall_score}%
                          </span>
                        </div>
                        <p className="text-[13px] text-slate-600 mt-2 line-clamp-1">
                          {m.match_rationale}
                        </p>
                      </div>
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        </section>

        {/* Active Applications */}
        <section className="bg-white rounded-xl border border-slate-200 shadow-card overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-slate-600" aria-hidden="true" />
              <h2 className="font-semibold text-slate-900 text-sm">Recent Pipeline Activity</h2>
            </div>
            <Link
              href="/applications"
              className="text-xs text-emerald-700 font-medium hover:text-emerald-800 inline-flex items-center gap-1"
            >
              <span>Open board</span>
              <ArrowRight className="w-3 h-3" aria-hidden="true" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100 flex-1">
            {applications.length === 0 ? (
              <div className="p-10 text-center">
                <p className="text-sm font-medium text-slate-700">No applications tracked yet</p>
                <p className="text-xs text-slate-500 mt-1">
                  Save any job from Discover to start tracking stages and notes.
                </p>
              </div>
            ) : (
              applications.slice(0, 5).map((app) => (
                <div
                  key={app.id}
                  className="p-4 flex items-center justify-between gap-3 hover:bg-slate-50/80 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <CompanyAvatar name={app.job?.company_name} size="sm" />
                    <div className="min-w-0">
                      <Link
                        href={`/jobs/${app.job_id}`}
                        className="text-sm font-medium text-slate-900 hover:text-emerald-700 truncate block"
                      >
                        {app.job?.title || 'Job Application'}
                      </Link>
                      <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                        <span className="truncate">{app.job?.company_name}</span>
                        <span>·</span>
                        <span className="tabular-nums shrink-0">
                          {formatRelativeTime(app.updated_at)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <span
                      className={`text-[11px] font-medium px-2.5 py-0.5 rounded-md border ${
                        STAGE_PILL_STYLES[app.status] || 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {formatStageLabel(app.status)}
                    </span>
                    <Link
                      href="/applications"
                      className="text-xs text-slate-500 hover:text-slate-900 font-medium"
                    >
                      Open
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

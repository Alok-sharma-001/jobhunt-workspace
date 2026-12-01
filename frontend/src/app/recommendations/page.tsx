"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  FileCheck2,
  MapPin,
  ArrowRight,
} from 'lucide-react';
import { api } from '@/lib/api';
import { JobMatch } from '@/lib/types';
import { CompanyAvatar } from '@/components/ui/CompanyAvatar';
import { useToast } from '@/components/ui/ToastProvider';
import { formatSalaryRange } from '@/lib/format';

export default function RecommendationsPage() {
  const { toast } = useToast();
  const [matches, setMatches] = useState<JobMatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [minScore, setMinScore] = useState<number>(0);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [trackingId, setTrackingId] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    api
      .getMatches()
      .then((res) => {
        setMatches(res);
        if (res.length > 0) setExpandedId(res[0].id);
      })
      .catch(() => setMatches([]))
      .finally(() => setLoading(false));
  }, []);

  const handleTrackAndPrepare = async (jobId: string) => {
    setTrackingId(jobId);
    try {
      let app = await api.createApplication({ job_id: jobId }).catch(() => null);
      if (!app) {
        const apps = await api.getApplications();
        app = apps.find((a) => a.job_id === jobId) || null;
      }
      if (app) {
        await api.preparePacket(app.id);
        toast('Application packet drafted and moved to Ready to Submit.', 'success');
      }
    } catch (err: any) {
      toast(err.message || 'Unable to prepare application packet.', 'error');
    } finally {
      setTrackingId(null);
    }
  };

  const filteredMatches = matches.filter((m) => m.overall_score >= minScore);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">Matched Roles</h1>
          <p className="text-sm text-slate-500 mt-1">
            Roles scored against your resume skills, target titles, and years of experience.
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-white p-1 rounded-lg border border-slate-200 shadow-card self-start sm:self-auto">
          {[
            { label: 'All', min: 0 },
            { label: '80%+', min: 80 },
            { label: '90%+', min: 90 },
          ].map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => setMinScore(opt.min)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                minScore === opt.min
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="bg-white rounded-xl border border-slate-200 h-28 animate-pulse" />
          ))}
        </div>
      ) : filteredMatches.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-card">
          <Sparkles className="w-9 h-9 mx-auto text-emerald-500 mb-3" aria-hidden="true" />
          <h2 className="text-base font-semibold text-slate-800">No matches in this range</h2>
          <p className="text-sm text-slate-500 max-w-sm mx-auto mt-1 mb-4">
            Evaluate roles from Discover or lower the minimum score filter.
          </p>
          <Link
            href="/discover"
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium rounded-lg inline-flex items-center gap-1.5"
          >
            <span>Browse Jobs</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredMatches.map((match) => {
            const isExpanded = expandedId === match.id;
            const salary = formatSalaryRange(
              match.job?.salary_min,
              match.job?.salary_max,
              match.job?.currency
            );

            return (
              <div
                key={match.id}
                className="bg-white rounded-xl border border-slate-200 shadow-card overflow-hidden hover:border-slate-300 transition-colors"
              >
                <div className="p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex items-start gap-3.5 flex-1 min-w-0">
                    <CompanyAvatar name={match.job?.company_name} size="lg" />
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <Link
                          href={`/jobs/${match.job_id}`}
                          className="text-base font-semibold text-slate-900 hover:text-emerald-700 transition-colors"
                        >
                          {match.job?.title || 'Engineering Role'}
                        </Link>
                        <span
                          className={`px-2.5 py-0.5 rounded-md text-xs font-semibold tabular-nums border ${
                            match.overall_score >= 85
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          {match.overall_score}% match
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-slate-500">
                        <span className="font-medium text-slate-700">
                          {match.job?.company_name}
                        </span>
                        {match.job?.location && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                            {match.job.location}
                          </span>
                        )}
                        {salary && (
                          <span className="text-slate-700 font-medium tabular-nums">{salary}</span>
                        )}
                      </div>

                      {/* Sub-scores */}
                      <div className="flex flex-wrap items-center gap-4 pt-1.5 text-xs text-slate-500">
                        <span className="tabular-nums">
                          Skills{' '}
                          <strong className="text-slate-900 font-semibold">
                            {match.skill_match_score}%
                          </strong>
                        </span>
                        <span className="tabular-nums">
                          Title{' '}
                          <strong className="text-slate-900 font-semibold">
                            {match.title_match_score}%
                          </strong>
                        </span>
                        <span className="tabular-nums">
                          Experience{' '}
                          <strong className="text-slate-900 font-semibold">
                            {match.experience_match_score}%
                          </strong>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleTrackAndPrepare(match.job_id)}
                      disabled={trackingId === match.job_id}
                      className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium rounded-lg transition-colors inline-flex items-center gap-1.5 shadow-card disabled:opacity-60"
                    >
                      <FileCheck2 className="w-4 h-4" aria-hidden="true" />
                      <span>
                        {trackingId === match.job_id ? 'Drafting...' : 'Prepare Application'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : match.id)}
                      className="p-2 border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition-colors"
                      aria-expanded={isExpanded}
                      aria-label={isExpanded ? 'Hide match details' : 'Show match details'}
                    >
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="px-5 pb-5 pt-4 border-t border-slate-100 bg-slate-50/60 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {[
                        { label: 'Skills overlap', value: match.skill_match_score },
                        { label: 'Role & title alignment', value: match.title_match_score },
                        { label: 'Experience depth', value: match.experience_match_score },
                      ].map((metric) => (
                        <div
                          key={metric.label}
                          className="bg-white p-3 rounded-lg border border-slate-200/80"
                        >
                          <div className="flex items-center justify-between text-xs mb-1.5">
                            <span className="text-slate-600">{metric.label}</span>
                            <span className="font-semibold text-slate-900 tabular-nums">
                              {metric.value}%
                            </span>
                          </div>
                          <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-emerald-600 rounded-full"
                              style={{ width: `${Math.min(100, metric.value)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="bg-white p-3.5 rounded-lg border border-slate-200/80">
                      <h3 className="text-xs font-semibold text-slate-700 mb-1">Summary</h3>
                      <p className="text-[13px] text-slate-600 leading-relaxed">
                        {match.match_rationale}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="bg-white p-3.5 rounded-lg border border-slate-200/80">
                        <span className="text-xs font-semibold text-slate-800 flex items-center gap-1.5 mb-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                          Matching skills ({match.matching_skills.length})
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {match.matching_skills.length === 0 ? (
                            <span className="text-xs text-slate-400">None detected</span>
                          ) : (
                            match.matching_skills.map((s) => (
                              <span
                                key={s}
                                className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200/70 text-xs"
                              >
                                {s}
                              </span>
                            ))
                          )}
                        </div>
                      </div>

                      <div className="bg-white p-3.5 rounded-lg border border-slate-200/80">
                        <span className="text-xs font-semibold text-slate-800 flex items-center gap-1.5 mb-2">
                          <AlertCircle className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                          Missing or unlisted ({match.missing_skills.length})
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {match.missing_skills.length === 0 ? (
                            <span className="text-xs text-emerald-700 font-medium">
                              All listed requirements covered
                            </span>
                          ) : (
                            match.missing_skills.map((s) => (
                              <span
                                key={s}
                                className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200/70 text-xs"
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
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

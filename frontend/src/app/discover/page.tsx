"use client";

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Search,
  MapPin,
  Building,
  ExternalLink,
  Sparkles,
  Plus,
  Check,
  Bookmark,
} from 'lucide-react';
import { api } from '@/lib/api';
import { Job } from '@/lib/types';
import { CompanyAvatar } from '@/components/ui/CompanyAvatar';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/components/ui/ToastProvider';
import { formatRelativeTime, formatSalaryRange } from '@/lib/format';

function DiscoverContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const { toast } = useToast();

  const [jobs, setJobs] = useState<Job[]>([]);
  const [trackedJobIds, setTrackedJobIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState(initialQuery);
  const [isRemote, setIsRemote] = useState(false);
  const [sourceType, setSourceType] = useState('');
  const [savingJobId, setSavingJobId] = useState<string | null>(null);
  const [evaluatingJobId, setEvaluatingJobId] = useState<string | null>(null);

  // Add Job Modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCompany, setNewCompany] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newRemote, setNewRemote] = useState(true);
  const [newUrl, setNewUrl] = useState('');
  const [newDesc, setNewDesc] = useState('');

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  const fetchJobs = (qOverride?: string) => {
    setLoading(true);
    const activeQ = qOverride !== undefined ? qOverride : query;
    Promise.allSettled([
      api.getJobs({
        q: activeQ || undefined,
        is_remote: isRemote ? true : undefined,
        source_type: sourceType || undefined,
      }),
      api.getApplications(),
    ]).then(([jobsRes, appsRes]) => {
      if (jobsRes.status === 'fulfilled') setJobs(jobsRes.value.items || []);
      else setJobs([]);
      if (appsRes.status === 'fulfilled') {
        setTrackedJobIds(new Set(appsRes.value.map((a) => a.job_id)));
      }
      setLoading(false);
    });
  };

  useEffect(() => {
    fetchJobs(initialQuery || query);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRemote, sourceType, initialQuery]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchJobs();
  };

  const handleTrackJob = async (jobId: string) => {
    setSavingJobId(jobId);
    try {
      await api.createApplication({ job_id: jobId, submission_type: 'MANUAL_HANDOFF' });
      setTrackedJobIds((prev) => new Set(prev).add(jobId));
      toast('Added to your application pipeline.', 'success');
    } catch (err: any) {
      toast(err.message || 'Could not save job.', 'error');
    } finally {
      setSavingJobId(null);
    }
  };

  const handleEvaluate = async (jobId: string) => {
    setEvaluatingJobId(jobId);
    try {
      const match = await api.evaluateJob(jobId);
      toast(`Fit analysis complete (${match.overall_score}% match).`, 'success');
    } catch (err: any) {
      toast(err.message || 'Unable to run match check.', 'error');
    } finally {
      setEvaluatingJobId(null);
    }
  };

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createJob({
        title: newTitle,
        company_name: newCompany,
        location: newLocation || (newRemote ? 'Remote' : undefined),
        source_url: newUrl || 'https://careers.example.com',
        description: newDesc,
        source_type: 'manual',
        is_remote: newRemote,
      });
      setShowAddModal(false);
      setNewTitle('');
      setNewCompany('');
      setNewLocation('');
      setNewUrl('');
      setNewDesc('');
      fetchJobs();
      toast('Job listing added to your workspace.', 'success');
    } catch (err: any) {
      toast(err.message || 'Failed to add job.', 'error');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Page Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">Discover Jobs</h1>
          <p className="text-sm text-slate-500 mt-1">
            Search open engineering roles from connected job boards or add custom postings.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-[13px] font-medium rounded-lg shadow-card transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add Job Posting</span>
        </button>
      </div>

      {/* Search & Filters */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-card space-y-3">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              placeholder="Filter by role, company, or skill (e.g. Stripe, FastAPI, Staff)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors shrink-0"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { value: '', label: 'All sources' },
              { value: 'greenhouse', label: 'Greenhouse' },
              { value: 'lever', label: 'Lever' },
              { value: 'manual', label: 'Manual' },
            ].map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() => setSourceType(chip.value)}
                className={`px-3 py-1 rounded-md text-xs font-medium border transition-colors ${
                  sourceType === chip.value
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {chip.label}
              </button>
            ))}

            <label className="inline-flex items-center gap-2 px-3 py-1 rounded-md text-xs font-medium border border-slate-200 bg-white text-slate-700 cursor-pointer select-none hover:bg-slate-50">
              <input
                type="checkbox"
                checked={isRemote}
                onChange={(e) => setIsRemote(e.target.checked)}
                className="rounded text-emerald-600 focus:ring-emerald-500"
              />
              <span>Remote only</span>
            </label>
          </div>

          <span className="text-xs text-slate-500 tabular-nums">
            {loading ? 'Loading...' : `${jobs.length} role${jobs.length === 1 ? '' : 's'} shown`}
          </span>
        </div>
      </div>

      {/* Listings */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="bg-white p-5 rounded-xl border border-slate-200 h-28 animate-pulse" />
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-card">
          <Building className="w-9 h-9 mx-auto text-slate-300 mb-3" aria-hidden="true" />
          <h2 className="text-base font-semibold text-slate-800">No matching roles</h2>
          <p className="text-sm text-slate-500 max-w-sm mx-auto mt-1 mb-4">
            Try clearing your filters or paste a job posting URL directly.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setIsRemote(false);
              setSourceType('');
              fetchJobs('');
            }}
            className="px-4 py-2 bg-slate-900 text-white text-xs font-medium rounded-lg"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {jobs.map((job) => {
            const salary = formatSalaryRange(job.salary_min, job.salary_max, job.currency);
            const isTracked = trackedJobIds.has(job.id);
            return (
              <article
                key={job.id}
                className="bg-white p-5 rounded-xl border border-slate-200 shadow-card hover:border-slate-300 transition-colors flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
              >
                <div className="flex items-start gap-3.5 flex-1 min-w-0">
                  <CompanyAvatar name={job.company_name} size="lg" />
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/jobs/${job.id}`}
                        className="text-base font-semibold text-slate-900 hover:text-emerald-700 transition-colors"
                      >
                        {job.title}
                      </Link>
                      {job.is_remote && (
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                          Remote
                        </span>
                      )}
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 capitalize">
                        {job.source_type}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-slate-500">
                      <span className="font-medium text-slate-700">{job.company_name}</span>
                      {job.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                          {job.location}
                        </span>
                      )}
                      {salary && (
                        <span className="font-medium text-slate-700 tabular-nums">{salary}</span>
                      )}
                      <span className="text-xs text-slate-400 tabular-nums">
                        {formatRelativeTime(job.discovered_at)}
                      </span>
                    </div>

                    <p className="text-[13px] text-slate-600 line-clamp-2 leading-relaxed">
                      {job.description}
                    </p>

                    {job.requirements?.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        {job.requirements.slice(0, 5).map((req) => (
                          <span
                            key={req}
                            className="text-[11px] px-2 py-0.5 rounded bg-slate-50 text-slate-600 border border-slate-200/80"
                          >
                            {req}
                          </span>
                        ))}
                        {job.requirements.length > 5 && (
                          <span className="text-[11px] text-slate-400">
                            +{job.requirements.length - 5} more
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0 lg:pl-4">
                  <button
                    type="button"
                    onClick={() => handleEvaluate(job.id)}
                    disabled={evaluatingJobId === job.id}
                    className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-medium rounded-lg transition-colors inline-flex items-center gap-1.5 disabled:opacity-60"
                  >
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{evaluatingJobId === job.id ? 'Checking...' : 'Check Fit'}</span>
                  </button>

                  {isTracked ? (
                    <Link
                      href="/applications"
                      className="px-3 py-1.5 bg-slate-100 text-slate-700 border border-slate-200 text-xs font-medium rounded-lg inline-flex items-center gap-1.5 hover:bg-slate-200/70"
                    >
                      <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                      <span>In Pipeline</span>
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleTrackJob(job.id)}
                      disabled={savingJobId === job.id}
                      className="px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-medium rounded-lg transition-colors inline-flex items-center gap-1.5"
                    >
                      <Bookmark className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                      <span>{savingJobId === job.id ? 'Saving...' : 'Save'}</span>
                    </button>
                  )}

                  <a
                    href={job.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
                    title="Open original posting"
                    aria-label={`Open ${job.title} at ${job.company_name} in a new tab`}
                  >
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Add Custom Job Modal */}
      <Modal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add Job Posting"
        subtitle="Save a role from any company career page to evaluate fit and track progress."
      >
        <form onSubmit={handleCreateJob} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[13px] font-medium text-slate-700 mb-1">
                Job Title *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Senior Backend Engineer"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[13px] font-medium text-slate-700 mb-1">
                Company *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Linear"
                value={newCompany}
                onChange={(e) => setNewCompany(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
            <div>
              <label className="block text-[13px] font-medium text-slate-700 mb-1">
                Location
              </label>
              <input
                type="text"
                placeholder="e.g. San Francisco, CA or Remote"
                value={newLocation}
                onChange={(e) => setNewLocation(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <label className="flex items-center gap-2 py-2 px-3 border border-slate-200 rounded-lg text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={newRemote}
                onChange={(e) => setNewRemote(e.target.checked)}
                className="rounded text-emerald-600 focus:ring-emerald-500"
              />
              <span>Remote eligible</span>
            </label>
          </div>

          <div>
            <label className="block text-[13px] font-medium text-slate-700 mb-1">
              Posting URL *
            </label>
            <input
              type="url"
              required
              placeholder="https://..."
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-slate-700 mb-1">
              Job Description *
            </label>
            <textarea
              required
              rows={4}
              placeholder="Paste the job summary and requirements..."
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowAddModal(false)}
              className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium"
            >
              Save Posting
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default function DiscoverPage() {
  return (
    <Suspense fallback={<div className="text-sm text-slate-500 py-8">Loading roles...</div>}>
      <DiscoverContent />
    </Suspense>
  );
}

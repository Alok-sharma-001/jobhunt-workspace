"use client";

import React from 'react';
import { Activity, CheckCircle2, Clock } from 'lucide-react';

const ACTIVITY_LOGS = [
  {
    id: '1',
    event: 'Match score computed',
    target: 'Databricks · Senior Full Stack Engineer',
    timestamp: 'Today · 11:20 AM',
    duration: '140ms',
    summary:
      'Evaluated 6 role requirements against your primary resume and profile experience.',
    tags: ['Skills: 100%', 'Title: 90%', 'Overall: 94%'],
  },
  {
    id: '2',
    event: 'Application packet drafted',
    target: 'Databricks · Workspace Platform',
    timestamp: 'Today · 10:45 AM',
    duration: '1.2s',
    summary:
      'Generated tailored cover letter and pre-filled 4 screening responses from Master Resume — 2026.',
    tags: ['Cover letter', 'ATS Q&A', 'Moved to Ready'],
  },
  {
    id: '3',
    event: 'Job board sync completed',
    target: 'Greenhouse & Lever feeds',
    timestamp: 'Today · 8:00 AM',
    duration: '3.4s',
    summary:
      'Polled configured public employer boards and deduplicated against existing listings.',
    tags: ['5 active roles', 'Rate limited'],
  },
  {
    id: '4',
    event: 'Email thread matched',
    target: 'Stripe Recruiting',
    timestamp: 'Yesterday · 4:15 PM',
    duration: '210ms',
    summary:
      'Matched incoming recruiting email to Staff Backend Systems Engineer and flagged interview invite.',
    tags: ['Interview invite', 'Calendar synced'],
  },
];

export default function AgentActivityPage() {
  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">Activity Log</h1>
        <p className="text-sm text-slate-500 mt-1">
          Background sync runs, match evaluations, and draft generation events.
        </p>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-card">
          <span className="text-xs font-medium text-slate-500">Sync Cadence</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-semibold text-slate-900 tabular-nums">Every 6h</span>
            <span className="text-xs text-emerald-700 font-medium">Active</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">Public ATS board polling</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-card">
          <span className="text-xs font-medium text-slate-500">Submission Mode</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-semibold text-slate-900">Manual Review</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">Drafts require confirmation before sending</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-card">
          <span className="text-xs font-medium text-slate-500">Events Recorded</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-semibold text-slate-900 tabular-nums">
              {ACTIVITY_LOGS.length}
            </span>
            <span className="text-xs text-slate-500">last 48 hours</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">All checks completed cleanly</p>
        </div>
      </div>

      {/* Event Feed */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-card overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-slate-500" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-slate-900">Recent Events</h2>
          </div>
          <span className="text-xs text-slate-400">Chronological</span>
        </div>

        <div className="divide-y divide-slate-100">
          {ACTIVITY_LOGS.map((log) => (
            <div key={log.id} className="p-5 hover:bg-slate-50/60 transition-colors space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                  <span className="font-semibold text-sm text-slate-900">{log.event}</span>
                  <span className="text-xs text-slate-400">·</span>
                  <span className="text-xs font-medium text-slate-600">{log.target}</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-400 tabular-nums">
                  <span className="font-mono">{log.duration}</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" aria-hidden="true" />
                    {log.timestamp}
                  </span>
                </div>
              </div>

              <p className="text-[13px] text-slate-600 leading-relaxed pl-6">{log.summary}</p>

              <div className="flex flex-wrap gap-1.5 pl-6 pt-0.5">
                {log.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200/70"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

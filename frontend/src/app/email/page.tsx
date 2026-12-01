"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { CompanyAvatar } from '@/components/ui/CompanyAvatar';

interface ThreadItem {
  id: string;
  sender: string;
  company: string;
  subject: string;
  snippet: string;
  category: 'Interview' | 'Receipt';
  actionTaken: string;
  timestamp: string;
}

const THREADS: ThreadItem[] = [
  {
    id: '1',
    sender: 'recruiting@stripe.com',
    company: 'Stripe',
    subject: 'Stripe — Invitation to Technical Screen (Alok Sharma)',
    snippet:
      'Hi Alok, thanks for sharing your background for the Staff Backend Systems Engineer role. Our engineering lead would love to schedule a 60-minute deep dive this Thursday.',
    category: 'Interview',
    actionTaken: 'Updated pipeline stage to Interviewing',
    timestamp: 'Today · 9:42 AM',
  },
  {
    id: '2',
    sender: 'no-reply@greenhouse.io',
    company: 'Vercel',
    subject: 'Application Received — Staff Frontend Infrastructure Engineer',
    snippet:
      'Thanks for applying to Vercel! We have received your application materials and our recruiting team will review your profile shortly.',
    category: 'Receipt',
    actionTaken: 'Verified Submitted status from ATS confirmation',
    timestamp: 'Yesterday · 4:15 PM',
  },
  {
    id: '3',
    sender: 'talent@databricks.com',
    company: 'Databricks',
    subject: 'Confirmed: Round 2 Systems & Concurrency Screen',
    snippet:
      'Hi Alok, your technical screen with Sarah Chen is confirmed for tomorrow at 10:30 AM PST. Please use the Google Meet link attached in the calendar invite.',
    category: 'Interview',
    actionTaken: 'Added interview event to calendar',
    timestamp: '2d ago',
  },
];

export default function EmailActivityPage() {
  const [filter, setFilter] = useState<'All' | 'Interview' | 'Receipt'>('All');

  const filtered =
    filter === 'All' ? THREADS : THREADS.filter((t) => t.category === filter);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">Recruiter Inbox</h1>
          <p className="text-sm text-slate-500 mt-1">
            Filtered recruiter replies and ATS confirmations linked to your active applications.
          </p>
        </div>

        <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-slate-200 shadow-card self-start sm:self-auto">
          {(['All', 'Interview', 'Receipt'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                filter === tab ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab === 'All' ? 'All threads' : `${tab}s`}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-[13px] text-slate-600 shadow-card">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500" aria-hidden="true" />
          <span>Read-only filter active for Greenhouse, Lever, and tracked company domains.</span>
        </div>
        <Link href="/integrations" className="text-emerald-700 hover:underline font-medium text-xs">
          Manage email permissions &rarr;
        </Link>
      </div>

      <div className="space-y-3">
        {filtered.map((t) => (
          <article
            key={t.id}
            className="bg-white p-5 rounded-xl border border-slate-200 shadow-card space-y-3"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3 min-w-0">
                <CompanyAvatar name={t.company} />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-slate-800">{t.company}</span>
                    <span className="text-xs text-slate-400 font-mono truncate">{t.sender}</span>
                  </div>
                  <h2 className="text-sm font-semibold text-slate-900 mt-0.5">{t.subject}</h2>
                </div>
              </div>
              <span className="text-xs text-slate-400 tabular-nums shrink-0">{t.timestamp}</span>
            </div>

            <p className="text-[13px] text-slate-600 bg-slate-50/80 px-3.5 py-2.5 rounded-lg border border-slate-100 leading-relaxed">
              {t.snippet}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1 border-t border-slate-100">
              <span className="text-emerald-700 font-medium inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                {t.actionTaken}
              </span>
              <span
                className={`px-2 py-0.5 rounded-md text-[11px] font-medium border ${
                  t.category === 'Interview'
                    ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                    : 'bg-slate-100 text-slate-600 border-slate-200'
                }`}
              >
                {t.category}
              </span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

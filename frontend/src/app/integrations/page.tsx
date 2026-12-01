"use client";

import React, { useState } from 'react';
import { Shield } from 'lucide-react';
import { useToast } from '@/components/ui/ToastProvider';

interface Connector {
  id: string;
  name: string;
  category: string;
  enabled: boolean;
  auth: string;
  description: string;
  scope: string;
}

const INITIAL_CONNECTORS: Connector[] = [
  {
    id: 'greenhouse',
    name: 'Greenhouse Job Boards',
    category: 'Job Discovery',
    enabled: true,
    auth: 'Public Read-Only API',
    description:
      'Pulls open engineering listings directly from public Greenhouse company boards.',
    scope: 'Read public postings',
  },
  {
    id: 'lever',
    name: 'Lever Postings',
    category: 'Job Discovery',
    enabled: true,
    auth: 'Public Read-Only API',
    description:
      'Syncs published roles and locations from Lever-hosted company career pages.',
    scope: 'Read public postings',
  },
  {
    id: 'adzuna',
    name: 'Adzuna Search Feed',
    category: 'Job Discovery',
    enabled: false,
    auth: 'API Key',
    description:
      'Optional aggregator feed for regional salary benchmarks and broader search volume.',
    scope: 'Search API',
  },
  {
    id: 'gmail-oauth',
    name: 'Recruiter Inbox Sync',
    category: 'Email',
    enabled: true,
    auth: 'OAuth 2.0 (Read-Only)',
    description:
      'Watches for ATS receipts and interview scheduling emails matching your tracked companies.',
    scope: 'gmail.readonly (filtered)',
  },
];

export default function IntegrationsPage() {
  const { toast } = useToast();
  const [connectors, setConnectors] = useState<Connector[]>(INITIAL_CONNECTORS);

  const toggleConnector = (id: string) => {
    setConnectors((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        const next = !c.enabled;
        toast(`${c.name} ${next ? 'enabled' : 'paused'}.`, 'info');
        return { ...c, enabled: next };
      })
    );
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">Integrations</h1>
        <p className="text-sm text-slate-500 mt-1">
          Connected job boards, email filters, and read-only permission boundaries.
        </p>
      </div>

      <div className="bg-white border border-slate-200 border-l-4 border-l-emerald-600 rounded-xl p-4 flex items-start gap-3 shadow-card">
        <Shield className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-[13px] text-slate-600 leading-relaxed">
          <strong className="font-semibold text-slate-900">Read-only discovery &amp; manual submit:</strong>{' '}
          Connectors only pull public listings and read filtered ATS threads. Final job applications are always reviewed and submitted by you.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {connectors.map((c) => (
          <div
            key={c.id}
            className="bg-white p-5 rounded-xl border border-slate-200 shadow-card flex flex-col justify-between gap-4"
          >
            <div className="space-y-2.5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                    {c.category}
                  </span>
                  <h2 className="text-sm font-semibold text-slate-900 mt-2">{c.name}</h2>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={c.enabled}
                  onClick={() => toggleConnector(c.id)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                    c.enabled
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100/70'
                      : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {c.enabled ? 'Active' : 'Paused'}
                </button>
              </div>

              <p className="text-[13px] text-slate-600 leading-relaxed">{c.description}</p>
            </div>

            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span>
                Auth: <strong className="text-slate-700 font-medium">{c.auth}</strong>
              </span>
              <span>
                Scope: <strong className="text-slate-700 font-medium font-mono text-[11px]">{c.scope}</strong>
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

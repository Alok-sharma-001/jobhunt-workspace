"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Search,
  Sparkles,
  Briefcase,
  Calendar,
  FileText,
  Mail,
  Bell,
  Activity,
  Layers,
  Settings,
  X,
  Compass,
} from 'lucide-react';

interface NavSection {
  label: string;
  items: {
    name: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
    badgeKey?: 'notifications' | 'applications';
  }[];
}

const NAV_SECTIONS: NavSection[] = [
  {
    label: 'Workspace',
    items: [
      { name: 'Overview', href: '/', icon: LayoutDashboard },
      { name: 'Discover Jobs', href: '/discover', icon: Search },
      { name: 'Matched Roles', href: '/recommendations', icon: Sparkles },
      { name: 'Applications', href: '/applications', icon: Briefcase, badgeKey: 'applications' },
      { name: 'Interviews', href: '/calendar', icon: Calendar },
    ],
  },
  {
    label: 'Materials & Inbox',
    items: [
      { name: 'Resumes', href: '/documents', icon: FileText },
      { name: 'Recruiter Inbox', href: '/email', icon: Mail },
      { name: 'Notifications', href: '/notifications', icon: Bell, badgeKey: 'notifications' },
    ],
  },
  {
    label: 'System',
    items: [
      { name: 'Activity Log', href: '/agent', icon: Activity },
      { name: 'Integrations', href: '/integrations', icon: Layers },
      { name: 'Profile & Settings', href: '/settings', icon: Settings },
    ],
  },
];

interface SidebarProps {
  unreadCount?: number;
  activeAppsCount?: number;
  candidateName?: string;
  candidateHeadline?: string;
  onNavigate?: () => void;
  showCloseButton?: boolean;
  onClose?: () => void;
}

export function Sidebar({
  unreadCount = 0,
  activeAppsCount = 0,
  candidateName = 'Alok Sharma',
  candidateHeadline = 'Full-Stack Developer',
  onNavigate,
  showCloseButton = false,
  onClose,
}: SidebarProps) {
  const pathname = usePathname();

  const initials = candidateName
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase() || 'AM';

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col border-r border-slate-800/90 h-full shrink-0 select-none">
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-5 border-b border-slate-800/80 shrink-0">
        <Link href="/" onClick={onNavigate} className="flex items-center gap-2.5 group">
          <div className="h-8 w-8 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center border border-emerald-500/30 group-hover:bg-emerald-500/20 transition-colors">
            <Compass className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <span className="font-semibold text-white text-[15px] tracking-tight block leading-none">
              JobHunt
            </span>
            <span className="text-[11px] text-slate-400 block mt-1 leading-none">
              Career Workspace
            </span>
          </div>
        </Link>

        {showCloseButton && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 lg:hidden"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Navigation Sections */}
      <nav aria-label="Primary navigation" className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">
        {NAV_SECTIONS.map((section) => (
          <div key={section.label}>
            <div className="px-3 mb-1.5 text-[11px] font-medium uppercase tracking-wider text-slate-500">
              {section.label}
            </div>
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const isActive =
                  item.href === '/'
                    ? pathname === '/'
                    : pathname === item.href || pathname.startsWith(`${item.href}/`);
                const Icon = item.icon;
                const badgeCount =
                  item.badgeKey === 'notifications'
                    ? unreadCount
                    : item.badgeKey === 'applications'
                    ? activeAppsCount
                    : 0;

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={onNavigate}
                    className={`flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                      isActive
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 border border-transparent'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-emerald-400' : 'text-slate-400'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{item.name}</span>
                    </span>
                    {badgeCount > 0 && (
                      <span
                        className={`text-[11px] font-mono tabular-nums px-1.5 py-0.5 rounded-md ${
                          isActive
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {badgeCount}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Candidate Workspace Footer */}
      <div className="p-3 border-t border-slate-800/80 bg-slate-950/30 shrink-0">
        <Link
          href="/settings"
          onClick={onNavigate}
          className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-800/60 transition-colors"
        >
          <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 text-slate-200 flex items-center justify-center text-xs font-semibold shrink-0">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-medium text-slate-100 truncate leading-tight">
              {candidateName}
            </p>
            <p className="text-[11px] text-slate-400 truncate mt-0.5 leading-tight">
              {candidateHeadline}
            </p>
          </div>
        </Link>
      </div>
    </aside>
  );
}

"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Bell, Search, Menu, LogIn, CheckCircle2, CloudOff } from 'lucide-react';
import { api, WorkspaceMode, clearStoredToken } from '@/lib/api';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/components/ui/ToastProvider';

interface HeaderProps {
  unreadCount: number;
  mode: WorkspaceMode;
  onModeChange: (mode: WorkspaceMode) => void;
  onOpenMenu: () => void;
  candidateName?: string;
}

export function Header({
  unreadCount,
  mode,
  onModeChange,
  onOpenMenu,
  candidateName = 'Alok Sharma',
}: HeaderProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [email, setEmail] = useState('candidate@example.com');
  const [password, setPassword] = useState('Password123!');
  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      router.push('/discover');
      return;
    }
    router.push(`/discover?q=${encodeURIComponent(trimmed)}`);
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setSigningIn(true);
    try {
      await api.login({ email, password });
      onModeChange('live');
      setAuthModalOpen(false);
      toast('Signed in to live backend workspace.', 'success');
      router.refresh();
    } catch (err: any) {
      toast(
        err?.message === 'Failed to fetch'
          ? 'Backend API at localhost:8000 is unreachable. Continuing in local preview.'
          : err?.message || 'Unable to sign in.',
        'error'
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleDisconnect = () => {
    clearStoredToken();
    onModeChange('preview');
    setAuthModalOpen(false);
    toast('Switched to local preview workspace.', 'info');
  };

  const initials = candidateName
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase() || 'AM';

  return (
    <>
      <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 flex-1 max-w-md">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Open navigation menu"
            className="p-2 -ml-1 rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>

          <form onSubmit={handleSearch} className="relative flex-1">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search roles, companies, skills..."
              aria-label="Quick job search"
              className="w-full h-9 pl-9 pr-14 rounded-lg border border-slate-200 bg-slate-50/70 text-[13px] text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-emerald-500 focus:outline-none transition-colors"
            />
            <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono text-slate-400 bg-white border border-slate-200 rounded absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
              ⌘K
            </kbd>
          </form>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
              mode === 'live'
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100/70'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
            title={mode === 'live' ? 'Connected to FastAPI backend' : 'Using local preview data — click to connect backend'}
          >
            {mode === 'live' ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
            ) : (
              <CloudOff className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">
              {mode === 'live' ? 'API Connected' : 'Local Preview'}
            </span>
          </button>

          <Link
            href="/notifications"
            className="relative p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
            aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
          >
            <Bell className="w-[18px] h-[18px]" aria-hidden="true" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 bg-emerald-600 text-white text-[10px] font-semibold font-mono tabular-nums rounded-full flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </Link>

          <div className="h-5 w-px bg-slate-200 hidden sm:block" aria-hidden="true" />

          <Link
            href="/settings"
            className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-lg hover:bg-slate-100/80 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs font-semibold">
              {initials}
            </div>
            <div className="text-left hidden md:block">
              <span className="block text-[13px] font-medium text-slate-800 leading-tight">
                {candidateName}
              </span>
              <span className="block text-[11px] text-slate-500 leading-tight">
                Profile &amp; Preferences
              </span>
            </div>
          </Link>
        </div>
      </header>

      <Modal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        title="Backend Workspace Session"
        subtitle="Connect to the local FastAPI server or continue in offline preview."
        maxWidthClass="max-w-md"
      >
        {mode === 'live' ? (
          <div className="space-y-4">
            <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-900">
              Your session is authenticated against the live backend API.
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAuthModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleDisconnect}
                className="px-4 py-2 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800"
              >
                Switch to Local Preview
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSignIn} className="space-y-4">
            <p className="text-[13px] text-slate-600 leading-relaxed">
              The dashboard is currently running on local browser storage. If your FastAPI backend is running on port 8000, sign in with your candidate credentials to sync live data.
            </p>
            <div>
              <label className="block text-[13px] font-medium text-slate-700 mb-1">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[13px] font-medium text-slate-700 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAuthModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50"
              >
                Stay in Preview
              </button>
              <button
                type="submit"
                disabled={signingIn}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg disabled:opacity-60"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                <span>{signingIn ? 'Connecting...' : 'Sign In'}</span>
              </button>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}

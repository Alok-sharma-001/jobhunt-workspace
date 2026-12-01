"use client";

import React, { useState, useEffect } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { api, WorkspaceMode } from '@/lib/api';

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [activeAppsCount, setActiveAppsCount] = useState(0);
  const [candidateHeadline, setCandidateHeadline] = useState('Full-Stack Developer');
  const [mode, setMode] = useState<WorkspaceMode>('preview');

  useEffect(() => {
    let active = true;

    Promise.allSettled([
      api.getHealth(),
      api.getNotifications(),
      api.getApplications(),
      api.getProfile(),
    ]).then(([healthRes, notifsRes, appsRes, profRes]) => {
      if (!active) return;
      if (healthRes.status === 'fulfilled') {
        setMode(healthRes.value.mode);
      }
      if (notifsRes.status === 'fulfilled') {
        setUnreadCount(notifsRes.value.filter((n) => !n.is_read).length);
      }
      if (appsRes.status === 'fulfilled') {
        setActiveAppsCount(
          appsRes.value.filter((a) => !['REJECTED', 'WITHDRAWN'].includes(a.status)).length
        );
      }
      if (profRes.status === 'fulfilled' && profRes.value?.headline) {
        setCandidateHeadline(profRes.value.headline);
      }
    });

    return () => {
      active = false;
    };
  }, [mode]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {/* Desktop Sidebar */}
      <div className="hidden lg:flex h-full shrink-0">
        <Sidebar
          unreadCount={unreadCount}
          activeAppsCount={activeAppsCount}
          candidateHeadline={candidateHeadline}
        />
      </div>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 h-full">
            <Sidebar
              unreadCount={unreadCount}
              activeAppsCount={activeAppsCount}
              candidateHeadline={candidateHeadline}
              showCloseButton
              onClose={() => setMobileMenuOpen(false)}
              onNavigate={() => setMobileMenuOpen(false)}
            />
          </div>
        </div>
      )}

      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Header
          unreadCount={unreadCount}
          mode={mode}
          onModeChange={setMode}
          onOpenMenu={() => setMobileMenuOpen(true)}
        />
        <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
          {children}
        </main>
      </div>
    </div>
  );
}

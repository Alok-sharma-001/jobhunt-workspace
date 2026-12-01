"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Bell, CheckCircle2, AlertTriangle, Info, Check } from 'lucide-react';
import { api } from '@/lib/api';
import { Notification } from '@/lib/types';
import { useToast } from '@/components/ui/ToastProvider';
import { formatRelativeTime } from '@/lib/format';

export default function NotificationsPage() {
  const { toast } = useToast();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const fetchNotifs = () => {
    setLoading(true);
    api
      .getNotifications()
      .then((res) => setNotifications(res))
      .catch(() => setNotifications([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchNotifs();
  }, []);

  const handleMarkRead = async (id: string) => {
    try {
      await api.markNotificationRead(id);
      fetchNotifs();
    } catch (err: any) {
      toast(err.message || 'Unable to update notification.', 'error');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.markAllNotificationsRead();
      fetchNotifs();
      toast('All notifications marked as read.', 'success');
    } catch (err: any) {
      toast(err.message || 'Unable to update notifications.', 'error');
    }
  };

  const visible =
    filter === 'unread' ? notifications.filter((n) => !n.is_read) : notifications;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">Notifications</h1>
          <p className="text-sm text-slate-500 mt-1">
            Updates on prepared packets, interview invites, and new matching roles.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center bg-white p-1 rounded-lg border border-slate-200 shadow-card">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                filter === 'all' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setFilter('unread')}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                filter === 'unread'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Unread
            </button>
          </div>

          <button
            type="button"
            onClick={handleMarkAllRead}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-medium shadow-card"
          >
            <Check className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            <span>Mark all read</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-20 bg-white rounded-xl border border-slate-200 animate-pulse" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-card">
          <Bell className="w-9 h-9 mx-auto text-slate-300 mb-3" aria-hidden="true" />
          <h2 className="text-base font-semibold text-slate-800">All caught up</h2>
          <p className="text-sm text-slate-500 max-w-sm mx-auto mt-1">
            No {filter === 'unread' ? 'unread ' : ''}notifications right now.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {visible.map((n) => (
            <div
              key={n.id}
              className={`p-4 rounded-xl border transition-colors flex items-start justify-between gap-4 shadow-card ${
                n.is_read
                  ? 'bg-white border-slate-200'
                  : 'bg-white border-emerald-200 border-l-4 border-l-emerald-500'
              }`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="p-2 rounded-lg bg-slate-50 border border-slate-200/80 shrink-0 mt-0.5">
                  {n.level === 'ACTION_REQUIRED' ? (
                    <AlertTriangle className="w-4 h-4 text-amber-600" aria-hidden="true" />
                  ) : n.level === 'SUCCESS' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <Info className="w-4 h-4 text-slate-500" aria-hidden="true" />
                  )}
                </div>

                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-semibold text-slate-900">{n.title}</h2>
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-600 capitalize">
                      {n.category.toLowerCase()}
                    </span>
                  </div>
                  <p className="text-[13px] text-slate-600 leading-relaxed">{n.message}</p>
                  <span className="block text-xs text-slate-400 tabular-nums">
                    {formatRelativeTime(n.created_at)}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {n.action_url && (
                  <Link
                    href={n.action_url}
                    className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-medium"
                  >
                    Open
                  </Link>
                )}
                {!n.is_read && (
                  <button
                    type="button"
                    onClick={() => handleMarkRead(n.id)}
                    className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100"
                    title="Mark as read"
                    aria-label="Mark notification as read"
                  >
                    <Check className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

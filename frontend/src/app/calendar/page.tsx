"use client";

import React, { useState } from 'react';
import { Clock, Video, Users, CheckCircle2, Plus } from 'lucide-react';
import { CompanyAvatar } from '@/components/ui/CompanyAvatar';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/components/ui/ToastProvider';

interface InterviewEvent {
  id: string;
  month: string;
  day: string;
  title: string;
  company: string;
  time: string;
  interviewer: string;
  round: string;
  link: string;
  status: 'Confirmed' | 'Completed';
}

const INITIAL_EVENTS: InterviewEvent[] = [
  {
    id: '1',
    month: 'DEC',
    day: '02',
    title: 'Technical Screen — Systems & Concurrency',
    company: 'Databricks',
    time: 'Tomorrow · 10:30 AM PST',
    interviewer: 'Sarah Chen, Staff Engineering Lead',
    round: 'Round 2 of 4',
    link: 'https://meet.google.com/abc-def-xyz',
    status: 'Confirmed',
  },
  {
    id: '2',
    month: 'DEC',
    day: '04',
    title: 'Architectural Deep Dive & System Design',
    company: 'Stripe',
    time: 'Thu, Dec 4 · 2:00 PM PST',
    interviewer: 'David Miller, Engineering Director',
    round: 'Round 3 of 5',
    link: 'https://zoom.us/j/123456789',
    status: 'Confirmed',
  },
  {
    id: '3',
    month: 'NOV',
    day: '26',
    title: 'Recruiter Intro Call',
    company: 'Vercel',
    time: 'Nov 26 · 11:00 AM PST',
    interviewer: 'Maya Patel, Technical Recruiter',
    round: 'Round 1 of 4',
    link: 'https://meet.google.com/xyz-123',
    status: 'Completed',
  },
];

export default function CalendarPage() {
  const { toast } = useToast();
  const [events, setEvents] = useState<InterviewEvent[]>(INITIAL_EVENTS);
  const [filter, setFilter] = useState<'Upcoming' | 'All'>('Upcoming');
  const [modalOpen, setModalOpen] = useState(false);

  const [company, setCompany] = useState('');
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('');
  const [interviewer, setInterviewer] = useState('');
  const [link, setLink] = useState('');

  const visibleEvents =
    filter === 'Upcoming' ? events.filter((e) => e.status === 'Confirmed') : events;

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    const created: InterviewEvent = {
      id: `${Date.now()}`,
      month: 'DEC',
      day: '09',
      title,
      company,
      time,
      interviewer: interviewer || 'Hiring Team',
      round: 'Scheduled',
      link: link || 'https://meet.google.com',
      status: 'Confirmed',
    };
    setEvents((prev) => [created, ...prev]);
    setModalOpen(false);
    setCompany('');
    setTitle('');
    setTime('');
    setInterviewer('');
    setLink('');
    toast('Interview added to schedule.', 'success');
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">Interviews</h1>
          <p className="text-sm text-slate-500 mt-1">
            Upcoming screens, system design rounds, and meeting links across your active roles.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center bg-white p-1 rounded-lg border border-slate-200 shadow-card">
            {(['Upcoming', 'All'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                  filter === tab ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium rounded-lg shadow-card transition-colors"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add Interview</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visibleEvents.map((evt) => (
          <div
            key={evt.id}
            className="bg-white p-5 rounded-xl border border-slate-200 shadow-card flex flex-col justify-between gap-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="w-11 h-12 rounded-lg border border-slate-200 bg-slate-50 flex flex-col items-center justify-center shrink-0">
                  <span className="text-[10px] font-semibold text-slate-500 uppercase leading-none">
                    {evt.month}
                  </span>
                  <span className="text-base font-bold text-slate-900 tabular-nums mt-0.5 leading-none">
                    {evt.day}
                  </span>
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <CompanyAvatar name={evt.company} size="sm" />
                    <span className="text-xs font-semibold text-slate-700">{evt.company}</span>
                  </div>
                  <h2 className="text-sm font-semibold text-slate-900 mt-1.5">{evt.title}</h2>
                </div>
              </div>

              <span
                className={`text-[11px] font-medium px-2 py-0.5 rounded-md border inline-flex items-center gap-1 shrink-0 ${
                  evt.status === 'Confirmed'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-slate-100 text-slate-600 border-slate-200'
                }`}
              >
                <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                {evt.status}
              </span>
            </div>

            <div className="space-y-1.5 text-[13px] text-slate-600 bg-slate-50/80 p-3 rounded-lg border border-slate-100">
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                <span className="font-medium text-slate-800">{evt.time}</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                <span>
                  {evt.interviewer} · {evt.round}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <a
                href={evt.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-medium transition-colors"
              >
                <Video className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Join Call</span>
              </a>
              <span className="text-xs text-slate-400">Synced from Recruiter Inbox</span>
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Schedule Interview"
        subtitle="Add an upcoming interview round to your workspace calendar."
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleAddEvent} className="space-y-4">
          <div>
            <label className="block text-[13px] font-medium text-slate-700 mb-1">Company *</label>
            <input
              type="text"
              required
              placeholder="e.g. Linear"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-slate-700 mb-1">Session Title *</label>
            <input
              type="text"
              required
              placeholder="e.g. Architecture & Product Pairing"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-slate-700 mb-1">Date &amp; Time *</label>
            <input
              type="text"
              required
              placeholder="e.g. Tue, Dec 9 · 1:00 PM PST"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-slate-700 mb-1">Interviewer</label>
            <input
              type="text"
              placeholder="e.g. Karri Saarinen"
              value={interviewer}
              onChange={(e) => setInterviewer(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-slate-700 mb-1">Meeting Link</label>
            <input
              type="url"
              placeholder="https://meet.google.com/..."
              value={link}
              onChange={(e) => setLink(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium"
            >
              Save Event
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

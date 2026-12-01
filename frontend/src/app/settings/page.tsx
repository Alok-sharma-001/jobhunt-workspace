"use client";

import React, { useState, useEffect } from 'react';
import { Save, RotateCcw } from 'lucide-react';
import { api, resetDemoStore } from '@/lib/api';
import { CandidateProfile } from '@/lib/types';
import { useToast } from '@/components/ui/ToastProvider';

export default function SettingsPage() {
  const { toast } = useToast();
  const [profile, setProfile] = useState<CandidateProfile>({
    headline: '',
    summary: '',
    location: '',
    target_roles: [],
    target_salary_min: 185000,
    target_salary_currency: 'USD',
    remote_preference: 'remote',
    skills: [],
    experience_years: 8,
    work_history: [],
    education: [],
    certifications: [],
  });

  const [targetRolesText, setTargetRolesText] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [saving, setSaving] = useState(false);

  const loadProfile = () => {
    api
      .getProfile()
      .then((res) => {
        setProfile(res);
        setTargetRolesText(res.target_roles?.join(', ') || '');
        setSkillsText(
          res.skills?.map((s) => (typeof s === 'string' ? s : s.name)).join(', ') || ''
        );
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const parsedRoles = targetRolesText
        .split(',')
        .map((r) => r.trim())
        .filter(Boolean);
      const parsedSkills = skillsText
        .split(',')
        .map((s) => ({
          name: s.trim(),
          category: 'Technical',
          years: 3,
        }))
        .filter((s) => s.name);

      const updated = await api.updateProfile({
        ...profile,
        target_roles: parsedRoles,
        skills: parsedSkills,
      });
      setProfile(updated);
      toast('Profile and preferences saved.', 'success');
    } catch (err: any) {
      toast(err.message || 'Unable to save profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDemo = () => {
    resetDemoStore();
    loadProfile();
    toast('Local preview workspace restored to defaults.', 'info');
  };

  const parsedSkillTags = skillsText
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">
            Profile &amp; Preferences
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Your verified background, target roles, and compensation preferences used across the workspace.
          </p>
        </div>

        <button
          type="button"
          onClick={handleResetDemo}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 rounded-lg text-xs font-medium shadow-card self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reset Preview Data</span>
        </button>
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        {/* Identity & Summary */}
        <section className="bg-white p-6 rounded-xl border border-slate-200 shadow-card space-y-4">
          <h2 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-3">
            Candidate Summary
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] font-medium text-slate-700 mb-1">
                Headline
              </label>
              <input
                type="text"
                value={profile.headline || ''}
                onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
                placeholder="e.g. Staff Full Stack Engineer"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[13px] font-medium text-slate-700 mb-1">
                Base Location
              </label>
              <input
                type="text"
                value={profile.location || ''}
                onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                placeholder="e.g. San Francisco, CA"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[13px] font-medium text-slate-700 mb-1">
              Background Summary
            </label>
            <textarea
              rows={3}
              value={profile.summary || ''}
              onChange={(e) => setProfile({ ...profile, summary: e.target.value })}
              placeholder="Brief overview of your engineering experience..."
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm leading-relaxed focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </section>

        {/* Search Preferences */}
        <section className="bg-white p-6 rounded-xl border border-slate-200 shadow-card space-y-4">
          <h2 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-3">
            Search Preferences
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-[13px] font-medium text-slate-700 mb-1">
                Experience (Years)
              </label>
              <input
                type="number"
                step="0.5"
                value={profile.experience_years || 0}
                onChange={(e) =>
                  setProfile({ ...profile, experience_years: parseFloat(e.target.value) || 0 })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm tabular-nums focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[13px] font-medium text-slate-700 mb-1">
                Target Base Salary (USD)
              </label>
              <input
                type="number"
                step="5000"
                value={profile.target_salary_min || 0}
                onChange={(e) =>
                  setProfile({ ...profile, target_salary_min: parseFloat(e.target.value) || 0 })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm tabular-nums focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[13px] font-medium text-slate-700 mb-1">
                Work Arrangement
              </label>
              <select
                value={profile.remote_preference || 'any'}
                onChange={(e) => setProfile({ ...profile, remote_preference: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:border-emerald-500 focus:outline-none"
              >
                <option value="remote">Remote only</option>
                <option value="hybrid">Hybrid</option>
                <option value="onsite">On-site</option>
                <option value="any">Open to any</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[13px] font-medium text-slate-700 mb-1">
              Target Roles (comma-separated)
            </label>
            <input
              type="text"
              value={targetRolesText}
              onChange={(e) => setTargetRolesText(e.target.value)}
              placeholder="e.g. Staff Full Stack Engineer, Senior Backend Engineer"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </section>

        {/* Skills */}
        <section className="bg-white p-6 rounded-xl border border-slate-200 shadow-card space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-sm font-semibold text-slate-900">Core Skills</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Used for role matching and drafting cover letters accurately.
            </p>
          </div>

          <textarea
            rows={3}
            value={skillsText}
            onChange={(e) => setSkillsText(e.target.value)}
            placeholder="Python, FastAPI, TypeScript, React, Next.js, PostgreSQL, Docker"
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-mono focus:border-emerald-500 focus:outline-none"
          />

          {parsedSkillTags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {parsedSkillTags.map((skill) => (
                <span
                  key={skill}
                  className="text-xs px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200/80"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium shadow-card transition-colors disabled:opacity-60"
          >
            <Save className="w-4 h-4" aria-hidden="true" />
            <span>{saving ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

import { Job, JobMatch, Application, Resume, CandidateProfile, Notification } from './types';
import { INITIAL_DEMO_STORE, DemoStore } from './demoData';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

const TOKEN_KEY = 'jobhunter_token';
const DEMO_STORE_KEY = 'jobhunt_demo_store_v1';

export type WorkspaceMode = 'live' | 'preview';

let cachedMode: WorkspaceMode | null = null;

export function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string) {
  if (typeof window !== 'undefined') {
    localStorage.setItem(TOKEN_KEY, token);
    cachedMode = null;
  }
}

export function clearStoredToken() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(TOKEN_KEY);
    cachedMode = null;
  }
}

function loadDemoStore(): DemoStore {
  if (typeof window === 'undefined') return INITIAL_DEMO_STORE;
  try {
    const raw = localStorage.getItem(DEMO_STORE_KEY);
    if (!raw) {
      localStorage.setItem(DEMO_STORE_KEY, JSON.stringify(INITIAL_DEMO_STORE));
      return structuredClone(INITIAL_DEMO_STORE);
    }
    return JSON.parse(raw) as DemoStore;
  } catch {
    return structuredClone(INITIAL_DEMO_STORE);
  }
}

function saveDemoStore(store: DemoStore) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(DEMO_STORE_KEY, JSON.stringify(store));
  } catch {
    // Ignore quota errors in constrained environments
  }
}

export function resetDemoStore() {
  if (typeof window !== 'undefined') {
    localStorage.setItem(DEMO_STORE_KEY, JSON.stringify(INITIAL_DEMO_STORE));
  }
}

export function getWorkspaceModeSync(): WorkspaceMode {
  return cachedMode ?? 'preview';
}

async function requestLive<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const url = `${API_BASE}${endpoint}`;
  const res = await fetch(url, { ...options, headers });
  if (!res.ok) {
    const errorText = await res.text();
    let detail = `Error ${res.status}`;
    try {
      const parsed = JSON.parse(errorText);
      detail = parsed.detail || detail;
    } catch {
      detail = errorText || detail;
    }
    const err = new Error(detail) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }
  return (await res.json()) as T;
}

async function withFallback<T>(
  liveCall: () => Promise<T>,
  demoFallback: () => T
): Promise<T> {
  try {
    const data = await liveCall();
    cachedMode = 'live';
    return data;
  } catch (err: any) {
    // Fall back cleanly to local preview workspace when backend is offline or unauthenticated
    if (
      err?.name === 'TypeError' ||
      err?.status === 401 ||
      err?.status === 403 ||
      String(err?.message || '').includes('fetch')
    ) {
      cachedMode = 'preview';
      return demoFallback();
    }
    throw err;
  }
}

export const api = {
  getHealth: async (): Promise<{ status: string; database: string; mode: WorkspaceMode }> => {
    try {
      const res = await requestLive<{ status: string; database: string }>('/health');
      const token = getStoredToken();
      cachedMode = token ? 'live' : 'preview';
      return { ...res, mode: cachedMode };
    } catch {
      cachedMode = 'preview';
      return { status: 'offline', database: 'local-preview', mode: 'preview' };
    }
  },

  register: (data: { email: string; password: string; full_name: string }) =>
    requestLive<any>('/auth/register', { method: 'POST', body: JSON.stringify(data) }),

  login: async (data: { email: string; password: string }) => {
    const res = await requestLive<{ access_token: string; user: any }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    if (res.access_token) {
      setStoredToken(res.access_token);
      cachedMode = 'live';
    }
    return res;
  },

  getMe: () =>
    withFallback(
      () => requestLive<any>('/auth/me'),
      () => ({ full_name: 'Alok Sharma', email: 'aloksharma.dev0@gmail.com' })
    ),

  getJobs: (params?: {
    q?: string;
    location?: string;
    is_remote?: boolean;
    source_type?: string;
    limit?: number;
    offset?: number;
  }) => {
    const query = new URLSearchParams();
    if (params?.q) query.append('q', params.q);
    if (params?.location) query.append('location', params.location);
    if (params?.is_remote !== undefined) query.append('is_remote', String(params.is_remote));
    if (params?.source_type) query.append('source_type', params.source_type);
    if (params?.limit) query.append('limit', String(params.limit));
    if (params?.offset) query.append('offset', String(params.offset));
    const qs = query.toString();

    return withFallback(
      () => requestLive<{ total: number; items: Job[] }>(`/jobs${qs ? `?${qs}` : ''}`),
      () => {
        const store = loadDemoStore();
        let items = [...store.jobs];
        if (params?.q) {
          const needle = params.q.toLowerCase();
          items = items.filter(
            (j) =>
              j.title.toLowerCase().includes(needle) ||
              j.company_name.toLowerCase().includes(needle) ||
              j.description.toLowerCase().includes(needle) ||
              j.requirements.some((r) => r.toLowerCase().includes(needle))
          );
        }
        if (params?.is_remote) {
          items = items.filter((j) => j.is_remote);
        }
        if (params?.source_type) {
          items = items.filter((j) => j.source_type === params.source_type);
        }
        const total = items.length;
        if (params?.limit) {
          items = items.slice(params.offset || 0, (params.offset || 0) + params.limit);
        }
        return { total, items };
      }
    );
  },

  getJob: (id: string) =>
    withFallback(
      () => requestLive<Job>(`/jobs/${id}`),
      () => {
        const store = loadDemoStore();
        const found = store.jobs.find((j) => j.id === id);
        if (!found) throw new Error('Job not found');
        return found;
      }
    ),

  createJob: (data: Partial<Job>) =>
    withFallback(
      () => requestLive<Job>('/jobs', { method: 'POST', body: JSON.stringify(data) }),
      () => {
        const store = loadDemoStore();
        const created: Job = {
          id: `job-${Date.now()}`,
          source_type: data.source_type || 'manual',
          source_url: data.source_url || 'https://careers.example.com',
          title: data.title || 'Software Engineer',
          company_name: data.company_name || 'Company',
          location: data.location || (data.is_remote ? 'Remote' : 'San Francisco, CA'),
          is_remote: Boolean(data.is_remote),
          employment_type: data.employment_type || 'Full-time',
          salary_min: data.salary_min,
          salary_max: data.salary_max,
          currency: data.currency || 'USD',
          description: data.description || '',
          requirements: data.requirements || [],
          discovered_at: new Date().toISOString(),
          is_active: true,
        };
        store.jobs.unshift(created);
        saveDemoStore(store);
        return created;
      }
    ),

  getMatches: () =>
    withFallback(
      () => requestLive<JobMatch[]>('/matches'),
      () => {
        const store = loadDemoStore();
        return [...store.matches].sort((a, b) => b.overall_score - a.overall_score);
      }
    ),

  evaluateJob: (jobId: string) =>
    withFallback(
      () => requestLive<JobMatch>(`/matches/evaluate/${jobId}`, { method: 'POST' }),
      () => {
        const store = loadDemoStore();
        const existing = store.matches.find((m) => m.job_id === jobId);
        if (existing) return existing;

        const job = store.jobs.find((j) => j.id === jobId);
        if (!job) throw new Error('Job not found');

        const profileSkills = store.profile.skills.map((s) => s.name.toLowerCase());
        const reqs = job.requirements.length
          ? job.requirements
          : ['Python', 'TypeScript', 'React', 'PostgreSQL'].filter((kw) =>
              job.description.toLowerCase().includes(kw.toLowerCase())
            );

        const matching = reqs.filter((r) => profileSkills.includes(r.toLowerCase()));
        const missing = reqs.filter((r) => !profileSkills.includes(r.toLowerCase()));
        const skillScore = reqs.length ? Math.round((matching.length / reqs.length) * 100) : 82;
        const overall = Math.min(97, Math.max(68, Math.round(skillScore * 0.6 + 34)));

        const match: JobMatch = {
          id: `match-${Date.now()}`,
          job_id: jobId,
          user_id: 'demo-user',
          overall_score: overall,
          skill_match_score: skillScore,
          experience_match_score: 90,
          title_match_score: 88,
          matching_skills: matching,
          missing_skills: missing,
          match_rationale:
            matching.length > 0
              ? `Matches ${matching.length} core skills (${matching.join(', ')}) against your ${store.profile.experience_years}-year engineering profile.`
              : `Aligned with your ${store.profile.headline || 'engineering'} background and target role preferences.`,
          assessed_at: new Date().toISOString(),
          job,
        };
        store.matches.unshift(match);
        saveDemoStore(store);
        return match;
      }
    ),

  getApplications: (status?: string) =>
    withFallback(
      () => requestLive<Application[]>(`/applications${status ? `?status=${status}` : ''}`),
      () => {
        const store = loadDemoStore();
        return status
          ? store.applications.filter((a) => a.status === status)
          : store.applications;
      }
    ),

  getApplication: (id: string) =>
    withFallback(
      () => requestLive<Application>(`/applications/${id}`),
      () => {
        const store = loadDemoStore();
        const found = store.applications.find((a) => a.id === id);
        if (!found) throw new Error('Application not found');
        return found;
      }
    ),

  createApplication: (data: { job_id: string; submission_type?: string; notes?: string }) =>
    withFallback(
      () =>
        requestLive<Application>('/applications', {
          method: 'POST',
          body: JSON.stringify(data),
        }),
      () => {
        const store = loadDemoStore();
        const existing = store.applications.find((a) => a.job_id === data.job_id);
        if (existing) return existing;
        const job = store.jobs.find((j) => j.id === data.job_id);
        const nowIso = new Date().toISOString();
        const created: Application = {
          id: `app-${Date.now()}`,
          user_id: 'demo-user',
          job_id: data.job_id,
          status: 'SAVED',
          submission_type: data.submission_type || 'MANUAL_HANDOFF',
          notes: data.notes,
          created_at: nowIso,
          updated_at: nowIso,
          job,
          audit_logs: [
            {
              id: `log-${Date.now()}`,
              application_id: `app-${Date.now()}`,
              to_status: 'SAVED',
              actor_type: 'USER',
              reason: 'Added to pipeline from job discovery',
              created_at: nowIso,
            },
          ],
        };
        store.applications.unshift(created);
        saveDemoStore(store);
        return created;
      }
    ),

  updateApplicationStatus: (id: string, status: string, reason: string, notes?: string) =>
    withFallback(
      () =>
        requestLive<Application>(`/applications/${id}/status`, {
          method: 'PATCH',
          body: JSON.stringify({ status, reason, notes }),
        }),
      () => {
        const store = loadDemoStore();
        const app = store.applications.find((a) => a.id === id);
        if (!app) throw new Error('Application not found');
        const prev = app.status;
        app.status = status as Application['status'];
        if (notes !== undefined) app.notes = notes;
        app.updated_at = new Date().toISOString();
        if (status === 'SUBMITTED') app.submitted_at = app.updated_at;
        app.audit_logs = [
          {
            id: `log-${Date.now()}`,
            application_id: id,
            from_status: prev,
            to_status: status,
            actor_type: 'USER',
            reason,
            created_at: app.updated_at,
          },
          ...(app.audit_logs || []),
        ];
        saveDemoStore(store);
        return app;
      }
    ),

  preparePacket: (id: string) =>
    withFallback(
      () => requestLive<Application>(`/applications/${id}/prepare-packet`, { method: 'POST' }),
      () => {
        const store = loadDemoStore();
        const app = store.applications.find((a) => a.id === id);
        if (!app) throw new Error('Application not found');
        const prev = app.status;
        const company = app.job?.company_name || 'the hiring team';
        const title = app.job?.title || 'this engineering role';
        app.status = 'READY_TO_SUBMIT';
        app.updated_at = new Date().toISOString();
        app.cover_letter = `Dear ${company} Team,\n\nI am writing to apply for the ${title} position. With ${store.profile.experience_years} years of hands-on full-stack experience across ${store.profile.skills
          .slice(0, 5)
          .map((s) => s.name)
          .join(', ')}, I have built and shipped production web applications including Density Resume Builder, Arambh, and Posham Pa.\n\nI look forward to discussing how my background aligns with ${company}'s engineering goals.\n\nBest regards,\nAlok Sharma`;
        app.submission_packet = {
          verified_answers: {
            work_authorization: 'Authorized to work without sponsorship',
            years_of_experience: `${store.profile.experience_years} years`,
            location: store.profile.location || 'San Francisco, CA',
            salary_expectation: store.profile.target_salary_min
              ? `$${store.profile.target_salary_min.toLocaleString()}+`
              : 'Competitive',
          },
          unverified_questions_flagged: [],
        };
        app.audit_logs = [
          {
            id: `log-${Date.now()}`,
            application_id: id,
            from_status: prev,
            to_status: 'READY_TO_SUBMIT',
            actor_type: 'ASSISTANT',
            reason: 'Prepared tailored cover letter and pre-filled ATS responses',
            created_at: app.updated_at,
          },
          ...(app.audit_logs || []),
        ];
        saveDemoStore(store);
        return app;
      }
    ),

  getProfile: () =>
    withFallback(
      () => requestLive<CandidateProfile>('/profile'),
      () => loadDemoStore().profile
    ),

  updateProfile: (data: Partial<CandidateProfile>) =>
    withFallback(
      () =>
        requestLive<CandidateProfile>('/profile', {
          method: 'PUT',
          body: JSON.stringify(data),
        }),
      () => {
        const store = loadDemoStore();
        store.profile = { ...store.profile, ...data };
        saveDemoStore(store);
        return store.profile;
      }
    ),

  getResumes: () =>
    withFallback(
      () => requestLive<Resume[]>('/resumes'),
      () => loadDemoStore().resumes
    ),

  getResume: (id: string) =>
    withFallback(
      () => requestLive<Resume>(`/resumes/${id}`),
      () => {
        const found = loadDemoStore().resumes.find((r) => r.id === id);
        if (!found) throw new Error('Resume not found');
        return found;
      }
    ),

  uploadResume: async (payload: {
    raw_text: string;
    version_label: string;
    is_primary: boolean;
  }): Promise<Resume> => {
    try {
      const token = getStoredToken();
      const headers: Record<string, string> = {
        'Content-Type': 'application/x-www-form-urlencoded',
      };
      if (token) headers['Authorization'] = `Bearer ${token}`;
      const res = await fetch(`${API_BASE}/resumes/upload`, {
        method: 'POST',
        headers,
        body: new URLSearchParams({
          raw_text: payload.raw_text,
          version_label: payload.version_label,
          is_primary: String(payload.is_primary),
        }),
      });
      if (!res.ok) throw Object.assign(new Error('Upload failed'), { status: res.status });
      return (await res.json()) as Resume;
    } catch {
      const store = loadDemoStore();
      if (payload.is_primary) {
        store.resumes = store.resumes.map((r) => ({ ...r, is_primary: false }));
      }
      const known = [
        'Python',
        'FastAPI',
        'TypeScript',
        'JavaScript',
        'React',
        'Next.js',
        'Node.js',
        'PostgreSQL',
        'Redis',
        'Docker',
        'Kubernetes',
        'AWS',
        'GraphQL',
        'Go',
      ];
      const extracted = known.filter((k) =>
        payload.raw_text.toLowerCase().includes(k.toLowerCase())
      );
      const words = payload.raw_text.trim().split(/\s+/).filter(Boolean).length;
      const created: Resume = {
        id: `res-${Date.now()}`,
        file_name: `${payload.version_label.replace(/[^a-z0-9]+/gi, '_')}.pdf`,
        raw_text: payload.raw_text,
        version_label: payload.version_label,
        is_primary: payload.is_primary,
        is_tailored: false,
        created_at: new Date().toISOString(),
        parsed_json: {
          extracted_skills: extracted,
          word_count: words,
          character_count: payload.raw_text.length,
        },
      };
      store.resumes.unshift(created);
      saveDemoStore(store);
      return created;
    }
  },

  setPrimaryResume: (id: string) =>
    withFallback(
      () => requestLive<Resume>(`/resumes/${id}/set-primary`, { method: 'POST' }),
      () => {
        const store = loadDemoStore();
        store.resumes = store.resumes.map((r) => ({ ...r, is_primary: r.id === id }));
        saveDemoStore(store);
        const updated = store.resumes.find((r) => r.id === id);
        if (!updated) throw new Error('Resume not found');
        return updated;
      }
    ),

  getNotifications: () =>
    withFallback(
      () => requestLive<Notification[]>('/notifications'),
      () => loadDemoStore().notifications
    ),

  markNotificationRead: (id: string) =>
    withFallback(
      () => requestLive<Notification>(`/notifications/${id}/read`, { method: 'PATCH' }),
      () => {
        const store = loadDemoStore();
        store.notifications = store.notifications.map((n) =>
          n.id === id ? { ...n, is_read: true } : n
        );
        saveDemoStore(store);
        return store.notifications.find((n) => n.id === id)!;
      }
    ),

  markAllNotificationsRead: () =>
    withFallback(
      () => requestLive<{ marked_read_count: number }>('/notifications/mark-all-read', { method: 'POST' }),
      () => {
        const store = loadDemoStore();
        let count = 0;
        store.notifications = store.notifications.map((n) => {
          if (!n.is_read) count += 1;
          return { ...n, is_read: true };
        });
        saveDemoStore(store);
        return { marked_read_count: count };
      }
    ),
};

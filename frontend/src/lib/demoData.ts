import { Job, JobMatch, Application, Resume, CandidateProfile, Notification } from './types';

export interface DemoStore {
  jobs: Job[];
  matches: JobMatch[];
  applications: Application[];
  resumes: Resume[];
  profile: CandidateProfile;
  notifications: Notification[];
}

const now = Date.now();
const hoursAgo = (h: number) => new Date(now - h * 3600 * 1000).toISOString();
const daysAgo = (d: number) => new Date(now - d * 24 * 3600 * 1000).toISOString();

export const INITIAL_DEMO_STORE: DemoStore = {
  profile: {
    id: 'demo-profile-1',
    headline: 'Full-Stack Developer',
    summary:
      'Full-Stack Developer experienced in React, TypeScript, Next.js, Node.js, Express, FastAPI, PostgreSQL, and MongoDB. Creator of Density Resume Builder, Arambh, and Posham Pa.',
    location: 'Gwalior, Madhya Pradesh, India',
    target_roles: [
      'Full-Stack Software Engineer',
      'Frontend Engineer',
      'Backend Engineer',
    ],
    target_salary_min: 120000,
    target_salary_currency: 'USD',
    remote_preference: 'remote',
    skills: [
      { name: 'TypeScript', category: 'Frontend', years: 2 },
      { name: 'React', category: 'Frontend', years: 2 },
      { name: 'Next.js', category: 'Frontend', years: 2 },
      { name: 'Node.js', category: 'Backend', years: 2 },
      { name: 'Express', category: 'Backend', years: 2 },
      { name: 'FastAPI', category: 'Backend', years: 1.5 },
      { name: 'Python', category: 'Backend', years: 2 },
      { name: 'PostgreSQL', category: 'Database', years: 2 },
      { name: 'MongoDB', category: 'Database', years: 2 },
      { name: 'Tailwind CSS', category: 'Frontend', years: 2 },
    ],
    experience_years: 2,
    work_history: [
      {
        company: 'Independent',
        role: 'Software Engineer',
        start: 'May 2025',
        end: 'Present',
      },
    ],
    education: [
      {
        institution: 'Vikrant University',
        degree: 'B.Tech. Computer Science Engineering',
        year: '2024–2028',
      },
    ],
    certifications: [],
  },
  resumes: [
    {
      id: 'res-master-2026',
      file_name: 'Alok_Sharma_FullStack_Resume_2026.pdf',
      version_label: 'Master Resume — 2026',
      is_primary: true,
      is_tailored: false,
      created_at: daysAgo(2),
      raw_text: `ALOK SHARMA
Full-Stack Software Engineer · Gwalior, India
aloksharma.dev0@gmail.com · +91 9244008727

SUMMARY
Full-Stack Developer experienced in React, TypeScript, Next.js, Node.js, Express, FastAPI, PostgreSQL, and MongoDB. Focused on building responsive, user-centric web platforms with clean architecture and real-world deployment.

PROJECTS
Density Resume Builder — Live (https://www.densityresumebuilder.in/)
• Built an end-to-end resume creation platform featuring customizable multi-template layouts, an ATS compatibility score checker, and an AI-powered content rewriter.
• Designed a live-editing and export workflow to help candidates optimize resumes for technical screening.

Arambh — Gamified Coding Platform (https://arambh-l9ja8a2xx-alok-sharma-001s-projects.vercel.app)
• Developed an interactive coding and quest-based learning platform with an embedded Monaco Editor, step-by-step debugger execution, World/Region progression maps, and leaderboards.
• Built with React, TypeScript, Zustand, PixiJS, and a FastAPI + PostgreSQL/SQLAlchemy backend with JWT and Google OAuth authentication.

Posham Pa — Organic Restaurant & Ordering Platform (https://hotel-website-58dqp88oo-alok-sharma-001s-projects.vercel.app)
• Designed and deployed a responsive restaurant website with category-filtered menu browsing, persistent shopping cart, table reservation modal, photo lightbox, and dark mode.
• Implemented JSON-LD Restaurant structured data for SEO and localStorage persistence using HTML5, Tailwind CSS, and JavaScript.

Praman — Healthcare SaaS Platform
• Built clinic management dashboards, appointment scheduling workflows, authentication, and REST APIs using React, TypeScript, Node.js, Express, and MongoDB.`,
      parsed_json: {
        extracted_skills: [
          'TypeScript',
          'React',
          'Next.js',
          'Node.js',
          'Express',
          'FastAPI',
          'Python',
          'PostgreSQL',
          'MongoDB',
          'Tailwind CSS',
        ],
        word_count: 235,
        character_count: 1790,
      },
    },
  ],
  jobs: [
    {
      id: 'job-databricks-401',
      external_id: 'gh-databricks-401',
      source_type: 'greenhouse',
      source_url: 'https://boards.greenhouse.io/databricks/jobs/401',
      title: 'Senior Full Stack Engineer — Workspace Platform',
      company_name: 'Databricks',
      location: 'San Francisco, CA',
      is_remote: true,
      employment_type: 'Full-time',
      salary_min: 195000,
      salary_max: 255000,
      currency: 'USD',
      description:
        'Join the Workspace Platform team building collaborative SQL and notebook interfaces used by thousands of data teams. You will design TypeScript/React client workflows paired with high-throughput Python/FastAPI control-plane APIs backed by PostgreSQL.',
      requirements: ['Python', 'FastAPI', 'React', 'TypeScript', 'PostgreSQL', 'Docker'],
      discovered_at: hoursAgo(5),
      is_active: true,
    },
    {
      id: 'job-stripe-882',
      external_id: 'lever-stripe-882',
      source_type: 'lever',
      source_url: 'https://jobs.lever.co/stripe/882',
      title: 'Staff Backend Systems Engineer — Ledger Core',
      company_name: 'Stripe',
      location: 'Remote (US)',
      is_remote: true,
      employment_type: 'Full-time',
      salary_min: 220000,
      salary_max: 280000,
      currency: 'USD',
      description:
        'Scale Stripe’s multi-region financial ledger services with strict idempotency and audit guarantees. Ideal candidates bring 7+ years of production experience with Python or Go, PostgreSQL sharding, Redis, and high-concurrency distributed systems.',
      requirements: ['Python', 'PostgreSQL', 'Redis', 'Kubernetes', 'AWS', 'Go'],
      discovered_at: hoursAgo(14),
      is_active: true,
    },
    {
      id: 'job-linear-214',
      external_id: 'gh-linear-214',
      source_type: 'greenhouse',
      source_url: 'https://boards.greenhouse.io/linear/jobs/214',
      title: 'Senior Product Engineer — Sync Engine',
      company_name: 'Linear',
      location: 'Remote',
      is_remote: true,
      employment_type: 'Full-time',
      salary_min: 190000,
      salary_max: 240000,
      currency: 'USD',
      description:
        'Build low-latency, local-first product experiences in TypeScript and React with real-time WebSocket synchronization and PostgreSQL storage.',
      requirements: ['TypeScript', 'React', 'Next.js', 'PostgreSQL', 'WebSockets'],
      discovered_at: daysAgo(1),
      is_active: true,
    },
    {
      id: 'job-vercel-519',
      external_id: 'gh-vercel-519',
      source_type: 'greenhouse',
      source_url: 'https://boards.greenhouse.io/vercel/jobs/519',
      title: 'Staff Frontend Infrastructure Engineer',
      company_name: 'Vercel',
      location: 'Remote (North America)',
      is_remote: true,
      employment_type: 'Full-time',
      salary_min: 205000,
      salary_max: 260000,
      currency: 'USD',
      description:
        'Lead architectural improvements across the Next.js dashboard, edge deployment telemetry, and build-log streaming interfaces.',
      requirements: ['TypeScript', 'React', 'Next.js', 'AWS', 'Docker'],
      discovered_at: daysAgo(2),
      is_active: true,
    },
    {
      id: 'job-google-109',
      external_id: 'manual-google-109',
      source_type: 'manual',
      source_url: 'https://careers.google.com/jobs/results/109',
      title: 'Staff Software Engineer — Cloud Control Plane',
      company_name: 'Google',
      location: 'Mountain View, CA',
      is_remote: false,
      employment_type: 'Full-time',
      salary_min: 230000,
      salary_max: 295000,
      currency: 'USD',
      description:
        'Architect fleet orchestration services and multi-tenant API gateways in Google Cloud. Strong background in Kubernetes, distributed systems, and production reliability required.',
      requirements: ['Python', 'Kubernetes', 'Docker', 'Distributed Systems', 'C++'],
      discovered_at: daysAgo(3),
      is_active: true,
    },
  ],
  matches: [],
  applications: [],
  notifications: [
    {
      id: 'notif-1',
      title: 'Interview invite detected from Stripe',
      message:
        'Recruiter thread suggests moving Staff Backend Systems Engineer to Interviewing (Round 3 of 5).',
      level: 'ACTION_REQUIRED',
      category: 'INTERVIEW',
      is_read: false,
      action_url: '/calendar',
      created_at: hoursAgo(2),
    },
    {
      id: 'notif-2',
      title: 'Application packet ready for review',
      message:
        'Cover letter and ATS responses are drafted for Senior Full Stack Engineer at Databricks.',
      level: 'SUCCESS',
      category: 'APPLICATION',
      is_read: false,
      action_url: '/applications',
      created_at: hoursAgo(6),
    },
    {
      id: 'notif-3',
      title: '3 new Greenhouse listings matched your target roles',
      message:
        'Roles at Linear, Databricks, and Vercel scored 85%+ against your primary resume.',
      level: 'INFO',
      category: 'DISCOVERY',
      is_read: true,
      action_url: '/recommendations',
      created_at: daysAgo(1),
    },
  ],
};

// Populate relational references cleanly
INITIAL_DEMO_STORE.matches = [
  {
    id: 'match-databricks',
    job_id: 'job-databricks-401',
    user_id: 'demo-user',
    overall_score: 94,
    skill_match_score: 100,
    experience_match_score: 92,
    title_match_score: 90,
    matching_skills: ['Python', 'FastAPI', 'React', 'TypeScript', 'PostgreSQL', 'Docker'],
    missing_skills: [],
    match_rationale:
      'Matches all 6 core stack requirements (Python, FastAPI, React, TypeScript, PostgreSQL, Docker) with 8 years of production systems and frontend architecture experience.',
    assessed_at: hoursAgo(4),
    job: INITIAL_DEMO_STORE.jobs[0],
  },
  {
    id: 'match-stripe',
    job_id: 'job-stripe-882',
    user_id: 'demo-user',
    overall_score: 88,
    skill_match_score: 83,
    experience_match_score: 94,
    title_match_score: 95,
    matching_skills: ['Python', 'PostgreSQL', 'Redis', 'Kubernetes', 'AWS'],
    missing_skills: ['Go'],
    match_rationale:
      'Strong Staff-level backend overlap across Python, PostgreSQL sharding, and Redis pipelines. Go is listed as a secondary runtime preference.',
    assessed_at: hoursAgo(10),
    job: INITIAL_DEMO_STORE.jobs[1],
  },
  {
    id: 'match-linear',
    job_id: 'job-linear-214',
    user_id: 'demo-user',
    overall_score: 86,
    skill_match_score: 80,
    experience_match_score: 90,
    title_match_score: 88,
    matching_skills: ['TypeScript', 'React', 'Next.js', 'PostgreSQL'],
    missing_skills: ['WebSockets'],
    match_rationale:
      'Direct overlap in TypeScript, React, Next.js, and PostgreSQL product engineering. Consider highlighting real-time sync projects from CloudScale Systems.',
    assessed_at: daysAgo(1),
    job: INITIAL_DEMO_STORE.jobs[2],
  },
  {
    id: 'match-google',
    job_id: 'job-google-109',
    user_id: 'demo-user',
    overall_score: 74,
    skill_match_score: 60,
    experience_match_score: 88,
    title_match_score: 86,
    matching_skills: ['Python', 'Kubernetes', 'Docker'],
    missing_skills: ['Distributed Systems', 'C++'],
    match_rationale:
      'Solid Staff-level title and Kubernetes/Python alignment, though C++ systems experience is not listed in your profile.',
    assessed_at: daysAgo(2),
    job: INITIAL_DEMO_STORE.jobs[4],
  },
];

INITIAL_DEMO_STORE.applications = [
  {
    id: 'app-databricks',
    user_id: 'demo-user',
    job_id: 'job-databricks-401',
    status: 'READY_TO_SUBMIT',
    submission_type: 'MANUAL_HANDOFF',
    cover_letter: `Dear Databricks Hiring Team,

I am excited to apply for the Senior Full Stack Engineer role on the Workspace Platform team. I build full-stack web applications using React, TypeScript, Next.js, FastAPI, and PostgreSQL—including Density Resume Builder (ATS scorer & AI rewriter) and Arambh (an interactive coding platform with an embedded Monaco Editor and step-by-step debugger).

I would welcome the opportunity to bring my product engineering focus and full-stack experience to Databricks.

Best regards,
Alok Sharma`,
    submission_packet: {
      verified_answers: {
        years_of_experience: '2 years',
        preferred_location: 'Gwalior, India / Remote',
        notice_period: 'Immediate / Flexible',
      },
      unverified_questions_flagged: [
        'Confirm if you have prior Databricks referral contact.',
      ],
    },
    notes: 'Packet drafted against Master Resume — 2026',
    created_at: daysAgo(2),
    updated_at: hoursAgo(5),
    job: INITIAL_DEMO_STORE.jobs[0],
    audit_logs: [
      {
        id: 'log-db-1',
        application_id: 'app-databricks',
        to_status: 'SAVED',
        actor_type: 'USER',
        reason: 'Saved from Greenhouse discovery feed',
        created_at: daysAgo(2),
      },
      {
        id: 'log-db-2',
        application_id: 'app-databricks',
        from_status: 'SAVED',
        to_status: 'READY_TO_SUBMIT',
        actor_type: 'ASSISTANT',
        reason: 'Generated tailored cover letter and pre-filled ATS answers',
        created_at: hoursAgo(5),
      },
    ],
  },
  {
    id: 'app-stripe',
    user_id: 'demo-user',
    job_id: 'job-stripe-882',
    status: 'INTERVIEWING',
    submission_type: 'MANUAL_HANDOFF',
    cover_letter: `Dear Stripe Engineering Team,\n\nI am applying for the Staff Backend Systems Engineer position on Ledger Core...`,
    submission_packet: {
      verified_answers: {
        work_authorization: 'Authorized to work in the US',
        years_of_experience: '8 years',
        remote_eligibility: 'Yes (San Francisco, CA)',
      },
      unverified_questions_flagged: [],
    },
    notes: 'Round 3 System Design scheduled Thu 2:00 PM PST',
    created_at: daysAgo(6),
    updated_at: hoursAgo(3),
    job: INITIAL_DEMO_STORE.jobs[1],
    audit_logs: [
      {
        id: 'log-st-1',
        application_id: 'app-stripe',
        to_status: 'SUBMITTED',
        actor_type: 'USER',
        reason: 'Submitted on Lever portal',
        created_at: daysAgo(5),
      },
      {
        id: 'log-st-2',
        application_id: 'app-stripe',
        from_status: 'SUBMITTED',
        to_status: 'INTERVIEWING',
        actor_type: 'USER',
        reason: 'Passed technical phone screen; invited to architectural deep dive',
        created_at: hoursAgo(3),
      },
    ],
  },
  {
    id: 'app-linear',
    user_id: 'demo-user',
    job_id: 'job-linear-214',
    status: 'SAVED',
    submission_type: 'MANUAL_HANDOFF',
    notes: 'Reviewing sync-engine engineering blog posts before drafting letter',
    created_at: daysAgo(1),
    updated_at: daysAgo(1),
    job: INITIAL_DEMO_STORE.jobs[2],
    audit_logs: [
      {
        id: 'log-ln-1',
        application_id: 'app-linear',
        to_status: 'SAVED',
        actor_type: 'USER',
        reason: 'Bookmarked from Recommended Matches',
        created_at: daysAgo(1),
      },
    ],
  },
  {
    id: 'app-vercel',
    user_id: 'demo-user',
    job_id: 'job-vercel-519',
    status: 'SUBMITTED',
    submission_type: 'MANUAL_HANDOFF',
    notes: 'Submitted directly via Greenhouse; confirmation email logged',
    created_at: daysAgo(4),
    updated_at: daysAgo(2),
    job: INITIAL_DEMO_STORE.jobs[3],
    audit_logs: [
      {
        id: 'log-vr-1',
        application_id: 'app-vercel',
        from_status: 'READY_TO_SUBMIT',
        to_status: 'SUBMITTED',
        actor_type: 'USER',
        reason: 'Submitted on Greenhouse portal',
        created_at: daysAgo(2),
      },
    ],
  },
];

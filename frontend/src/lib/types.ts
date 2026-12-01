export interface Job {
  id: string;
  external_id?: string;
  source_type: string;
  source_url: string;
  title: string;
  company_name: string;
  location?: string;
  is_remote: boolean;
  employment_type: string;
  salary_min?: number;
  salary_max?: number;
  currency: string;
  description: string;
  requirements: string[];
  discovered_at: string;
  is_active: boolean;
}

export interface JobMatch {
  id: string;
  job_id: string;
  user_id: string;
  overall_score: number;
  skill_match_score: number;
  experience_match_score: number;
  title_match_score: number;
  matching_skills: string[];
  missing_skills: string[];
  match_rationale: string;
  assessed_at: string;
  job?: Job;
}

export interface AuditLog {
  id: string;
  application_id: string;
  from_status?: string;
  to_status: string;
  actor_type: string;
  reason: string;
  metadata_json?: any;
  created_at: string;
}

export interface Application {
  id: string;
  user_id: string;
  job_id: string;
  status: 'DISCOVERED' | 'SAVED' | 'PREPARING' | 'READY_TO_SUBMIT' | 'SUBMITTED' | 'INTERVIEWING' | 'OFFER' | 'REJECTED' | 'WITHDRAWN';
  submission_type: string;
  tailored_resume_id?: string;
  cover_letter?: string;
  submission_packet?: any;
  submitted_at?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  job?: Job;
  audit_logs: AuditLog[];
}

export interface Resume {
  id: string;
  file_name: string;
  file_path?: string;
  raw_text: string;
  parsed_json?: {
    extracted_skills?: string[];
    word_count?: number;
    character_count?: number;
  };
  version_label: string;
  is_primary: boolean;
  is_tailored: boolean;
  created_at: string;
}

export interface CandidateProfile {
  id?: string;
  headline?: string;
  summary?: string;
  location?: string;
  target_roles: string[];
  target_salary_min?: number;
  target_salary_currency: string;
  remote_preference: string;
  skills: Array<{ name: string; category?: string; years?: number }>;
  experience_years: number;
  work_history: any[];
  education: any[];
  certifications: any[];
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  level: 'INFO' | 'SUCCESS' | 'WARNING' | 'ACTION_REQUIRED';
  category: string;
  is_read: boolean;
  action_url?: string;
  created_at: string;
}

// Updated TypeScript types aligned with normalized PostgreSQL schema

/** Enums */
export type Role = 'volunteer' | 'ngo_manager' | 'admin' | 'guest';
export type ApplicationStatus = 'pending' | 'under_review' | 'approved' | 'rejected';
export type OpportunityType = 'full_time' | 'part_time' | 'weekend' | 'flexible';
export type OpportunityStatus = 'active' | 'draft' | 'archived' | 'closed';
export type MessageReadStatus = 'unread' | 'read';
export type NotificationType = 'application_update' | 'new_message' | 'assignment_update' | 'system_alert';
export type ViewState = 'landing' | 'volunteer_dashboard' | 'ngo_dashboard' | 'admin_dashboard';

/** Core entities */
export interface Organization {
  organization_id: string; // UUID
  name: string;
  description?: string;
  mission?: string;
  email?: string;
  phone?: string;
  location?: string;
  website?: string;
  socials?: Record<string, string>;
  logo?: string;
  verified?: boolean;
  active?: boolean;
  created_at: string;
  updated_at: string;
}

// Legacy alias for backward compatibility
export type NGO = Organization;

export interface User {
  user_id: string; // UUID
  auth_uid: string; // Supabase auth UID
  email: string;
  role: Role;
  organization_id?: string; // NGO manager link
  name: string;
  phone?: string;
  location?: string;
  availability?: string;
  status?: 'active' | 'suspended' | 'pending';
  photo?: string;
  documents?: any[];
  created_at: string;
  updated_at: string;
}

export interface Category {
  category_id: string;
  category_name: string;
  description?: string;
}

export interface Skill {
  skill_id: string;
  skill_name: string;
}

export interface Language {
  language_id: string;
  language_name: string;
}

export interface Opportunity {
  opportunity_id: string;
  id?: string; // alias for opportunity_id
  title: string;
  organization_id: string;
  // Backward‑compatible aliases
  ngoId?: string;
  ngoName?: string;
  ngoLogo?: string;
  applicantsCount?: number;
  category_id?: string;
  description?: string;
  requirements?: string[];
  location?: string;
  opportunity_type: OpportunityType;
  positions: number;
  start_date?: string;
  deadline?: string;
  status: OpportunityStatus;
  featured?: boolean;
  created_at: string;
  updated_at: string;
}

export interface Application {
  application_id: string;
  volunteer_id: string;
  opportunity_id: string;
  status: ApplicationStatus;
  apply_date?: string;
  interview_date?: string;
  updated_at: string;
}

export interface Conversation {
  conversation_id: string;
  volunteer_id: string;
  program_officer_id: string;
  opportunity_id: string;
  created_at: string;
}

export interface Message {
  message_id: string;
  conversation_id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  read_status: MessageReadStatus;
  sent_at: string;
}

export interface Notification {
  notification_id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  body: string;
  read_status: boolean;
  created_at: string;
}

export interface Certificate {
  certificate_id: string;
  volunteer_id: string;
  opportunity_id: string;
  issue_date: string;
  certificate_url: string;
}

export interface ActivityLog {
  activity_id: string;
  user_id: string;
  action: string;
  entity: string;
  entity_id: string;
  ip_address?: string;
  created_at: string;
}

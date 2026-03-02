// Types for all marketplace entities
export interface User {
  id: string;
  email: string;
  created_at: string;
}

export interface UserProfile {
  id: string;
  username: string;
  display_name: string;
  role: "client" | "freelancer" | "admin";
  bio: string | null;
  avatar_url: string | null;
  phone: string | null;
  location: string | null;
  rating: number;
  total_jobs_completed: number;
  total_earnings: number;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface Skill {
  id: number;
  name: string;
  category: string | null;
  created_at: string;
}

export interface UserSkill {
  id: number;
  user_id: string;
  skill_id: number;
  endorsements: number;
  created_at: string;
}

export type JobStatus =
  | "draft"
  | "published"
  | "in_review"
  | "in_progress"
  | "delivered"
  | "completed"
  | "cancelled";

export interface Job {
  id: string;
  client_id: string;
  title: string;
  description: string;
  required_skills: string[] | null;
  status: JobStatus;
  budget_min: number;
  budget_max: number;
  deadline_date: string;
  category: string | null;
  has_proposals: boolean;
  proposal_count: number;
  view_count: number;
  created_at: string;
  published_at: string | null;
  completed_at: string | null;
  updated_at: string;
}

export type ProposalStatus = "pending" | "accepted" | "rejected" | "withdrawn";

export interface Proposal {
  id: string;
  job_id: string;
  freelancer_id: string;
  price: number;
  duration_days: number;
  description: string;
  status: ProposalStatus;
  created_at: string;
  updated_at: string;
  accepted_at: string | null;
  completed_at: string | null;
}

export interface Contract {
  id: string;
  job_id: string;
  proposal_id: string;
  client_id: string;
  freelancer_id: string;
  agreed_price: number;
  start_date: string;
  deadline_date: string;
  completion_date: string | null;
  status: JobStatus;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  contract_id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  created_at: string;
  read_at: string | null;
  is_read: boolean;
}

export type NotificationType =
  | "proposal_submitted"
  | "proposal_accepted"
  | "proposal_rejected"
  | "new_message"
  | "job_status_changed"
  | "proposal_deadline";

export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  description: string | null;
  related_job_id: string | null;
  related_proposal_id: string | null;
  related_contract_id: string | null;
  is_read: boolean;
  action_url: string | null;
  created_at: string;
  read_at: string | null;
}

export interface Review {
  id: string;
  contract_id: string;
  reviewer_id: string;
  reviewed_user_id: string;
  rating: number;
  feedback: string | null;
  created_at: string;
}

// DTO Types for API requests
export interface CreateProfileRequest {
  username: string;
  display_name: string;
  role: "client" | "freelancer";
  bio?: string;
  avatar_url?: string;
  location?: string;
}

export interface UpdateProfileRequest {
  display_name?: string;
  bio?: string;
  avatar_url?: string;
  location?: string;
}

export interface CreateJobRequest {
  title: string;
  description: string;
  required_skills?: string[];
  budget_min: number;
  budget_max: number;
  deadline_date: string;
  category?: string;
}

export interface UpdateJobRequest {
  title?: string;
  description?: string;
  required_skills?: string[];
  budget_min?: number;
  budget_max?: number;
  deadline_date?: string;
  category?: string;
}

export interface SubmitProposalRequest {
  price: number;
  duration_days: number;
  description: string;
}

export interface SendMessageRequest {
  content: string;
}

export interface SubmitReviewRequest {
  rating: number;
  feedback?: string;
}

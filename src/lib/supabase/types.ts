export type UserRole = "admin" | "child";
export type TaskComplexity = "simple" | "moderate" | "complex";
export type SubmissionStatus =
  | "pending_review"
  | "approved"
  | "partial"
  | "rejected";

export interface Profile {
  id: string;
  role: UserRole;
  display_name: string;
  avatar_id: string;
  points_balance: number;
  created_at: string;
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  complexity: TaskComplexity;
  points: number;
  is_active: boolean;
  created_by: string | null;
  created_at: string;
}

export interface TaskSubmission {
  id: string;
  task_id: string;
  child_id: string;
  status: SubmissionStatus;
  photo_path: string;
  points_awarded: number;
  parent_note: string | null;
  submitted_at: string;
  reviewed_at: string | null;
  reviewed_by: string | null;
}

export interface Badge {
  id: string;
  code: string;
  name: string;
  description: string;
  icon: string;
  criteria_points: number;
}

export interface UserBadge {
  id: string;
  child_id: string;
  badge_id: string;
  unlocked_at: string;
}

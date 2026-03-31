// ── Kukan Kids Type Definitions ──

export interface User {
  id: string;
  role: "parent" | "child" | "admin";
  email?: string;
  name: string;
  password?: string;
  parentId?: string;
  age?: number;
  age_group?: string;
  xp?: number;
  level?: number;
  avatar?: string;
  streak_days?: number;
  subscription_tier?: "free" | "basic" | "premium";
}

export interface Task {
  id: string;
  title: string;
  description: string;
  age_group: string;
  skill_category: "logic" | "math" | "creative" | "language" | "memory";
  difficulty: number;
  XP_value: number;
  time_limit: number;
  type: "drag_drop" | "timed" | "tap_select" | "mcq" | "memory_sequence" | "short_text" | "creative_prompt";
  answer_schema: Record<string, unknown>;
  AI_generated_flag: boolean;
  icon: string;
}

export interface TaskResult {
  child_id: string;
  task_id: string;
  score: number;
  time_taken: number;
  attempts: number;
  xp_earned?: number;
  completed_at: string;
  // populated task data (from backend populate)
  task?: Partial<Task>;
}

export interface Reward {
  id: string;
  name: string;
  type: "badge" | "real_world";
  XP_required: number;
  parent_approval_required: boolean;
  icon: string;
}

export interface ChildReward {
  child_id: string;
  reward_id: string;
  status: "unlocked" | "requested" | "approved" | "denied" | "locked";
  unlocked_at?: string;
}

export interface AnalyticsData {
  total_xp: number;
  level: number;
  tasks_completed: number;
  avg_score: number;
  time_spent_minutes: number;
  streak_days: number;
  skill_breakdown: Record<string, number>;
  weekly_xp: number[];
  completion_rate: number;
}

export interface SubscriptionTier {
  id: string;
  name: string;
  price: number;
  period: "monthly" | "yearly";
  features: string[];
  daily_task_limit: number;
  ai_personalization: boolean;
  detailed_analytics: boolean;
  highlighted?: boolean;
}

export interface Profile {
  id: string;
  email: string;
  display_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface DailyLog {
  id: string;
  user_id: string;
  date: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  limit_calories: number;
  limit_protein: number;
  limit_carbs: number;
  limit_fat: number;
  created_at?: string;
  updated_at?: string;
}

export interface Entry {
  id: string;
  user_id: string;
  date: string;
  text_input: string;
  macros_json: ParsedMacros;
  created_at: string;
}

export interface ParsedMacros {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
}

export type FriendshipStatus = "pending" | "accepted" | "blocked";

export interface Friendship {
  id: string;
  user_id: string;
  friend_id: string;
  status: FriendshipStatus;
  created_at: string;
  updated_at: string;
}

export interface Streak {
  id: string;
  user_id: string;
  current_streak_days: number;
  longest_streak_days: number;
  last_log_date: string | null;
  updated_at: string;
}

export interface AIInsight {
  id: string;
  user_id: string;
  scope: "daily" | "weekly";
  summary: string;
  warning: string | null;
  praise: string | null;
  payload: Record<string, unknown> | null;
  created_at: string;
}

export interface InsightPayload {
  summary: string;
  warning?: string;
  praise?: string;
}

export interface FriendMetric {
  user_id: string;
  display_name: string;
  avatar_url: string | null;
  streak_days: number;
  protein_adherence: number;
  macro_balance_score: number;
  calorie_adherence: number;
}

export interface CompareFriendsResponse {
  leaderboard: FriendMetric[];
  metrics: {
    protein_consistency: number;
    calorie_adherence: number;
    streak_rank: number;
  };
}

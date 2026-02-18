import { getSupabaseUrl } from "./supabase";

const getFunctionsUrl = () => {
  const url = getSupabaseUrl();
  if (!url) return "";
  return url.replace(".supabase.co", ".supabase.co/functions/v1");
};

export async function invokeParseMacros(
  accessToken: string,
  textInput: string,
  date?: string
): Promise<{
  macros: { calories: number; protein: number; carbs: number; fat: number; fiber: number };
  daily_totals: { calories: number; protein: number; carbs: number; fat: number; fiber: number };
}> {
  const res = await fetch(`${getFunctionsUrl()}/parse-macros`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ text_input: textInput, date: date ?? new Date().toISOString().slice(0, 10) }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { error?: string }).error ?? res.statusText);
  }
  return res.json();
}

export async function invokeGenerateInsights(
  accessToken: string,
  scope: "daily" | "weekly" = "daily"
): Promise<{ summary: string; warning?: string; praise?: string }> {
  const res = await fetch(`${getFunctionsUrl()}/generate-insights`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ scope }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { error?: string }).error ?? res.statusText);
  }
  return res.json();
}

export async function invokeCompareFriends(accessToken: string): Promise<{
  leaderboard: Array<{
    user_id: string;
    display_name: string;
    avatar_url: string | null;
    streak_days: number;
    protein_adherence: number;
    macro_balance_score: number;
    calorie_adherence: number;
  }>;
  metrics: { protein_consistency: number; calorie_adherence: number; streak_rank: number };
}> {
  const res = await fetch(`${getFunctionsUrl()}/compare-friends`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({}),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { error?: string }).error ?? res.statusText);
  }
  return res.json();
}

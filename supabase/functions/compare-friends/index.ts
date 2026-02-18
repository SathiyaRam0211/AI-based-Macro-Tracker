import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "../_shared/cors.ts";

interface FriendMetric {
  user_id: string;
  display_name: string;
  avatar_url: string | null;
  streak_days: number;
  protein_adherence: number; // 0-100
  macro_balance_score: number; // 0-100
  calorie_adherence: number; // 0-100
}

function macroBalanceScore(cal: number, p: number, c: number, f: number, limits: { cal: number; p: number; c: number; f: number }): number {
  if (limits.cal <= 0) return 0;
  const calRatio = Math.min(1, cal / limits.cal);
  const pRatio = limits.p > 0 ? Math.min(1, p / limits.p) : 0;
  const cRatio = limits.c > 0 ? Math.min(1, c / limits.c) : 0;
  const fRatio = limits.f > 0 ? Math.min(1, f / limits.f) : 0;
  const balance = (pRatio + cRatio + fRatio) / 3;
  return Math.round(Math.min(100, (calRatio * 0.4 + balance * 0.6) * 100));
}

function adherence(actual: number, limit: number): number {
  if (limit <= 0) return 100;
  const ratio = actual / limit;
  if (ratio >= 0.9 && ratio <= 1.1) return 100;
  if (ratio < 0.9) return Math.round(Math.max(0, ratio / 0.9 * 100));
  return Math.round(Math.max(0, 100 - (ratio - 1.1) * 50));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Missing authorization" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user }, error: userError } = await supabase.auth.getUser(
      authHeader.replace("Bearer ", "")
    );
    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { data: friendships } = await supabase
      .from("friendships")
      .select("user_id, friend_id")
      .or(`user_id.eq.${user.id},friend_id.eq.${user.id}`)
      .eq("status", "accepted");

    const friendIds = new Set<string>();
    for (const f of friendships ?? []) {
      const id = f.user_id === user.id ? f.friend_id : f.user_id;
      friendIds.add(id);
    }
    friendIds.add(user.id); // include self for leaderboard

    const userIds = Array.from(friendIds);
    if (userIds.length === 0) {
      return new Response(
        JSON.stringify({ leaderboard: [], metrics: {} }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, display_name, avatar_url")
      .in("id", userIds);

    const { data: streaks } = await supabase
      .from("streaks")
      .select("user_id, current_streak_days")
      .in("user_id", userIds);

    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const today = new Date().toISOString().slice(0, 10);

    const { data: dailyLogs } = await supabase
      .from("daily_logs")
      .select("user_id, calories, protein, carbs, fat, limit_calories, limit_protein, limit_carbs, limit_fat")
      .in("user_id", userIds)
      .gte("date", weekAgo)
      .lte("date", today);

    const byUser = new Map<string, { c: number; p: number; carb: number; f: number; lc: number; lp: number; lcarb: number; lf: number; days: number }>();
    for (const row of dailyLogs ?? []) {
      const cur = byUser.get(row.user_id) ?? { c: 0, p: 0, carb: 0, f: 0, lc: 0, lp: 0, lcarb: 0, lf: 0, days: 0 };
      cur.c += Number(row.calories);
      cur.p += Number(row.protein);
      cur.carb += Number(row.carbs);
      cur.f += Number(row.fat);
      cur.lc = Number(row.limit_calories);
      cur.lp = Number(row.limit_protein);
      cur.lcarb = Number(row.limit_carbs);
      cur.lf = Number(row.limit_fat);
      cur.days += 1;
      byUser.set(row.user_id, cur);
    }

    const profileMap = new Map((profiles ?? []).map((p) => [p.id, p]));
    const streakMap = new Map((streaks ?? []).map((s) => [s.user_id, s.current_streak_days]));

    const leaderboard: FriendMetric[] = userIds.map((uid) => {
      const profile = profileMap.get(uid);
      const agg = byUser.get(uid);
      const lc = agg?.lc ?? 2000;
      const lp = agg?.lp ?? 150;
      const lcarb = agg?.lcarb ?? 250;
      const lf = agg?.lf ?? 65;
      const proteinAdherence = agg ? adherence(agg.p, lp * Math.max(1, agg.days)) : 0;
      const calorieAdherence = agg ? adherence(agg.c, lc * Math.max(1, agg.days)) : 0;
      const balance = agg
        ? macroBalanceScore(agg.c, agg.p, agg.carb, agg.f, { cal: lc * Math.max(1, agg.days), p: lp * agg.days, c: lcarb * agg.days, f: lf * agg.days })
        : 0;
      return {
        user_id: uid,
        display_name: profile?.display_name ?? "Unknown",
        avatar_url: profile?.avatar_url ?? null,
        streak_days: streakMap.get(uid) ?? 0,
        protein_adherence: proteinAdherence,
        macro_balance_score: balance,
        calorie_adherence: calorieAdherence,
      };
    });

    leaderboard.sort((a, b) => b.streak_days - a.streak_days || b.macro_balance_score - a.macro_balance_score);

    return new Response(
      JSON.stringify({
        leaderboard,
        metrics: {
          protein_consistency: leaderboard.find((m) => m.user_id === user.id)?.protein_adherence ?? 0,
          calorie_adherence: leaderboard.find((m) => m.user_id === user.id)?.calorie_adherence ?? 0,
          streak_rank: leaderboard.findIndex((m) => m.user_id === user.id) + 1 || 0,
        },
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error(e);
    return new Response(
      JSON.stringify({ error: String(e) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

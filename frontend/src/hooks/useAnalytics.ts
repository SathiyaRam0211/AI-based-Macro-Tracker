import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { DailyLog } from "@/types";

export function useWeeklyLogs(userId: string | undefined) {
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const start = weekAgo.toISOString().slice(0, 10);
  const end = new Date().toISOString().slice(0, 10);

  return useQuery({
    queryKey: ["weeklyLogs", userId, start, end],
    queryFn: async (): Promise<DailyLog[]> => {
      if (!userId) return [];
      const { data, error } = await supabase
        .from("daily_logs")
        .select("*")
        .eq("user_id", userId)
        .gte("date", start)
        .lte("date", end)
        .order("date", { ascending: true });
      if (error) throw error;
      return (data ?? []) as DailyLog[];
    },
    enabled: !!userId,
  });
}

export function useMonthlyLogs(userId: string | undefined) {
  const monthAgo = new Date();
  monthAgo.setMonth(monthAgo.getMonth() - 1);
  const start = monthAgo.toISOString().slice(0, 10);
  const end = new Date().toISOString().slice(0, 10);

  return useQuery({
    queryKey: ["monthlyLogs", userId, start, end],
    queryFn: async (): Promise<DailyLog[]> => {
      if (!userId) return [];
      const { data, error } = await supabase
        .from("daily_logs")
        .select("*")
        .eq("user_id", userId)
        .gte("date", start)
        .lte("date", end)
        .order("date", { ascending: true });
      if (error) throw error;
      return (data ?? []) as DailyLog[];
    },
    enabled: !!userId,
  });
}

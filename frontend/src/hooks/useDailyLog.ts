import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { DailyLog } from "@/types";

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export function useDailyLog(userId: string | undefined, date: string = today()) {
  const q = useQuery({
    queryKey: ["dailyLog", userId, date],
    queryFn: async (): Promise<DailyLog | null> => {
      if (!userId) return null;
      const { data, error } = await supabase
        .from("daily_logs")
        .select("*")
        .eq("user_id", userId)
        .eq("date", date)
        .maybeSingle();
      if (error) throw error;
      return data as DailyLog | null;
    },
    enabled: !!userId,
  });
  return q;
}

export function useUpdateDailyLimits(userId: string | undefined, date: string = today()) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (limits: Partial<Pick<DailyLog, "limit_calories" | "limit_protein" | "limit_carbs" | "limit_fat">>) => {
      if (!userId) throw new Error("Not authenticated");
      const payload = { user_id: userId, date, ...limits } as Record<string, unknown>;
      const { data, error } = await supabase
        .from("daily_logs")
        .upsert(payload as never, { onConflict: "user_id,date" })
        .select()
        .single();
      if (error) throw error;
      return data as DailyLog;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dailyLog", userId, date] });
    },
  });
}

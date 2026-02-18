import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { useAuthStore } from "@/store/auth";
import { invokeGenerateInsights } from "@/lib/edge";

export function AICoachPanel() {
  const user = useAuthStore((s) => s.user);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["aiInsights", user?.id],
    queryFn: async () => {
      const session = await import("@/lib/supabase").then((m) =>
        m.supabase.auth.getSession()
      );
      const token = session.data.session?.access_token;
      if (!token) throw new Error("Not authenticated");
      return invokeGenerateInsights(token, "daily");
    },
    enabled: !!user?.id,
    staleTime: 2 * 60 * 1000,
  });

  if (isError) {
    return (
      <div className="rounded-2xl bg-surface-elevated border border-white/5 p-4">
        <p className="text-sm text-gray-400">Could not load coach insights.</p>
        <button
          type="button"
          onClick={() => refetch()}
          className="mt-2 text-xs text-accent-primary hover:underline"
        >
          Retry
        </button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="rounded-2xl bg-surface-elevated border border-white/5 p-5 animate-pulse">
        <div className="h-4 w-24 bg-white/10 rounded mb-3" />
        <div className="h-3 w-full bg-white/10 rounded mb-2" />
        <div className="h-3 w-4/5 bg-white/10 rounded" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl bg-surface-elevated border border-white/5 p-5"
    >
      <div className="flex items-center gap-2 mb-3">
        <span className="text-lg">🤖</span>
        <h3 className="text-sm font-semibold text-white">AI Coach</h3>
      </div>
      <p className="text-sm text-gray-300 leading-relaxed">{data?.summary}</p>
      {data?.warning && (
        <p className="mt-2 text-sm text-amber-400/90">{data.warning}</p>
      )}
      {data?.praise && (
        <p className="mt-2 text-sm text-emerald-400/90">{data.praise}</p>
      )}
    </motion.div>
  );
}

import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useAuthStore } from "@/store/auth";
import { invokeCompareFriends } from "@/lib/edge";
import type { FriendMetric } from "@/types";

export function FriendsComparisonCard() {
  const user = useAuthStore((s) => s.user);

  const { data, isLoading } = useQuery({
    queryKey: ["compareFriends", user?.id],
    queryFn: async () => {
      const session = await import("@/lib/supabase").then((m) =>
        m.supabase.auth.getSession()
      );
      const token = session.data.session?.access_token;
      if (!token) throw new Error("Not authenticated");
      return invokeCompareFriends(token);
    },
    enabled: !!user?.id,
    staleTime: 60 * 1000,
  });

  const leaderboard = data?.leaderboard ?? [];
  const metrics = data?.metrics;
  const top = leaderboard.slice(0, 5);

  if (isLoading) {
    return (
      <div className="rounded-2xl bg-surface-elevated border border-white/5 p-5 animate-pulse">
        <div className="h-4 w-32 bg-white/10 rounded mb-4" />
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-10 bg-white/10 rounded" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl bg-surface-elevated border border-white/5 p-5"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-white">Friends leaderboard</h3>
        <Link
          to="/friends"
          className="text-xs text-accent-primary hover:underline"
        >
          View all
        </Link>
      </div>
      {metrics && (
        <div className="grid grid-cols-3 gap-2 mb-4">
          <div className="rounded-lg bg-white/5 px-2 py-1.5 text-center">
            <span className="text-xs text-gray-400 block">Streak rank</span>
            <span className="text-sm font-semibold text-white">#{metrics.streak_rank || "-"}</span>
          </div>
          <div className="rounded-lg bg-white/5 px-2 py-1.5 text-center">
            <span className="text-xs text-gray-400 block">Protein</span>
            <span className="text-sm font-semibold text-white">{metrics.protein_consistency ?? 0}%</span>
          </div>
          <div className="rounded-lg bg-white/5 px-2 py-1.5 text-center">
            <span className="text-xs text-gray-400 block">Calories</span>
            <span className="text-sm font-semibold text-white">{metrics.calorie_adherence ?? 0}%</span>
          </div>
        </div>
      )}
      <ul className="space-y-2">
        {top.map((row: FriendMetric, i: number) => (
          <li
            key={row.user_id}
            className="flex items-center gap-3 py-1.5 rounded-lg px-2 hover:bg-white/5"
          >
            <span className="text-gray-500 w-5 text-sm">#{i + 1}</span>
            {row.avatar_url ? (
              <img
                src={row.avatar_url}
                alt=""
                className="w-7 h-7 rounded-full object-cover"
              />
            ) : (
              <div className="w-7 h-7 rounded-full bg-accent-primary flex items-center justify-center text-white text-xs font-medium">
                {row.display_name[0]?.toUpperCase() ?? "?"}
              </div>
            )}
            <span className="flex-1 text-sm text-white truncate">
              {row.display_name}
            </span>
            <span className="text-xs text-gray-400">{row.streak_days}d streak</span>
          </li>
        ))}
      </ul>
      {leaderboard.length === 0 && (
        <p className="text-sm text-gray-500 py-2">Add friends to see the leaderboard.</p>
      )}
    </motion.div>
  );
}

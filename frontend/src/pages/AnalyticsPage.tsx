import { useState } from "react";
import { motion } from "framer-motion";
import { useAuthStore } from "@/store/auth";
import { useWeeklyLogs, useMonthlyLogs } from "@/hooks/useAnalytics";
import { CalorieTrendChart } from "@/charts/CalorieTrendChart";
import { ProteinBarChart } from "@/charts/ProteinBarChart";
import { MacroRadarChart } from "@/charts/MacroRadarChart";
import { StackedMacroChart } from "@/charts/StackedMacroChart";
import { FiberTrendChart } from "@/charts/FiberTrendChart";

type Tab = "weekly" | "monthly";

export function AnalyticsPage() {
  const user = useAuthStore((s) => s.user);
  const [tab, setTab] = useState<Tab>("weekly");
  const { data: weeklyLogs, isLoading: weeklyLoading } = useWeeklyLogs(user?.id);
  const { data: monthlyLogs, isLoading: monthlyLoading } = useMonthlyLogs(user?.id);

  const logs = tab === "weekly" ? (weeklyLogs ?? []) : (monthlyLogs ?? []);
  const isLoading = tab === "weekly" ? weeklyLoading : monthlyLoading;

  if (isLoading && logs.length === 0) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="h-8 w-32 bg-white/10 rounded animate-pulse mb-6" />
        <div className="h-64 rounded-2xl bg-surface-elevated animate-pulse mb-6" />
        <div className="h-64 rounded-2xl bg-surface-elevated animate-pulse" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 md:py-8">
      <motion.h1
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-2xl font-semibold text-white mb-6"
      >
        Analytics
      </motion.h1>

      <div className="flex gap-2 mb-6">
        <button
          type="button"
          onClick={() => setTab("weekly")}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
            tab === "weekly"
              ? "bg-accent-primary text-white"
              : "bg-white/5 text-gray-400 hover:text-white"
          }`}
        >
          Weekly
        </button>
        <button
          type="button"
          onClick={() => setTab("monthly")}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
            tab === "monthly"
              ? "bg-accent-primary text-white"
              : "bg-white/5 text-gray-400 hover:text-white"
          }`}
        >
          Monthly
        </button>
      </div>

      <div className="space-y-6">
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl bg-surface-elevated border border-white/5 p-5"
        >
          <h3 className="text-sm font-semibold text-white mb-4">Calorie trend</h3>
          <CalorieTrendChart data={logs} />
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="rounded-2xl bg-surface-elevated border border-white/5 p-5"
        >
          <h3 className="text-sm font-semibold text-white mb-4">Protein (g)</h3>
          <ProteinBarChart data={logs} />
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-2xl bg-surface-elevated border border-white/5 p-5"
        >
          <h3 className="text-sm font-semibold text-white mb-4">Macro balance (radar)</h3>
          <MacroRadarChart data={logs} />
        </motion.section>

        {tab === "monthly" && (
          <>
            <motion.section
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="rounded-2xl bg-surface-elevated border border-white/5 p-5"
            >
              <h3 className="text-sm font-semibold text-white mb-4">Stacked macros (g)</h3>
              <StackedMacroChart data={logs} />
            </motion.section>
            <motion.section
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="rounded-2xl bg-surface-elevated border border-white/5 p-5"
            >
              <h3 className="text-sm font-semibold text-white mb-4">Fiber trend (g)</h3>
              <FiberTrendChart data={logs} />
            </motion.section>
          </>
        )}
      </div>
    </div>
  );
}

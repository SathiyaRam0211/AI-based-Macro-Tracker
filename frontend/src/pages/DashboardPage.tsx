import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { useAuthStore } from "@/store/auth";
import { useDailyLog, useUpdateDailyLimits } from "@/hooks/useDailyLog";
import { invokeParseMacros } from "@/lib/edge";
import { MacroRings } from "@/components/macro/MacroRings";
import { ChatInput } from "@/components/chat/ChatInput";
import { AICoachPanel } from "@/components/chat/AICoachPanel";
import { FriendsComparisonCard } from "@/components/social/FriendsComparisonCard";
import { LimitEditorModal } from "@/components/macro/LimitEditorModal";

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const date = today();
  const { data: log, isLoading } = useDailyLog(user?.id, date);
  const updateLimits = useUpdateDailyLimits(user?.id, date);
  const queryClient = useQueryClient();
  const [showLimitModal, setShowLimitModal] = useState(false);

  async function handleAddFood(text: string) {
    const session = await import("@/lib/supabase").then((m) =>
      m.supabase.auth.getSession()
    );
    const token = session.data.session?.access_token;
    if (!token) throw new Error("Not signed in");
    await invokeParseMacros(token, text, date);
    queryClient.invalidateQueries({ queryKey: ["dailyLog", user?.id, date] });
    queryClient.invalidateQueries({ queryKey: ["aiInsights", user?.id] });
    queryClient.invalidateQueries({ queryKey: ["compareFriends", user?.id] });
  }

  const defaultLimits = {
    limit_calories: log?.limit_calories ?? 2000,
    limit_protein: log?.limit_protein ?? 150,
    limit_carbs: log?.limit_carbs ?? 250,
    limit_fat: log?.limit_fat ?? 65,
  };

  if (isLoading && !log) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="h-64 rounded-2xl bg-surface-elevated animate-pulse" />
        <div className="mt-4 h-32 rounded-2xl bg-surface-elevated animate-pulse" />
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
        Dashboard
      </motion.h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2">
          <MacroRings
            calories={log?.calories ?? 0}
            protein={log?.protein ?? 0}
            carbs={log?.carbs ?? 0}
            fat={log?.fat ?? 0}
            limitCalories={defaultLimits.limit_calories}
            limitProtein={defaultLimits.limit_protein}
            limitCarbs={defaultLimits.limit_carbs}
            limitFat={defaultLimits.limit_fat}
            onEditLimits={() => setShowLimitModal(true)}
          />
        </div>
        <div className="space-y-4">
          <AICoachPanel />
          <FriendsComparisonCard />
        </div>
      </div>

      <div className="max-w-2xl">
        <ChatInput onSubmit={handleAddFood} disabled={!user} />
      </div>

      {showLimitModal && (
        <LimitEditorModal
          initial={defaultLimits}
          onSave={async (limits) => {
            await updateLimits.mutateAsync(limits);
            setShowLimitModal(false);
          }}
          onClose={() => setShowLimitModal(false)}
        />
      )}
    </div>
  );
}

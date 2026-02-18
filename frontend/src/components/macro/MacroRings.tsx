import { useMemo } from "react";
import { motion } from "framer-motion";

const RADIUS = 54;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const RING_COLORS = {
  calories: "#FF6B35",
  protein: "#4ECDC4",
  carbs: "#45B7D1",
  fat: "#96CEB4",
} as const;

interface RingData {
  key: keyof typeof RING_COLORS;
  label: string;
  value: number;
  limit: number;
  unit: string;
}

interface MacroRingsProps {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  limitCalories: number;
  limitProtein: number;
  limitCarbs: number;
  limitFat: number;
  onEditLimits?: () => void;
}

function Ring({ data, index }: { data: RingData; index: number }) {
  const ratio = data.limit > 0 ? Math.min(1, data.value / data.limit) : 0;
  const offset = CIRCUMFERENCE * (1 - ratio);
  const color = RING_COLORS[data.key];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
      className="relative flex flex-col items-center"
    >
      <svg width="120" height="120" className="rotate-[-90deg]">
        <circle
          cx="60"
          cy="60"
          r={RADIUS}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="8"
        />
        <motion.circle
          cx="60"
          cy="60"
          r={RADIUS}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          initial={{ strokeDashoffset: CIRCUMFERENCE }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-lg font-semibold text-white">
          {Math.round(data.value)}
        </span>
        <span className="text-xs text-gray-400">{data.unit}</span>
        <span className="text-[10px] text-gray-500 mt-0.5">
          / {Math.round(data.limit)}
        </span>
      </div>
      <span className="mt-2 text-xs font-medium text-gray-400 capitalize">
        {data.label}
      </span>
    </motion.div>
  );
}

export function MacroRings({
  calories,
  protein,
  carbs,
  fat,
  limitCalories,
  limitProtein,
  limitCarbs,
  limitFat,
  onEditLimits,
}: MacroRingsProps) {
  const rings: RingData[] = useMemo(
    () => [
      { key: "calories", label: "Calories", value: calories, limit: limitCalories, unit: "kcal" },
      { key: "protein", label: "Protein", value: protein, limit: limitProtein, unit: "g" },
      { key: "carbs", label: "Carbs", value: carbs, limit: limitCarbs, unit: "g" },
      { key: "fat", label: "Fat", value: fat, limit: limitFat, unit: "g" },
    ],
    [
      calories,
      protein,
      carbs,
      fat,
      limitCalories,
      limitProtein,
      limitCarbs,
      limitFat,
    ]
  );

  return (
    <div className="rounded-2xl bg-surface-elevated border border-white/5 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-gray-300">Today&apos;s macros</h2>
        {onEditLimits && (
          <button
            type="button"
            onClick={onEditLimits}
            className="text-xs text-accent-primary hover:text-accent-secondary transition-colors"
          >
            Edit limits
          </button>
        )}
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {rings.map((r, i) => (
          <Ring key={r.key} data={r} index={i} />
        ))}
      </div>
    </div>
  );
}

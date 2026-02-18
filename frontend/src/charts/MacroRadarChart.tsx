import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts";
import type { DailyLog } from "@/types";

interface MacroRadarChartProps {
  data: DailyLog[];
}

function aggregateMacros(logs: DailyLog[]) {
  const total = logs.reduce(
    (acc, d) => ({
      calories: acc.calories + Number(d.calories),
      protein: acc.protein + Number(d.protein),
      carbs: acc.carbs + Number(d.carbs),
      fat: acc.fat + Number(d.fat),
      limit_calories: acc.limit_calories + Number(d.limit_calories),
      limit_protein: acc.limit_protein + Number(d.limit_protein),
      limit_carbs: acc.limit_carbs + Number(d.limit_carbs),
      limit_fat: acc.limit_fat + Number(d.limit_fat),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0, limit_calories: 0, limit_protein: 0, limit_carbs: 0, limit_fat: 0 }
  );
  const n = Math.max(1, logs.length);
  return [
    { macro: "Calories", value: Math.min(100, (total.calories / (total.limit_calories / n)) * (100 / n)), fullMark: 100 },
    { macro: "Protein", value: Math.min(100, (total.protein / (total.limit_protein / n)) * (100 / n)), fullMark: 100 },
    { macro: "Carbs", value: Math.min(100, (total.carbs / (total.limit_carbs / n)) * (100 / n)), fullMark: 100 },
    { macro: "Fat", value: Math.min(100, (total.fat / (total.limit_fat / n)) * (100 / n)), fullMark: 100 },
  ];
}

export function MacroRadarChart({ data }: MacroRadarChartProps) {
  const chartData = data.length ? aggregateMacros(data) : [];

  if (chartData.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-gray-500 text-sm">
        No data for this period
      </div>
    );
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={chartData}>
          <PolarGrid stroke="rgba(255,255,255,0.1)" />
          <PolarAngleAxis dataKey="macro" tick={{ fill: "#9ca3af", fontSize: 11 }} />
          <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: "#9ca3af", fontSize: 10 }} />
          <Radar name="Balance %" dataKey="value" stroke="#6366F1" fill="#6366F1" fillOpacity={0.4} />
          <Tooltip
            contentStyle={{
              backgroundColor: "#18181C",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: "8px",
            }}
          />
          <Legend />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}

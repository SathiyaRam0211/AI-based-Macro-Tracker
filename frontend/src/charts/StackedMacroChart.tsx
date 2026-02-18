import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import type { DailyLog } from "@/types";

interface StackedMacroChartProps {
  data: DailyLog[];
}

export function StackedMacroChart({ data }: StackedMacroChartProps) {
  const points = data.map((d) => ({
    date: d.date.slice(5),
    protein: Number(d.protein),
    carbs: Number(d.carbs),
    fat: Number(d.fat),
  }));

  if (points.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-gray-500 text-sm">
        No data for this period
      </div>
    );
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={points} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
          <XAxis
            dataKey="date"
            tick={{ fill: "#9ca3af", fontSize: 11 }}
            stroke="rgba(255,255,255,0.1)"
          />
          <YAxis
            tick={{ fill: "#9ca3af", fontSize: 11 }}
            stroke="rgba(255,255,255,0.1)"
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#18181C",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: "8px",
            }}
            formatter={(value: number) => [value, "g"]}
          />
          <Legend />
          <Bar dataKey="protein" stackId="a" fill="#4ECDC4" name="Protein (g)" radius={[0, 0, 0, 0]} />
          <Bar dataKey="carbs" stackId="a" fill="#45B7D1" name="Carbs (g)" radius={[0, 0, 0, 0]} />
          <Bar dataKey="fat" stackId="a" fill="#96CEB4" name="Fat (g)" radius={[0, 0, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

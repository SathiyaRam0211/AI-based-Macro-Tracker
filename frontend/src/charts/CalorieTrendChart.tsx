import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { DailyLog } from "@/types";

interface CalorieTrendChartProps {
  data: DailyLog[];
}

export function CalorieTrendChart({ data }: CalorieTrendChartProps) {
  const points = data.map((d) => ({
    date: d.date.slice(5),
    calories: Number(d.calories),
    limit: Number(d.limit_calories),
  }));

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={points} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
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
            labelStyle={{ color: "#d1d5db" }}
            formatter={(value: number) => [value, "kcal"]}
            labelFormatter={(label) => `Date: ${label}`}
          />
          <Line
            type="monotone"
            dataKey="calories"
            stroke="#FF6B35"
            strokeWidth={2}
            dot={{ fill: "#FF6B35", r: 3 }}
            name="Calories"
          />
          <Line
            type="monotone"
            dataKey="limit"
            stroke="rgba(255,255,255,0.3)"
            strokeDasharray="4 4"
            strokeWidth={1}
            dot={false}
            name="Limit"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

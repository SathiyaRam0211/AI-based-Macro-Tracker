import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { DailyLog } from "@/types";

interface ProteinBarChartProps {
  data: DailyLog[];
}

export function ProteinBarChart({ data }: ProteinBarChartProps) {
  const points = data.map((d) => ({
    date: d.date.slice(5),
    protein: Number(d.protein),
    limit: Number(d.limit_protein),
  }));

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
          <Bar dataKey="protein" fill="#4ECDC4" radius={[4, 4, 0, 0]} name="Protein" />
          <Bar dataKey="limit" fill="rgba(255,255,255,0.1)" radius={[4, 4, 0, 0]} name="Limit" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  ReferenceLine,
} from "recharts";
import type { DailySummary } from "@/types";

interface PnlBarChartProps {
  data: DailySummary[];
  height?: number;
}

export function PnlBarChart({ data, height = 320 }: PnlBarChartProps) {
  const chartData = data.map((d) => ({
    date: d.date,
    pnl: d.daily_net_pnl,
  }));

  return (
    <div className="glass-card rounded-2xl p-5">
      <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[#767A8C]">
        Daily P&L
      </h3>
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={chartData} barCategoryGap="20%">
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#DBE1E8"
            vertical={false}
          />
          <XAxis
            dataKey="date"
            tick={{ fill: "#767A8C", fontSize: 11 }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            tick={{ fill: "#767A8C", fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `₹${v.toLocaleString("en-IN")}`}
          />
          <Tooltip
            contentStyle={{
              background: "#FFFFFF",
              border: "1px solid #DBE1E8",
              borderRadius: "12px",
              boxShadow: "0 4px 16px rgba(0,0,0,0.06)",
            }}
            formatter={(value: any) => [
              `₹${value.toLocaleString("en-IN")}`,
              "P&L",
            ]}
          />
          <ReferenceLine y={0} stroke="#DBE1E8" strokeDasharray="3 3" />
          <Bar dataKey="pnl" radius={[6, 6, 0, 0]}>
            {chartData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={entry.pnl >= 0 ? "#10b981" : "#ef4444"}
                fillOpacity={0.85}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

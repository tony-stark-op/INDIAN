"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Area,
  AreaChart,
} from "recharts";
import type { EquityEntry } from "@/types";

interface EquityChartProps {
  data: EquityEntry[];
  height?: number;
}

export function EquityChart({ data, height = 320 }: EquityChartProps) {
  const chartData = data.map((d) => ({
    date: d.date,
    equity: d.net_equity,
    allTime: d.all_time_equity,
  }));

  return (
    <div className="glass-card rounded-2xl p-5">
      <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[#767A8C]">
        Equity Curve
      </h3>
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id="equityGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#1151FD" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#1151FD" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#DBE1E8"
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
            tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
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
              "Net Equity",
            ]}
            labelFormatter={(label) => `Date: ${label}`}
          />
          <Area
            type="monotone"
            dataKey="equity"
            stroke="#1151FD"
            strokeWidth={2.5}
            fill="url(#equityGradient)"
            dot={false}
            activeDot={{ r: 5, fill: "#1151FD" }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

// Mini version for dashboard
export function MiniEquityChart({ data }: { data: EquityEntry[] }) {
  const chartData = data.slice(-30).map((d) => ({
    date: d.date,
    equity: d.net_equity,
  }));

  return (
    <ResponsiveContainer width="100%" height={80}>
      <AreaChart data={chartData}>
        <defs>
          <linearGradient id="miniEquityGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#1151FD" stopOpacity={0.15} />
            <stop offset="95%" stopColor="#1151FD" stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area
          type="monotone"
          dataKey="equity"
          stroke="#1151FD"
          strokeWidth={2}
          fill="url(#miniEquityGrad)"
          dot={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

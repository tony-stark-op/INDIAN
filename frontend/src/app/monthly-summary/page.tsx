"use client";

import { useEffect, useState } from "react";
import { summaryAPI } from "@/lib/api";
import { formatINR, formatPct } from "@/lib/format";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import type { MonthlySummary } from "@/types";

export default function MonthlySummaryPage() {
  const [data, setData] = useState<MonthlySummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const d = await summaryAPI.monthly();
        setData(d);
      } catch (err) {
        console.error("Failed to load monthly summary:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#1151FD] border-t-transparent" />
      </div>
    );
  }

  const chartData = data.map((d) => ({
    month: d.month,
    roi: d.net_roi,
    profit: d.total_net_profit,
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#131415]">Monthly Summary</h1>
        <p className="text-sm text-[#767A8C]">
          Month-by-month performance and ROI
        </p>
      </div>

      {/* Monthly ROI Chart */}
      {data.length > 0 && (
        <div className="glass-card rounded-2xl p-5">
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[#767A8C]">
            Cumulative ROI Trend
          </h3>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="roiGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1151FD" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#1151FD" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#DBE1E8"
              />
              <XAxis
                dataKey="month"
                tick={{ fill: "#767A8C", fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{ fill: "#767A8C", fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `${v}%`}
              />
              <Tooltip
                contentStyle={{
                  background: "#FFFFFF",
                  border: "1px solid #DBE1E8",
                  borderRadius: "12px",
                  boxShadow: "0 4px 16px rgba(0,0,0,0.06)",
                }}
                formatter={(value: any) => [`${value.toFixed(2)}%`, "ROI"]}
              />
              <Area
                type="monotone"
                dataKey="roi"
                stroke="#1151FD"
                strokeWidth={2.5}
                fill="url(#roiGradient)"
                dot={false}
                activeDot={{ r: 5, fill: "#1151FD" }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Summary Table */}
      <div className="glass-card rounded-2xl overflow-hidden">
        {data.length === 0 ? (
          <div className="flex h-48 items-center justify-center text-sm text-[#767A8C]">
            No monthly data yet. Add trades to see monthly performance.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-[#F2F4F7]">
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-[#767A8C]">
                    Month
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-right text-[#767A8C]">
                    Total Net Profit
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-right text-[#767A8C]">
                    Withdrawn
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-right text-[#767A8C]">
                    Monthly ROI
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-right text-[#767A8C]">
                    Net ROI
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((row) => (
                  <TableRow key={row.month}>
                    <TableCell className="text-sm font-medium">
                      {row.month}
                    </TableCell>
                    <TableCell
                      className={`text-right text-sm font-semibold ${row.total_net_profit >= 0 ? "text-[#10b981]" : "text-[#ef4444]"}`}
                    >
                      {formatINR(row.total_net_profit)}
                    </TableCell>
                    <TableCell className="text-right text-sm">
                      {formatINR(row.amount_withdrawn)}
                    </TableCell>
                    <TableCell
                      className={`text-right text-sm font-medium ${row.monthly_roi >= 0 ? "text-[#10b981]" : "text-[#ef4444]"}`}
                    >
                      {formatPct(row.monthly_roi)}
                    </TableCell>
                    <TableCell
                      className={`text-right text-sm font-medium ${row.net_roi >= 0 ? "text-[#10b981]" : "text-[#ef4444]"}`}
                    >
                      {formatPct(row.net_roi)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </div>
  );
}

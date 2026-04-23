"use client";

import { useEffect, useState } from "react";
import { summaryAPI } from "@/lib/api";
import { formatINR, formatPct, formatDate } from "@/lib/format";
import { PnlBarChart } from "@/components/pnl-bar-chart";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { DailySummary } from "@/types";

export default function DailySummaryPage() {
  const [data, setData] = useState<DailySummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const d = await summaryAPI.daily();
        setData(d);
      } catch (err) {
        console.error("Failed to load daily summary:", err);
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#131415]">Daily Summary</h1>
        <p className="text-sm text-[#767A8C]">
          Day-by-day P&L, returns, and cumulative ROI
        </p>
      </div>

      {/* Daily P&L Chart */}
      {data.length > 0 && <PnlBarChart data={data} height={280} />}

      {/* Summary Table */}
      <div className="glass-card rounded-2xl overflow-hidden">
        {data.length === 0 ? (
          <div className="flex h-48 items-center justify-center text-sm text-[#767A8C]">
            No daily summary data yet. Add trades to see daily performance.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-[#F2F4F7]">
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-[#767A8C]">
                    Date
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-right text-[#767A8C]">
                    Daily Net P&L
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-right text-[#767A8C]">
                    Starting Equity
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-right text-[#767A8C]">
                    Daily Return
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-right text-[#767A8C]">
                    Cumulative ROI
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((row) => (
                  <TableRow key={row.date}>
                    <TableCell className="text-sm font-medium whitespace-nowrap">
                      {formatDate(row.date)}
                    </TableCell>
                    <TableCell
                      className={`text-right text-sm font-semibold ${row.daily_net_pnl >= 0 ? "text-[#10b981]" : "text-[#ef4444]"}`}
                    >
                      {formatINR(row.daily_net_pnl)}
                    </TableCell>
                    <TableCell className="text-right text-sm">
                      {formatINR(row.starting_equity)}
                    </TableCell>
                    <TableCell
                      className={`text-right text-sm font-medium ${row.daily_return_pct >= 0 ? "text-[#10b981]" : "text-[#ef4444]"}`}
                    >
                      {formatPct(row.daily_return_pct)}
                    </TableCell>
                    <TableCell
                      className={`text-right text-sm font-medium ${row.cumulative_roi_pct >= 0 ? "text-[#10b981]" : "text-[#ef4444]"}`}
                    >
                      {formatPct(row.cumulative_roi_pct)}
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

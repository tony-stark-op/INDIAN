"use client";

import { useEffect, useState } from "react";
import {
  TrendingUp,
  TrendingDown,
  Target,
  BarChart3,
  Activity,
  Wallet,
  AlertTriangle,
  Percent,
} from "lucide-react";
import { MetricCard } from "@/components/metric-card";
import { MiniEquityChart } from "@/components/equity-chart";
import { PnlBarChart } from "@/components/pnl-bar-chart";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { tradesAPI, summaryAPI, equityAPI } from "@/lib/api";
import { formatINR, formatPct, formatDate } from "@/lib/format";
import type { Trade, Metrics, DailySummary, EquityEntry } from "@/types";

export default function DashboardPage() {
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [recentTrades, setRecentTrades] = useState<Trade[]>([]);
  const [dailySummary, setDailySummary] = useState<DailySummary[]>([]);
  const [equityData, setEquityData] = useState<EquityEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [m, t, d, e] = await Promise.all([
        summaryAPI.metrics(),
        tradesAPI.list(),
        summaryAPI.daily(),
        equityAPI.list(),
      ]);
      setMetrics(m);
      setRecentTrades(t.slice(0, 8));
      setDailySummary(d);
      setEquityData(e);
    } catch (err) {
      console.error("Failed to load dashboard data:", err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#1151FD] border-t-transparent" />
          <p className="text-sm text-[#767A8C]">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const lastEquity = equityData.length > 0 ? equityData[equityData.length - 1] : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#131415]">Dashboard</h1>
          <p className="text-sm text-[#767A8C]">
            Your trading performance at a glance
          </p>
        </div>
        <div className="glass-card rounded-xl px-4 py-2.5 text-sm">
          <span className="text-[#767A8C]">Today: </span>
          <span className="font-semibold text-[#131415]">
            {new Date().toLocaleDateString("en-IN", {
              weekday: "short",
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}
          </span>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Total P&L"
          value={formatINR(metrics?.total_pnl ?? 0)}
          subtitle={`${metrics?.total_trades ?? 0} trades`}
          icon={(metrics?.total_pnl ?? 0) >= 0 ? TrendingUp : TrendingDown}
          trend={(metrics?.total_pnl ?? 0) >= 0 ? "up" : "down"}
        />
        <MetricCard
          title="Win Rate"
          value={`${metrics?.win_rate?.toFixed(1) ?? "0.0"}%`}
          subtitle={`${metrics?.profitable_trades ?? 0}W / ${metrics?.losing_trades ?? 0}L`}
          icon={Target}
          trend={
            (metrics?.win_rate ?? 0) >= 50
              ? "up"
              : (metrics?.win_rate ?? 0) > 0
                ? "down"
                : "neutral"
          }
        />
        <MetricCard
          title="Risk-Reward"
          value={`${metrics?.risk_reward_ratio?.toFixed(2) ?? "0.00"}`}
          subtitle={`Avg P: ${formatINR(metrics?.avg_profit ?? 0)} | Avg L: ${formatINR(metrics?.avg_loss ?? 0)}`}
          icon={Activity}
          trend={(metrics?.risk_reward_ratio ?? 0) >= 1 ? "up" : "down"}
        />
        <MetricCard
          title="Net Equity"
          value={formatINR(lastEquity?.net_equity ?? 0)}
          subtitle={
            lastEquity
              ? `Drawdown: ${lastEquity.drawdown_pct.toFixed(2)}%`
              : "No data"
          }
          icon={Wallet}
          trend={
            (lastEquity?.drawdown_pct ?? 0) < 0
              ? "down"
              : "up"
          }
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Equity Curve (mini) */}
        <div className="glass-card rounded-2xl p-5">
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wider text-[#767A8C]">
            Equity Curve
          </h3>
          {equityData.length > 0 ? (
            <MiniEquityChart data={equityData} />
          ) : (
            <div className="flex h-20 items-center justify-center text-xs text-[#767A8C]">
              No equity data yet. Add trades to see the curve.
            </div>
          )}
        </div>

        {/* Daily P&L summary */}
        <div className="glass-card rounded-2xl p-5">
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wider text-[#767A8C]">
            Daily P&L Summary
          </h3>
          {dailySummary.length > 0 ? (
            <div className="space-y-2">
              {dailySummary.slice(-5).map((d) => (
                <div
                  key={d.date}
                  className="flex items-center justify-between rounded-lg px-3 py-2 bg-[#F2F4F7]"
                >
                  <span className="text-xs text-[#767A8C]">
                    {formatDate(d.date)}
                  </span>
                  <span
                    className={`text-sm font-semibold ${d.daily_net_pnl >= 0 ? "text-[#10b981]" : "text-[#ef4444]"}`}
                  >
                    {formatINR(d.daily_net_pnl)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex h-20 items-center justify-center text-xs text-[#767A8C]">
              No daily summary yet.
            </div>
          )}
        </div>
      </div>

      {/* Recent Trades */}
      <div className="glass-card rounded-2xl p-5">
        <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[#767A8C]">
          Recent Trades
        </h3>
        {recentTrades.length > 0 ? (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-[#DBE1E8]">
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-[#767A8C]">
                    Date
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-[#767A8C]">
                    Index
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-[#767A8C]">
                    Position
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-right text-[#767A8C]">
                    Net P&L
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-center text-[#767A8C]">
                    Status
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentTrades.map((trade) => (
                  <TableRow key={trade.id} className="border-b-0">
                    <TableCell className="text-sm">
                      {formatDate(trade.date)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className="rounded-lg text-xs font-medium bg-[#DFE9FF] text-[#1151FD]"
                      >
                        {trade.index_name}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm font-medium">
                      {trade.position}
                    </TableCell>
                    <TableCell
                      className={`text-right text-sm font-semibold ${trade.net_pnl >= 0 ? "text-[#10b981]" : "text-[#ef4444]"}`}
                    >
                      {formatINR(trade.net_pnl)}
                    </TableCell>
                    <TableCell className="text-center">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${trade.profit_loss === "Profit" ? "badge-profit" : "badge-loss"}`}
                      >
                        {trade.profit_loss}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="flex h-32 items-center justify-center text-sm text-[#767A8C]">
            No trades yet. Click &quot;Add Trade&quot; in the Trades section to
            get started.
          </div>
        )}
      </div>
    </div>
  );
}

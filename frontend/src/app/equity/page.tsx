"use client";

import { useEffect, useState } from "react";
import { equityAPI } from "@/lib/api";
import { formatINR, formatPct, formatDate } from "@/lib/format";
import { EquityChart } from "@/components/equity-chart";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { Plus, ArrowUpRight, ArrowDownRight } from "lucide-react";
import type { EquityEntry, EquityEntryCreate } from "@/types";
import { toast } from "sonner";

export default function EquityPage() {
  const [data, setData] = useState<EquityEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<EquityEntryCreate>({
    date: new Date().toISOString().split("T")[0],
    money_top_up: 0,
    withdrawn: 0,
  });

  async function loadData() {
    try {
      const d = await equityAPI.list();
      setData(d);
    } catch (err) {
      console.error("Failed to load equity data:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await equityAPI.create(form);
      toast.success("Equity entry saved");
      setDialogOpen(false);
      setForm({
        date: new Date().toISOString().split("T")[0],
        money_top_up: 0,
        withdrawn: 0,
      });
      loadData();
    } catch {
      toast.error("Failed to save equity entry");
    }
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#1151FD] border-t-transparent" />
      </div>
    );
  }

  const lastEntry = data.length > 0 ? data[data.length - 1] : null;
  const drawdownData = data.map((d) => ({
    date: d.date,
    drawdown: d.drawdown_pct,
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#131415]">Equity Tracker</h1>
          <p className="text-sm text-[#767A8C]">
            Track equity growth, top-ups, withdrawals, and drawdown
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger
            render={
              <Button
                id="add-equity-button"
                className="gap-2 rounded-xl bg-[#1151FD] text-white hover:bg-[#0D43D4] shadow-md shadow-[#1151FD]/20"
              />
            }
          >
            <Plus className="h-4 w-4" />
            Top Up / Withdraw
          </DialogTrigger>
          <DialogContent className="sm:max-w-[400px] rounded-2xl border border-[#DBE1E8] bg-white shadow-xl">
            <DialogHeader>
              <DialogTitle>Add Equity Entry</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="eq-date">Date</Label>
                <Input
                  id="eq-date"
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="rounded-xl"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="eq-topup" className="flex items-center gap-1">
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#10b981]" />
                    Top Up
                  </Label>
                  <Input
                    id="eq-topup"
                    type="number"
                    step="0.01"
                    value={form.money_top_up || ""}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        money_top_up: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <Label
                    htmlFor="eq-withdraw"
                    className="flex items-center gap-1"
                  >
                    <ArrowDownRight className="h-3.5 w-3.5 text-[#ef4444]" />
                    Withdraw
                  </Label>
                  <Input
                    id="eq-withdraw"
                    type="number"
                    step="0.01"
                    value={form.withdrawn || ""}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        withdrawn: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="rounded-xl"
                  />
                </div>
              </div>
              <DialogFooter className="gap-2">
                <DialogClose
                  render={
                    <Button variant="outline" className="rounded-xl" />
                  }
                >
                  Cancel
                </DialogClose>
                <Button
                  type="submit"
                  className="rounded-xl bg-[#1151FD] text-white hover:bg-[#0D43D4]"
                >
                  Save
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Quick Stats */}
      {lastEntry && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="glass-card metric-card rounded-2xl p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#767A8C]">
              Current Net Equity
            </p>
            <p className="mt-1 text-2xl font-bold text-[#131415]">
              {formatINR(lastEntry.net_equity)}
            </p>
          </div>
          <div className="glass-card metric-card rounded-2xl p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#767A8C]">
              All-Time Equity
            </p>
            <p className="mt-1 text-2xl font-bold text-[#131415]">
              {formatINR(lastEntry.all_time_equity)}
            </p>
          </div>
          <div className="glass-card metric-card rounded-2xl p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#767A8C]">
              Max Drawdown
            </p>
            <p
              className={`mt-1 text-2xl font-bold ${lastEntry.drawdown_pct < 0 ? "text-[#ef4444]" : "text-[#10b981]"}`}
            >
              {formatPct(lastEntry.drawdown_pct)}
            </p>
          </div>
        </div>
      )}

      {/* Equity Curve Chart */}
      {data.length > 0 && <EquityChart data={data} height={320} />}

      {/* Drawdown Chart */}
      {data.length > 0 && (
        <div className="glass-card rounded-2xl p-5">
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[#767A8C]">
            Drawdown
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={drawdownData}>
              <defs>
                <linearGradient
                  id="drawdownGrad"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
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
                tickFormatter={(v) => `${v}%`}
              />
              <Tooltip
                contentStyle={{
                  background: "#FFFFFF",
                  border: "1px solid #DBE1E8",
                  borderRadius: "12px",
                  boxShadow: "0 4px 16px rgba(0,0,0,0.06)",
                }}
                formatter={(value: any) => [
                  `${value.toFixed(2)}%`,
                  "Drawdown",
                ]}
              />
              <Area
                type="monotone"
                dataKey="drawdown"
                stroke="#ef4444"
                strokeWidth={2}
                fill="url(#drawdownGrad)"
                dot={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Equity Table */}
      <div className="glass-card rounded-2xl overflow-hidden">
        {data.length === 0 ? (
          <div className="flex h-48 items-center justify-center text-sm text-[#767A8C]">
            No equity data yet. Add trades or top-ups to see equity tracking.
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
                    Top Up
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-right text-[#767A8C]">
                    Withdrawn
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-right text-[#767A8C]">
                    Net Equity
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-right text-[#767A8C]">
                    All-Time Equity
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-right text-[#767A8C]">
                    Drawdown
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((row) => (
                  <TableRow key={row.date}>
                    <TableCell className="text-sm font-medium whitespace-nowrap">
                      {formatDate(row.date)}
                    </TableCell>
                    <TableCell className="text-right text-sm">
                      {row.money_top_up > 0 ? (
                        <span className="text-[#10b981]">
                          +{formatINR(row.money_top_up)}
                        </span>
                      ) : (
                        "—"
                      )}
                    </TableCell>
                    <TableCell className="text-right text-sm">
                      {row.withdrawn > 0 ? (
                        <span className="text-[#ef4444]">
                          -{formatINR(row.withdrawn)}
                        </span>
                      ) : (
                        "—"
                      )}
                    </TableCell>
                    <TableCell className="text-right text-sm font-semibold">
                      {formatINR(row.net_equity)}
                    </TableCell>
                    <TableCell className="text-right text-sm">
                      {formatINR(row.all_time_equity)}
                    </TableCell>
                    <TableCell
                      className={`text-right text-sm font-medium ${row.drawdown_pct < 0 ? "text-[#ef4444]" : "text-[#10b981]"}`}
                    >
                      {formatPct(row.drawdown_pct)}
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

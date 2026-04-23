"use client";

import { useEffect, useState, useMemo } from "react";
import { summaryAPI } from "@/lib/api";
import { formatINR } from "@/lib/format";
import { ChevronLeft, ChevronRight, TrendingUp, TrendingDown, CalendarRange } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { DailySummary } from "@/types";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number): number {
  return new Date(year, month, 1).getDay();
}

function formatDateKey(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export default function CalendarPage() {
  const [data, setData] = useState<DailySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(() => new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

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

  // Build a lookup map: date string -> daily P&L
  const pnlMap = useMemo(() => {
    const map: Record<string, number> = {};
    data.forEach((d) => {
      map[d.date] = d.daily_net_pnl;
    });
    return map;
  }, [data]);

  // Calculate monthly stats for the selected month
  const monthStats = useMemo(() => {
    const monthPrefix = `${year}-${String(month + 1).padStart(2, "0")}`;
    const monthEntries = data.filter((d) => d.date.startsWith(monthPrefix));
    const totalPnl = monthEntries.reduce((sum, d) => sum + d.daily_net_pnl, 0);
    const winDays = monthEntries.filter((d) => d.daily_net_pnl > 0).length;
    const lossDays = monthEntries.filter((d) => d.daily_net_pnl < 0).length;
    const tradingDays = monthEntries.length;
    const bestDay = monthEntries.length > 0 
      ? Math.max(...monthEntries.map(d => d.daily_net_pnl)) 
      : 0;
    const worstDay = monthEntries.length > 0 
      ? Math.min(...monthEntries.map(d => d.daily_net_pnl)) 
      : 0;

    return { totalPnl, winDays, lossDays, tradingDays, bestDay, worstDay };
  }, [data, year, month]);

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const goToday = () => {
    setCurrentDate(new Date());
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#1151FD] border-t-transparent" />
          <p className="text-sm text-[#767A8C]">Loading calendar...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#131415]">P&L Calendar</h1>
        <p className="text-sm text-[#767A8C]">
          Visual overview of your daily profit and loss
        </p>
      </div>

      {/* Monthly Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <div className="glass-card metric-card rounded-2xl p-4">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#767A8C]">Total P&L</p>
          <p className={`mt-1 text-lg font-bold ${monthStats.totalPnl >= 0 ? "text-[#10b981]" : "text-[#ef4444]"}`}>
            {formatINR(monthStats.totalPnl)}
          </p>
        </div>
        <div className="glass-card metric-card rounded-2xl p-4">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#767A8C]">Trading Days</p>
          <p className="mt-1 text-lg font-bold text-[#131415]">{monthStats.tradingDays}</p>
        </div>
        <div className="glass-card metric-card rounded-2xl p-4">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#767A8C]">Win Days</p>
          <p className="mt-1 text-lg font-bold text-[#10b981]">{monthStats.winDays}</p>
        </div>
        <div className="glass-card metric-card rounded-2xl p-4">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#767A8C]">Loss Days</p>
          <p className="mt-1 text-lg font-bold text-[#ef4444]">{monthStats.lossDays}</p>
        </div>
        <div className="glass-card metric-card rounded-2xl p-4">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#767A8C]">Best Day</p>
          <p className="mt-1 text-lg font-bold text-[#10b981]">
            {monthStats.bestDay > 0 ? formatINR(monthStats.bestDay) : "—"}
          </p>
        </div>
        <div className="glass-card metric-card rounded-2xl p-4">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#767A8C]">Worst Day</p>
          <p className="mt-1 text-lg font-bold text-[#ef4444]">
            {monthStats.worstDay < 0 ? formatINR(monthStats.worstDay) : "—"}
          </p>
        </div>
      </div>

      {/* Calendar Card */}
      <div className="glass-card rounded-2xl p-6">
        {/* Calendar Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DFE9FF]">
              <CalendarRange className="h-5 w-5 text-[#1151FD]" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#131415]">
                {MONTH_NAMES[month]} {year}
              </h2>
              <p className="text-xs text-[#767A8C]">
                {monthStats.tradingDays > 0 
                  ? `${monthStats.winDays}W / ${monthStats.lossDays}L · Win Rate: ${((monthStats.winDays / monthStats.tradingDays) * 100).toFixed(0)}%`
                  : "No trading data"
                }
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={goToday}
              className="rounded-lg text-xs font-medium border-[#DBE1E8] text-[#767A8C] hover:bg-[#DFE9FF] hover:text-[#1151FD] hover:border-[#1151FD]/20"
            >
              Today
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={prevMonth}
              className="h-9 w-9 rounded-lg border-[#DBE1E8] hover:bg-[#DFE9FF] hover:text-[#1151FD] hover:border-[#1151FD]/20"
              id="cal-prev-month"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={nextMonth}
              className="h-9 w-9 rounded-lg border-[#DBE1E8] hover:bg-[#DFE9FF] hover:text-[#1151FD] hover:border-[#1151FD]/20"
              id="cal-next-month"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Weekday Headers */}
        <div className="grid grid-cols-7 gap-2 mb-2">
          {WEEKDAYS.map((day) => (
            <div
              key={day}
              className="text-center text-xs font-semibold uppercase tracking-wider text-[#767A8C] py-2"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-2">
          {/* Empty cells before the first day */}
          {Array.from({ length: firstDay }).map((_, i) => (
            <div key={`empty-${i}`} className="cal-cell cal-cell-empty rounded-xl h-[88px]" />
          ))}

          {/* Day cells */}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const dateKey = formatDateKey(year, month, day);
            const pnl = pnlMap[dateKey];
            const hasPnl = pnl !== undefined;
            const isToday =
              day === new Date().getDate() &&
              month === new Date().getMonth() &&
              year === new Date().getFullYear();

            let cellClass = "cal-cell-neutral";
            if (hasPnl && pnl > 0) cellClass = "cal-cell-profit";
            if (hasPnl && pnl < 0) cellClass = "cal-cell-loss";

            return (
              <div
                key={day}
                className={`cal-cell ${cellClass} rounded-xl h-[88px] p-2.5 flex flex-col justify-between relative ${
                  isToday ? "ring-2 ring-[#1151FD] ring-offset-1" : ""
                }`}
              >
                {/* Day number */}
                <div className="flex items-center justify-between">
                  <span
                    className={`text-xs font-semibold ${
                      isToday
                        ? "bg-[#1151FD] text-white rounded-full w-6 h-6 flex items-center justify-center"
                        : "text-[#4B5666]"
                    }`}
                  >
                    {day}
                  </span>
                  {hasPnl && (
                    <span className={`${pnl >= 0 ? "text-[#10b981]" : "text-[#ef4444]"}`}>
                      {pnl >= 0 ? (
                        <TrendingUp className="h-3 w-3" />
                      ) : (
                        <TrendingDown className="h-3 w-3" />
                      )}
                    </span>
                  )}
                </div>

                {/* P&L value */}
                {hasPnl && (
                  <div className="mt-auto">
                    <p
                      className={`text-sm font-bold leading-tight ${
                        pnl >= 0 ? "text-[#059669]" : "text-[#dc2626]"
                      }`}
                    >
                      {pnl >= 0 ? "+" : ""}
                      {formatINR(pnl)}
                    </p>
                  </div>
                )}

                {/* No data indicator */}
                {!hasPnl && (
                  <div className="mt-auto">
                    <p className="text-[10px] text-[#767A8C]/50">—</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center gap-6 mt-6 pt-4 border-t border-[#DBE1E8]">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded cal-cell-profit" />
            <span className="text-xs text-[#767A8C]">Profit Day</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded cal-cell-loss" />
            <span className="text-xs text-[#767A8C]">Loss Day</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded cal-cell-neutral" />
            <span className="text-xs text-[#767A8C]">No Trade</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded border-2 border-[#1151FD]" />
            <span className="text-xs text-[#767A8C]">Today</span>
          </div>
        </div>
      </div>
    </div>
  );
}

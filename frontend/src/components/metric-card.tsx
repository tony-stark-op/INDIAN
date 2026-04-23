"use client";

import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface MetricCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: LucideIcon;
  trend?: "up" | "down" | "neutral";
  className?: string;
}

export function MetricCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  className,
}: MetricCardProps) {
  return (
    <div
      className={cn(
        "glass-card metric-card rounded-2xl p-5",
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#767A8C]">
            {title}
          </p>
          <p
            className={cn(
              "text-2xl font-bold tracking-tight",
              trend === "up" && "text-[#10b981]",
              trend === "down" && "text-[#ef4444]"
            )}
          >
            {value}
          </p>
          {subtitle && (
            <p className="text-xs text-[#767A8C]">{subtitle}</p>
          )}
        </div>
        <div
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-xl",
            trend === "up" && "bg-[#ecfdf5] text-[#10b981]",
            trend === "down" && "bg-[#fef2f2] text-[#ef4444]",
            trend === "neutral" && "bg-[#DFE9FF] text-[#1151FD]",
            !trend && "bg-[#DFE9FF] text-[#1151FD]"
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

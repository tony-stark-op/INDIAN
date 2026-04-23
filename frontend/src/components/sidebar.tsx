"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BarChart3,
  CalendarDays,
  Calendar,
  CalendarRange,
  TrendingUp,
  Settings,
  BookOpen,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/trades", label: "Trades", icon: BarChart3 },
  { href: "/calendar", label: "Calendar", icon: CalendarRange },
  { href: "/daily-summary", label: "Daily", icon: CalendarDays },
  { href: "/monthly-summary", label: "Monthly", icon: Calendar },
  { href: "/equity", label: "Equity", icon: TrendingUp },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="glass-sidebar fixed left-0 top-0 z-40 flex h-full w-[72px] flex-col items-center py-6 transition-all duration-300 hover:w-[200px] group">
      {/* Logo */}
      <div className="mb-8 flex h-11 w-11 items-center justify-center rounded-xl bg-[#1151FD] text-white shadow-lg shadow-[#1151FD]/20">
        <BookOpen className="h-5 w-5" />
      </div>

      {/* Nav Items */}
      <nav className="flex flex-1 flex-col gap-1.5 w-full px-3">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                isActive
                  ? "bg-[#1151FD] text-white shadow-md shadow-[#1151FD]/25"
                  : "text-[#767A8C] hover:bg-white/10 hover:text-white"
              )}
            >
              <item.icon className="h-5 w-5 shrink-0" />
              <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap overflow-hidden">
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

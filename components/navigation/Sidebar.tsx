"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Server,
  Activity,
  AlertTriangle,
  GitCommit,
  Globe,
  BookOpen,
  Settings,
  LogOut,
  Radio,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { name: "Services", href: "/dashboard/services", icon: Server },
  { name: "Metrics", href: "/dashboard/metrics", icon: Activity },
  { name: "Incidents", href: "/dashboard/incidents", icon: AlertTriangle },
  { name: "Deployments", href: "/dashboard/deployments", icon: GitCommit },
  { name: "Status Pages", href: "/dashboard/status-pages", icon: Globe },
  { name: "API Docs", href: "/dashboard/docs", icon: BookOpen },
  { name: "Settings", href: "/dashboard/settings", icon: Settings },
];

export function Sidebar({ user }: { user?: { name: string; email: string } | null }) {
  const pathname = usePathname();

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      window.location.href = "/login";
    } catch {
      window.location.href = "/login";
    }
  };

  return (
    <aside className="hidden md:flex h-screen w-64 flex-col justify-between border-r border-slate-200 bg-white p-4 text-slate-700 select-none flex-shrink-0">
      <div className="space-y-6">
        {/* Brand Header */}
        <div className="flex items-center justify-between px-2 pt-2">
          <Link href="/dashboard" className="flex items-center gap-2.5 group">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-600 group-hover:border-emerald-300 transition-colors">
              <Radio className="h-4 w-4 animate-pulse" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold tracking-wider text-slate-900">PULSEBOARD</span>
              <span className="text-[10px] uppercase font-mono tracking-widest text-emerald-600 font-semibold">● Live Engine</span>
            </div>
          </Link>
        </div>

        {/* Navigation Items */}
        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium transition-all duration-150 group",
                  isActive
                    ? "bg-slate-100 text-slate-900 font-semibold"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 transition-colors",
                    isActive ? "text-sky-600" : "text-slate-400 group-hover:text-slate-600"
                  )}
                />
                <span>{item.name}</span>
                {item.name === "Incidents" && (
                  <span className="ml-auto flex h-2 w-2 rounded-full bg-amber-500" />
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* User Footer Profile */}
      <div className="border-t border-slate-100 pt-4">
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-slate-100 border border-slate-200 text-xs font-bold text-slate-800">
              {user?.name ? user.name[0].toUpperCase() : "B"}
            </div>
            <div className="flex flex-col truncate">
              <span className="text-xs font-semibold text-slate-900 truncate">
                {user?.name || "BalKrishna Pandey"}
              </span>
              <span className="text-[11px] text-slate-500 truncate">
                {user?.email || "alex@pulseboard.dev"}
              </span>
            </div>
          </div>

          <button
            onClick={handleLogout}
            title="Sign out"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-rose-600 transition-colors"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}

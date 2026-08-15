import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatLatency(ms: number): string {
  if (ms < 1) return "<1ms";
  if (ms < 1000) return `${Math.round(ms)}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
}

export function formatNumber(num: number): string {
  if (num >= 1_000_000) {
    return (num / 1_000_000).toFixed(1) + "M";
  }
  if (num >= 1_000) {
    return (num / 1_000).toFixed(1) + "K";
  }
  return num.toLocaleString();
}

export function formatUptime(uptime: number): string {
  if (uptime >= 99.999) return "99.999%";
  return `${uptime.toFixed(2)}%`;
}

export function getStatusBadge(status: string) {
  switch (status.toLowerCase()) {
    case "healthy":
    case "operational":
    case "success":
      return {
        label: "Operational",
        icon: "●",
        color: "text-emerald-700 bg-emerald-50 border-emerald-200",
        dotColor: "bg-emerald-600",
      };
    case "degraded":
      return {
        label: "Degraded",
        icon: "▲",
        color: "text-amber-700 bg-amber-50 border-amber-200",
        dotColor: "bg-amber-600",
      };
    case "down":
    case "critical":
    case "failed":
      return {
        label: "Down",
        icon: "✕",
        color: "text-rose-700 bg-rose-50 border-rose-200",
        dotColor: "bg-rose-600",
      };
    default:
      return {
        label: "Paused",
        icon: "○",
        color: "text-slate-600 bg-slate-100 border-slate-200",
        dotColor: "bg-slate-500",
      };
  }
}

export function getSeverityBadge(severity: string) {
  switch (severity.toLowerCase()) {
    case "critical":
      return {
        label: "Critical",
        color: "text-rose-700 bg-rose-50 border-rose-200",
      };
    case "high":
      return {
        label: "High",
        color: "text-orange-700 bg-orange-50 border-orange-200",
      };
    case "medium":
      return {
        label: "Medium",
        color: "text-amber-700 bg-amber-50 border-amber-200",
      };
    default:
      return {
        label: "Low",
        color: "text-blue-700 bg-blue-50 border-blue-200",
      };
  }
}

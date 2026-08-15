import React from "react";
import { Card } from "@/ui/Card";
import { ArrowUpRight, ArrowDownRight, Activity } from "lucide-react";
import { cn } from "@/lib/utils";

export interface KpiCardProps {
  title: string;
  value: string | number;
  change?: string;
  isPositive?: boolean;
  subtext?: string;
  icon?: React.ReactNode;
  variant?: "default" | "emerald" | "amber" | "rose";
}

export function KpiCard({
  title,
  value,
  change,
  isPositive = true,
  subtext,
  icon,
  variant = "default",
}: KpiCardProps) {
  const borderColors = {
    default: "border-slate-200 bg-white",
    emerald: "border-emerald-200 bg-emerald-50/30",
    amber: "border-amber-200 bg-amber-50/30",
    rose: "border-rose-200 bg-rose-50/30",
  };

  return (
    <Card className={cn("p-5 relative overflow-hidden", borderColors[variant])}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          {title}
        </span>
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-slate-100 text-slate-600">
          {icon || <Activity className="h-4 w-4" />}
        </div>
      </div>

      <div className="mt-3 flex items-baseline gap-2">
        <span className="text-2xl font-bold font-mono tracking-tight text-slate-900">
          {value}
        </span>
        {change && (
          <span
            className={cn(
              "inline-flex items-center text-xs font-semibold",
              isPositive ? "text-emerald-600" : "text-rose-600"
            )}
          >
            {isPositive ? (
              <ArrowUpRight className="h-3 w-3 mr-0.5" />
            ) : (
              <ArrowDownRight className="h-3 w-3 mr-0.5" />
            )}
            {change}
          </span>
        )}
      </div>

      {subtext && (
        <p className="mt-1 text-[11px] text-slate-500 font-medium">{subtext}</p>
      )}
    </Card>
  );
}

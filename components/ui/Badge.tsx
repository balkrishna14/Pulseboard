import React from "react";
import { cn, getStatusBadge, getSeverityBadge } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "status" | "severity" | "custom" | "outline";
  status?: string;
  severity?: string;
}

export function Badge({
  className,
  variant = "custom",
  status,
  severity,
  children,
  ...props
}: BadgeProps) {
  if (variant === "status" && status) {
    const badgeInfo = getStatusBadge(status);
    return (
      <div
        className={cn(
          "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border",
          badgeInfo.color,
          className
        )}
        {...props}
      >
        <span className={cn("h-1.5 w-1.5 rounded-full", badgeInfo.dotColor)} />
        <span>{children || badgeInfo.label}</span>
      </div>
    );
  }

  if (variant === "severity" && severity) {
    const sevInfo = getSeverityBadge(severity);
    return (
      <div
        className={cn(
          "inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold tracking-wide uppercase border",
          sevInfo.color,
          className
        )}
        {...props}
      >
        {children || sevInfo.label}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-slate-800/80 text-slate-300 border border-slate-700/50",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

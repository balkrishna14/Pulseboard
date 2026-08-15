"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";

interface DayStatus {
  date: string;
  status: "operational" | "degraded" | "outage";
  uptime: number;
}

interface UptimeBar90DaysProps {
  history?: DayStatus[];
  overallUptime?: number;
}

export function UptimeBar90Days({
  history,
  overallUptime = 99.99,
}: UptimeBar90DaysProps) {
  const [hoveredDay, setHoveredDay] = useState<DayStatus | null>(null);

  const days: DayStatus[] = history || Array.from({ length: 90 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (89 - i));
    const isDegraded = i === 22 || i === 64;
    return {
      date: d.toISOString().split("T")[0],
      status: isDegraded ? "degraded" : "operational",
      uptime: isDegraded ? 99.1 : 100.0,
    };
  });

  return (
    <div className="space-y-2">
      {/* Tooltip Floating Bar */}
      <div className="h-5 flex items-center justify-between text-xs font-mono">
        <span className="text-slate-500 text-[11px]">90 days ago</span>
        {hoveredDay ? (
          <div className="flex items-center gap-2 text-slate-900 font-bold animate-in fade-in duration-100">
            <span>{hoveredDay.date}</span>
            <span>•</span>
            <span className={hoveredDay.status === "operational" ? "text-emerald-700" : "text-amber-700"}>
              {hoveredDay.uptime}% ({hoveredDay.status})
            </span>
          </div>
        ) : (
          <span className="text-slate-700 font-bold">{overallUptime.toFixed(2)}% uptime</span>
        )}
        <span className="text-slate-500 text-[11px]">Today</span>
      </div>

      {/* 90 segmented bars */}
      <div className="flex items-center gap-[2px] sm:gap-[3px] h-8 w-full p-1 rounded-lg bg-slate-100 border border-slate-200">
        {days.map((day, i) => (
          <div
            key={i}
            onMouseEnter={() => setHoveredDay(day)}
            onMouseLeave={() => setHoveredDay(null)}
            className={cn(
              "h-full flex-1 rounded-[1.5px] transition-all cursor-pointer hover:scale-y-125",
              day.status === "operational"
                ? "bg-emerald-500 hover:bg-emerald-600"
                : day.status === "degraded"
                ? "bg-amber-500 hover:bg-amber-600"
                : "bg-rose-500 hover:bg-rose-600"
            )}
          />
        ))}
      </div>
    </div>
  );
}

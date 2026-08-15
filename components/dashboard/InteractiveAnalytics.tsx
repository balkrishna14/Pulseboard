"use client";

import React, { useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/ui/Card";
import { Activity, Clock, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChartPoint {
  timestamp: string;
  timeLabel: string;
  requests: number;
  errors: number;
  errorRate: number;
  latency: number;
}

interface InteractiveAnalyticsProps {
  data: ChartPoint[];
  selectedRange: string;
  onRangeChange: (range: string) => void;
  isLoading?: boolean;
}

export function InteractiveAnalytics({
  data,
  selectedRange,
  onRangeChange,
  isLoading,
}: InteractiveAnalyticsProps) {
  const [metricType, setMetricType] = useState<"requests" | "latency" | "errors">("requests");

  const ranges = [
    { label: "1h", value: "1h" },
    { label: "6h", value: "6h" },
    { label: "24h", value: "24h" },
    { label: "7d", value: "7d" },
    { label: "30d", value: "30d" },
  ];

  const config = {
    requests: {
      dataKey: "requests",
      name: "Request Volume",
      stroke: "#0284C7",
      fill: "url(#skyLightGradient)",
      unit: " reqs",
      formatter: (v: number) => `${v.toLocaleString()} reqs`,
    },
    latency: {
      dataKey: "latency",
      name: "Avg Response Time",
      stroke: "#059669",
      fill: "url(#emeraldLightGradient)",
      unit: "ms",
      formatter: (v: number) => `${v}ms`,
    },
    errors: {
      dataKey: "errors",
      name: "Error Count",
      stroke: "#E11D48",
      fill: "url(#roseLightGradient)",
      unit: " errors",
      formatter: (v: number) => `${v} errors`,
    },
  };

  const current = config[metricType];

  return (
    <Card className="p-0 overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 p-4 sm:p-5">
        {/* Metric Selector Tabs */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
          <button
            onClick={() => setMetricType("requests")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all",
              metricType === "requests"
                ? "bg-white text-sky-700 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            )}
          >
            <Activity className="h-3.5 w-3.5" />
            <span>Requests</span>
          </button>
          <button
            onClick={() => setMetricType("latency")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all",
              metricType === "latency"
                ? "bg-white text-emerald-700 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            )}
          >
            <Clock className="h-3.5 w-3.5" />
            <span>Latency</span>
          </button>
          <button
            onClick={() => setMetricType("errors")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all",
              metricType === "errors"
                ? "bg-white text-rose-700 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            )}
          >
            <AlertCircle className="h-3.5 w-3.5" />
            <span>Errors</span>
          </button>
        </div>

        {/* Timeframe Switcher */}
        <div className="flex items-center gap-1">
          {ranges.map((r) => (
            <button
              key={r.value}
              onClick={() => onRangeChange(r.value)}
              className={cn(
                "px-2.5 py-1 rounded text-xs font-mono font-medium transition-colors",
                selectedRange === r.value
                  ? "bg-slate-900 text-white font-bold"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      </CardHeader>

      <CardContent className="p-4 sm:p-6">
        <div className="h-[280px] w-full">
          {isLoading ? (
            <div className="h-full w-full flex items-center justify-center text-xs text-slate-500 font-mono">
              Loading telemetry series...
            </div>
          ) : data.length === 0 ? (
            <div className="h-full w-full flex items-center justify-center text-xs text-slate-500 font-mono">
              No telemetry data available for this range
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="skyLightGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0284C7" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#0284C7" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="emeraldLightGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#059669" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#059669" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="roseLightGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#E11D48" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#E11D48" stopOpacity={0.0} />
                  </linearGradient>
                </defs>

                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />

                <XAxis
                  dataKey="timeLabel"
                  stroke="#94A3B8"
                  tick={{ fill: "#64748B", fontSize: 11, fontFamily: "sans-serif" }}
                  axisLine={{ stroke: "#E2E8F0" }}
                  tickLine={false}
                />

                <YAxis
                  stroke="#94A3B8"
                  tick={{ fill: "#64748B", fontSize: 11, fontFamily: "sans-serif" }}
                  axisLine={{ stroke: "#E2E8F0" }}
                  tickLine={false}
                  tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v)}
                />

                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const d = payload[0].payload as ChartPoint;
                      return (
                        <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-lg text-xs space-y-1">
                          <p className="text-slate-500 font-medium text-[11px]">{d.timeLabel}</p>
                          <div className="flex items-center justify-between gap-4">
                            <span className="text-slate-600">{current.name}:</span>
                            <span className="font-bold text-slate-900">
                              {current.formatter(d[metricType as keyof ChartPoint] as number)}
                            </span>
                          </div>
                          {metricType === "requests" && (
                            <div className="flex items-center justify-between gap-4 text-[11px] text-slate-500">
                              <span>Error Rate:</span>
                              <span className={d.errorRate > 1 ? "text-rose-600 font-semibold" : "text-emerald-600"}>
                                {d.errorRate}%
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    }
                    return null;
                  }}
                />

                <Area
                  type="monotone"
                  dataKey={current.dataKey}
                  stroke={current.stroke}
                  strokeWidth={2}
                  fillOpacity={1}
                  fill={current.fill}
                  animationDuration={600}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

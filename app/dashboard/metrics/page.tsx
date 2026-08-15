"use client";

import React, { useState, useEffect } from "react";
import { Header } from "@/navigation/Header";
import { Card, CardHeader, CardTitle, CardContent } from "@/ui/Card";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { Activity, Clock } from "lucide-react";
import { formatLatency, formatNumber, formatUptime } from "@/lib/utils";

export default function MetricsPage() {
  const [range, setRange] = useState("24h");
  const [services, setServices] = useState<any[]>([]);
  const [metricsData, setMetricsData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadMetrics() {
      try {
        const [servicesRes, metricsRes] = await Promise.all([
          fetch("/api/services"),
          fetch(`/api/metrics?range=${range}`),
        ]);

        if (servicesRes.ok) {
          const sJson = await servicesRes.json();
          setServices(sJson.services || []);
        }

        if (metricsRes.ok) {
          const mJson = await metricsRes.json();
          setMetricsData(mJson.chartData || []);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    }

    loadMetrics();
  }, [range]);

  const ranges = ["1h", "6h", "24h", "7d", "30d"];

  return (
    <div className="space-y-6">
      <Header
        title="Metrics & Telemetry Explorer"
        subtitle="Aggregate telemetry across microservices, latency distribution, and error profiles."
      />

      <div className="px-6 space-y-6 max-w-7xl mx-auto">
        {/* Timeframe Switcher */}
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs text-slate-700">
            <Activity className="h-4 w-4 text-sky-600" />
            <span className="font-bold">Telemetry Window:</span>
            <span className="text-slate-500">Aggregated metrics</span>
          </div>

          <div className="flex items-center gap-1">
            {ranges.map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`px-3 py-1 rounded text-xs font-semibold transition-all ${
                  range === r
                    ? "bg-slate-900 text-white font-bold"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* 2 Comparison Graphs */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Request Volume Distribution */}
          <Card className="p-0 overflow-hidden">
            <CardHeader className="p-4 border-b border-slate-100 flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-sky-600" />
                <CardTitle className="text-sm font-semibold">Total Request Volume</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-4">
              <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={metricsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                    <XAxis
                      dataKey="timeLabel"
                      stroke="#94A3B8"
                      tick={{ fill: "#64748B", fontSize: 10, fontFamily: "sans-serif" }}
                      axisLine={{ stroke: "#E2E8F0" }}
                      tickLine={false}
                    />
                    <YAxis
                      stroke="#94A3B8"
                      tick={{ fill: "#64748B", fontSize: 10, fontFamily: "sans-serif" }}
                      axisLine={{ stroke: "#E2E8F0" }}
                      tickLine={false}
                    />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const d = payload[0].payload;
                          return (
                            <div className="rounded-lg border border-slate-200 bg-white p-2.5 shadow-lg text-xs space-y-1">
                              <p className="text-slate-500">{d.timeLabel}</p>
                              <p className="text-sky-700 font-bold">Requests: {d.requests.toLocaleString()}</p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar dataKey="requests" fill="#0284C7" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Average Latency Wave */}
          <Card className="p-0 overflow-hidden">
            <CardHeader className="p-4 border-b border-slate-100 flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-emerald-600" />
                <CardTitle className="text-sm font-semibold">Average Response Latency (ms)</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-4">
              <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={metricsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="emeraldMetricsLightGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#059669" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#059669" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                    <XAxis
                      dataKey="timeLabel"
                      stroke="#94A3B8"
                      tick={{ fill: "#64748B", fontSize: 10, fontFamily: "sans-serif" }}
                      axisLine={{ stroke: "#E2E8F0" }}
                      tickLine={false}
                    />
                    <YAxis
                      stroke="#94A3B8"
                      tick={{ fill: "#64748B", fontSize: 10, fontFamily: "sans-serif" }}
                      axisLine={{ stroke: "#E2E8F0" }}
                      tickLine={false}
                    />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const d = payload[0].payload;
                          return (
                            <div className="rounded-lg border border-slate-200 bg-white p-2.5 shadow-lg text-xs space-y-1">
                              <p className="text-slate-500">{d.timeLabel}</p>
                              <p className="text-emerald-700 font-bold">Avg Latency: {d.latency}ms</p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="latency"
                      stroke="#059669"
                      strokeWidth={2}
                      fill="url(#emeraldMetricsLightGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Service Latency Breakdown Table */}
        <Card className="p-0 overflow-hidden">
          <CardHeader className="p-4 border-b border-slate-100">
            <CardTitle className="text-sm font-semibold">Service Performance Benchmarks</CardTitle>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] text-slate-600 font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3">Service Name</th>
                  <th className="px-4 py-3">Current Latency</th>
                  <th className="px-4 py-3">Threshold</th>
                  <th className="px-4 py-3">Total Requests</th>
                  <th className="px-4 py-3">Uptime SLA</th>
                  <th className="px-5 py-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {services.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3 font-bold text-slate-900 font-sans">{s.name}</td>
                    <td className="px-4 py-3 text-emerald-700 font-bold">{formatLatency(s.currentLatency)}</td>
                    <td className="px-4 py-3 text-slate-600 font-semibold">{s.latencyThreshold}ms</td>
                    <td className="px-4 py-3 text-slate-700">{formatNumber(s.totalRequests)}</td>
                    <td className="px-4 py-3 text-slate-700 font-semibold">{formatUptime(s.uptimePercentage)}</td>
                    <td className="px-5 py-3 text-right">
                      <span className="capitalize text-[11px] text-slate-800 font-bold">{s.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}

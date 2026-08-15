"use client";

import React, { useState, useEffect, use } from "react";
import Link from "next/link";
import { Header } from "@/navigation/Header";
import { Badge } from "@/ui/Badge";
import { Button } from "@/ui/Button";
import { Card, CardHeader, CardTitle, CardContent } from "@/ui/Card";
import { IntegrationSnippets } from "@/services/IntegrationSnippets";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import {
  ArrowLeft,
  Clock,
  Zap,
  GitCommit,
  CheckCircle2,
} from "lucide-react";
import { formatLatency, formatUptime, formatNumber } from "@/lib/utils";

export default function ServiceDetailPage({
  params,
}: {
  params: Promise<{ serviceId: string }>;
}) {
  const { serviceId } = use(params);
  const [service, setService] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPinging, setIsPinging] = useState(false);

  const fetchServiceData = async () => {
    try {
      const res = await fetch(`/api/services/${serviceId}`);
      if (res.ok) {
        const data = await res.json();
        setService(data.service);
      }
    } catch (e) {
      console.error("Service detail fetch error:", e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchServiceData();
  }, [serviceId]);

  const handleTestPing = async () => {
    setIsPinging(true);
    try {
      await fetch("/api/heartbeat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: service?.id || serviceId,
          responseTime: Math.round(55 + Math.random() * 30),
          statusCode: 200,
          region: "us-east-1",
        }),
      });
      await fetchServiceData();
    } catch (e) {
      console.error(e);
    } finally {
      setIsPinging(false);
    }
  };

  if (isLoading) {
    return (
      <div className="p-8 text-center font-mono text-xs text-slate-500">
        Loading service telemetry...
      </div>
    );
  }

  if (!service) {
    return (
      <div className="p-8 text-center space-y-4">
        <p className="text-sm text-slate-700">Service not found.</p>
        <Link href="/dashboard/services">
          <Button variant="secondary" size="sm">
            Back to Services
          </Button>
        </Link>
      </div>
    );
  }

  const chartPoints = (service.metrics || []).map((m: any) => ({
    time: new Date(m.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    latency: m.responseTime,
    statusCode: m.statusCode,
  }));

  return (
    <div className="space-y-6">
      <Header
        title={service.name}
        subtitle={`${service.environment.toUpperCase()} • ${service.slug}`}
      />

      <div className="px-6 space-y-6 max-w-7xl mx-auto">
        {/* Navigation & Header Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/dashboard/services">
              <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>All Services</span>
              </Button>
            </Link>

            <Badge variant="status" status={service.status} />

            <span className="font-mono text-xs text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200 font-semibold">
              {service.environment}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={handleTestPing}
              isLoading={isPinging}
              className="text-xs"
            >
              <Zap className="h-3.5 w-3.5 text-amber-500" />
              <span>Send Heartbeat</span>
            </Button>
          </div>
        </div>

        {/* 4 KPI Telemetry Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Card className="p-4">
            <span className="text-[11px] font-bold uppercase text-slate-500">Uptime</span>
            <p className="text-2xl font-bold font-mono text-slate-900 mt-1">
              {formatUptime(service.uptimePercentage)}
            </p>
            <span className="text-[10px] text-emerald-700 font-bold font-mono">30-day window</span>
          </Card>

          <Card className="p-4">
            <span className="text-[11px] font-bold uppercase text-slate-500">Total Requests</span>
            <p className="text-2xl font-bold font-mono text-slate-900 mt-1">
              {formatNumber(service.totalRequests)}
            </p>
            <span className="text-[10px] text-sky-700 font-bold font-mono">All-time volume</span>
          </Card>

          <Card className="p-4">
            <span className="text-[11px] font-bold uppercase text-slate-500">Current Latency</span>
            <p className="text-2xl font-bold font-mono text-slate-900 mt-1">
              {formatLatency(service.currentLatency)}
            </p>
            <span className="text-[10px] text-slate-500 font-mono font-medium">
              Threshold: {service.latencyThreshold}ms
            </span>
          </Card>

          <Card className="p-4">
            <span className="text-[11px] font-bold uppercase text-slate-500">Latency Percentiles</span>
            <div className="mt-2 flex items-baseline justify-between text-xs font-mono">
              <div>
                <span className="text-slate-500 text-[10px] block">P50</span>
                <span className="font-bold text-slate-800">{service.stats?.p50 || 0}ms</span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] block">P95</span>
                <span className="font-bold text-amber-700">{service.stats?.p95 || 0}ms</span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] block">P99</span>
                <span className="font-bold text-rose-700">{service.stats?.p99 || 0}ms</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Latency History Chart */}
        <Card className="p-0 overflow-hidden">
          <CardHeader className="p-4 border-b border-slate-100 flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-emerald-600" />
              <CardTitle className="text-sm font-semibold">Response Latency (ms)</CardTitle>
            </div>
            <span className="text-xs font-mono text-slate-600 font-bold">
              Avg: {service.stats?.avgLatency || 0}ms
            </span>
          </CardHeader>

          <CardContent className="p-4">
            <div className="h-[220px] w-full">
              {chartPoints.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs text-slate-500 font-mono">
                  No telemetry metrics logged yet.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartPoints} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="serviceLatencyLightGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#059669" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#059669" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                    <XAxis
                      dataKey="time"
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
                    />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const d = payload[0].payload;
                          return (
                            <div className="rounded-lg border border-slate-200 bg-white p-2.5 shadow-lg text-xs space-y-1">
                              <p className="text-slate-500">{d.time}</p>
                              <p className="text-emerald-700 font-bold">Latency: {d.latency}ms</p>
                              <p className="text-slate-700">HTTP {d.statusCode}</p>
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
                      fillOpacity={1}
                      fill="url(#serviceLatencyLightGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Integration Snippets & Recent Deployments Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Integration Guide */}
          <IntegrationSnippets
            serviceId={service.id}
            serviceSlug={service.slug}
            apiKeyPrefix={service.apiKeys?.[0]?.keyPrefix}
          />

          {/* Recent Deployments for Service */}
          <Card className="p-0 overflow-hidden">
            <CardHeader className="p-4 border-b border-slate-100 flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <GitCommit className="h-4 w-4 text-sky-600" />
                <CardTitle className="text-sm font-semibold">Service Deployments</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-0 divide-y divide-slate-100 text-xs">
              {(!service.deployments || service.deployments.length === 0) ? (
                <div className="p-6 text-center text-slate-500 font-mono">
                  No deployments recorded for this service.
                </div>
              ) : (
                service.deployments.map((d: any) => (
                  <div key={d.id} className="p-3.5 flex items-center justify-between hover:bg-slate-50">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 font-mono">
                        <span className="font-bold text-sky-800">#{d.commitHash}</span>
                        <span className="text-[10px] text-slate-700 font-semibold uppercase bg-slate-100 px-1.5 py-0.5 rounded">
                          {d.environment}
                        </span>
                      </div>
                      <p className="text-slate-700 line-clamp-1">{d.commitMessage}</p>
                    </div>

                    <div className="text-right font-mono text-[11px]">
                      <span className="text-emerald-700 font-bold flex items-center gap-1 justify-end">
                        <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                        {d.durationSeconds}s
                      </span>
                      <span className="text-slate-500 text-[10px]">
                        {new Date(d.deployedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

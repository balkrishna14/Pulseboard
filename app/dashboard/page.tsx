"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Header } from "@/navigation/Header";
import { KpiCard } from "@/dashboard/KpiCard";
import { InteractiveAnalytics } from "@/dashboard/InteractiveAnalytics";
import { LiveFeed } from "@/dashboard/LiveFeed";
import { ServiceTable } from "@/dashboard/ServiceTable";
import { TrafficSimulatorBar } from "@/dashboard/TrafficSimulatorBar";
import { AddServiceModal } from "@/services/AddServiceModal";
import { ApiKeyRevealModal } from "@/services/ApiKeyRevealModal";
import { Activity, Clock, ShieldCheck, AlertTriangle, Radio, Plus, Layers } from "lucide-react";
import { Button } from "@/ui/Button";

export default function DashboardOverviewPage() {
  const [range, setRange] = useState("24h");
  const [chartData, setChartData] = useState<any[]>([]);
  const [kpis, setKpis] = useState({
    uptimePercentage: 99.98,
    totalRequests: 284921,
    errorRate: 0.42,
    avgLatency: 82,
    counts: { total: 4, healthy: 3, degraded: 1, down: 0 },
  });
  const [services, setServices] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddServiceOpen, setIsAddServiceOpen] = useState(false);
  const [revealKeyData, setRevealKeyData] = useState<{
    serviceName: string;
    apiKey: any;
  } | null>(null);

  const fetchDashboardData = useCallback(async () => {
    try {
      const [metricsRes, servicesRes] = await Promise.all([
        fetch(`/api/metrics?range=${range}`),
        fetch("/api/services"),
      ]);

      if (metricsRes.ok) {
        const metricsJson = await metricsRes.json();
        setChartData(metricsJson.chartData || []);
        if (metricsJson.kpis) setKpis(metricsJson.kpis);
      }

      if (servicesRes.ok) {
        const servicesJson = await servicesRes.json();
        setServices(servicesJson.services || []);
      }
    } catch (e) {
      console.error("Dashboard fetch error:", e);
    } finally {
      setIsLoading(false);
    }
  }, [range]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Handle SSE updates to live refresh KPIs and services
  useEffect(() => {
    let eventSource: EventSource | null = null;
    try {
      eventSource = new EventSource("/api/events");
      eventSource.onmessage = (e) => {
        try {
          const parsed = JSON.parse(e.data);
          if (
            parsed.channel === "pulse:heartbeat" ||
            parsed.channel === "pulse:incident:created" ||
            parsed.channel === "pulse:incident:updated"
          ) {
            fetchDashboardData();
          }
        } catch {}
      };
    } catch {}

    return () => {
      eventSource?.close();
    };
  }, [fetchDashboardData]);

  const handlePing = async (serviceId: string) => {
    try {
      await fetch("/api/heartbeat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId,
          responseTime: Math.round(45 + Math.random() * 35),
          statusCode: 200,
          region: "us-east-1",
        }),
      });
      fetchDashboardData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleServiceCreated = (newService: any, apiKey: any) => {
    setServices((prev) => [newService, ...prev]);
    setRevealKeyData({
      serviceName: newService.name,
      apiKey,
    });
    fetchDashboardData();
  };

  const hasIncidents = kpis.counts.degraded > 0 || kpis.counts.down > 0;

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <Header
        title="Overview"
        subtitle="Good evening, BalKrishna. Here's what's happening across your services."
        onAddService={() => setIsAddServiceOpen(true)}
      />

      <div className="px-6 space-y-6 max-w-7xl mx-auto">
        {/* Global Health Status Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border ${
                hasIncidents
                  ? "bg-amber-50 border-amber-200 text-amber-700"
                  : "bg-emerald-50 border-emerald-200 text-emerald-700"
              }`}
            >
              <Radio className="h-5 w-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    hasIncidents ? "bg-amber-500" : "bg-emerald-500 animate-ping"
                  }`}
                />
                <h2 className="text-sm font-bold text-slate-900 tracking-tight">
                  {hasIncidents
                    ? `${kpis.counts.degraded + kpis.counts.down} Service Anomaly Detected`
                    : "All Systems Operational"}
                </h2>
              </div>
              <p className="text-xs text-slate-500 mt-0.5 font-medium">
                Monitoring {kpis.counts.total} active services across us-east-1 and us-west-2
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold">
            <span className="px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700">
              {kpis.counts.healthy} Operational
            </span>
            {kpis.counts.degraded > 0 && (
              <span className="px-2.5 py-1 rounded-md bg-amber-50 border border-amber-200 text-amber-700">
                {kpis.counts.degraded} Degraded
              </span>
            )}
            {kpis.counts.down > 0 && (
              <span className="px-2.5 py-1 rounded-md bg-rose-50 border border-rose-200 text-rose-700">
                {kpis.counts.down} Down
              </span>
            )}
          </div>
        </div>

        {/* Traffic Simulator Bar */}
        <TrafficSimulatorBar onEventFired={fetchDashboardData} />

        {/* 4 Primary KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard
            title="Uptime"
            value={`${kpis.uptimePercentage}%`}
            change="+0.02%"
            isPositive={true}
            subtext="Target SLA: 99.95%"
            icon={<ShieldCheck className="h-4 w-4 text-emerald-600" />}
            variant={kpis.uptimePercentage >= 99.9 ? "emerald" : "amber"}
          />
          <KpiCard
            title="Total Requests"
            value={kpis.totalRequests.toLocaleString()}
            change="+12.4%"
            isPositive={true}
            subtext="24h volume"
            icon={<Activity className="h-4 w-4 text-sky-600" />}
          />
          <KpiCard
            title="Error Rate"
            value={`${kpis.errorRate}%`}
            change="-0.08%"
            isPositive={true}
            subtext="Threshold: 1.0%"
            icon={<AlertTriangle className="h-4 w-4 text-amber-600" />}
            variant={kpis.errorRate > 1.0 ? "rose" : "default"}
          />
          <KpiCard
            title="Avg Latency"
            value={`${kpis.avgLatency}ms`}
            change="-4ms"
            isPositive={true}
            subtext="P95: 114ms"
            icon={<Clock className="h-4 w-4 text-emerald-600" />}
          />
        </div>

        {/* Main Analytics + Live Feed Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Interactive Analytics Chart */}
          <div className="lg:col-span-2">
            <InteractiveAnalytics
              data={chartData}
              selectedRange={range}
              onRangeChange={setRange}
              isLoading={isLoading}
            />
          </div>

          {/* Real-time SSE Live Event Feed */}
          <div className="lg:col-span-1">
            <LiveFeed />
          </div>
        </div>

        {/* Services Table Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-sky-600" />
              <h3 className="text-sm font-bold text-slate-900">Registered Services</h3>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setIsAddServiceOpen(true)}
              className="text-xs"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Service</span>
            </Button>
          </div>

          <ServiceTable services={services} onPing={handlePing} />
        </div>
      </div>

      {/* Add Service Modal */}
      <AddServiceModal
        isOpen={isAddServiceOpen}
        onClose={() => setIsAddServiceOpen(false)}
        onSuccess={handleServiceCreated}
      />

      {/* API Key Reveal Modal */}
      <ApiKeyRevealModal
        isOpen={!!revealKeyData}
        onClose={() => setRevealKeyData(null)}
        serviceName={revealKeyData?.serviceName}
        apiKey={revealKeyData?.apiKey}
      />
    </div>
  );
}

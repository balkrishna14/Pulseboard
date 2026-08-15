"use client";

import React, { useState, useEffect, use } from "react";
import Link from "next/link";
import { UptimeBar90Days } from "@/status/UptimeBar90Days";
import { Badge } from "@/ui/Badge";
import { Card } from "@/ui/Card";
import { Radio, CheckCircle2, ExternalLink } from "lucide-react";
import { formatLatency, formatUptime } from "@/lib/utils";

export default function PublicStatusPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadStatus() {
      try {
        const res = await fetch(`/api/status/${slug}`);
        if (res.ok) {
          const json = await res.json();
          setData(json.statusPage);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    }
    loadStatus();
  }, [slug]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center font-mono text-xs text-slate-500">
        Loading system status...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-xl font-bold text-slate-900">Status Page Not Found</h1>
        <p className="text-xs text-slate-500 mt-1">This status page does not exist or is marked private.</p>
        <Link href="/" className="mt-4 text-sky-600 text-xs font-bold hover:underline">
          Return to PulseBoard
        </Link>
      </div>
    );
  }

  const isHealthy = data.overallStatusCode === "healthy";

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] selection:bg-sky-100 selection:text-sky-900">
      {/* Top Banner Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-4xl px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-600">
              <Radio className="h-4 w-4 animate-pulse" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-slate-900 tracking-tight">{data.title}</h1>
              <p className="text-[10px] font-mono text-slate-500 font-bold">SYSTEM STATUS PORTAL</p>
            </div>
          </div>

          <Link
            href="/"
            className="text-xs text-slate-500 hover:text-slate-900 flex items-center gap-1 transition-colors font-semibold"
          >
            <span>Powered by PulseBoard</span>
            <ExternalLink className="h-3 w-3" />
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-4xl px-6 py-10 space-y-8">
        {/* Global Operational Status Banner */}
        <div
          className={`p-6 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm ${
            isHealthy
              ? "bg-emerald-50 border-emerald-200 text-emerald-900"
              : "bg-amber-50 border-amber-200 text-amber-900"
          }`}
        >
          <div className="flex items-center gap-3.5">
            <div
              className={`h-10 w-10 rounded-xl flex items-center justify-center border ${
                isHealthy
                  ? "bg-emerald-100 border-emerald-300 text-emerald-700"
                  : "bg-amber-100 border-amber-300 text-amber-700"
              }`}
            >
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight text-slate-900">{data.overallStatus}</h2>
              <p className="text-xs text-slate-600">
                All monitoring telemetry and latency checks reporting within normal parameters.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono text-slate-700 font-bold">
            <span>90-Day SLA:</span>
            <span className="text-emerald-700">{data.uptime90Days}%</span>
          </div>
        </div>

        {/* 90-Day Historical Uptime Bar */}
        <Card className="p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">System Availability (Past 90 Days)</h3>
            <span className="text-xs font-mono text-emerald-700 font-bold">{data.uptime90Days}% Uptime</span>
          </div>
          <UptimeBar90Days history={data.uptimeHistory90Days} overallUptime={data.uptime90Days} />
        </Card>

        {/* Services Status List */}
        <Card className="p-0 overflow-hidden">
          <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Services & Infrastructure</h3>
            <span className="text-[11px] font-mono text-slate-500 font-bold">Live Status</span>
          </div>

          <div className="divide-y divide-slate-100">
            {data.services?.map((s: any) => (
              <div
                key={s.id}
                className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors"
              >
                <div className="space-y-0.5">
                  <span className="text-xs font-bold text-slate-900">{s.name}</span>
                  <div className="flex items-center gap-3 text-[11px] font-mono text-slate-500">
                    <span>Latency: {formatLatency(s.currentLatency)}</span>
                    <span>•</span>
                    <span>Uptime: {formatUptime(s.uptimePercentage)}</span>
                  </div>
                </div>

                <Badge variant="status" status={s.status} />
              </div>
            ))}
          </div>
        </Card>

        {/* Incident History Section */}
        <div className="space-y-4">
          <h3 className="text-base font-bold text-slate-900 tracking-tight">Recent Incidents & Maintenance</h3>

          {(!data.recentIncidents || data.recentIncidents.length === 0) ? (
            <Card className="p-8 text-center text-xs text-slate-500 font-mono">
              No incidents reported in the past 90 days.
            </Card>
          ) : (
            <div className="space-y-3">
              {data.recentIncidents.map((inc: any) => {
                const isIncResolved = inc.status === "resolved";
                return (
                  <Card key={inc.id} className="p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span
                          className={`h-2.5 w-2.5 rounded-full ${
                            isIncResolved ? "bg-emerald-500" : "bg-amber-500 animate-ping"
                          }`}
                        />
                        <h4 className="text-sm font-bold text-slate-900">{inc.title}</h4>
                      </div>
                      <span className="font-mono text-xs uppercase bg-slate-100 px-2 py-0.5 rounded text-slate-800 font-bold border border-slate-200">
                        {inc.status}
                      </span>
                    </div>

                    <p className="text-xs text-slate-700">{inc.description}</p>

                    {/* Timeline Updates */}
                    {inc.events?.length > 0 && (
                      <div className="pt-3 border-t border-slate-100 space-y-2">
                        {inc.events.map((ev: any, idx: number) => (
                          <div key={idx} className="text-xs flex items-start gap-2 text-slate-600">
                            <span className="font-mono text-[10px] text-slate-500 font-bold flex-shrink-0 mt-0.5">
                              {new Date(ev.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}:
                            </span>
                            <span>{ev.message}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Public Footer */}
      <footer className="border-t border-slate-200 py-8 text-center text-xs text-slate-500 font-mono">
        <p>© {new Date().getFullYear()} PulseBoard Cloud. Real-time telemetry monitoring.</p>
      </footer>
    </div>
  );
}

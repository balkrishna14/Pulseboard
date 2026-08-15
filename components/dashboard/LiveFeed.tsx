"use client";

import React, { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/ui/Card";
import { Radio, AlertTriangle, CheckCircle2, GitCommit, Activity } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FeedEvent {
  id: string;
  type: "heartbeat" | "incident_created" | "incident_updated" | "deployment" | "info";
  title: string;
  subtitle?: string;
  timestamp: string;
  status?: string;
  latency?: number;
}

export function LiveFeed() {
  const [events, setEvents] = useState<FeedEvent[]>([
    {
      id: "initial-1",
      type: "heartbeat",
      title: "DocRev API health check passed",
      subtitle: "82ms response time • us-east-1",
      timestamp: new Date(Date.now() - 60000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      status: "healthy",
      latency: 82,
    },
    {
      id: "initial-2",
      type: "incident_created",
      title: "API latency spike alert",
      subtitle: "342ms > 250ms threshold",
      timestamp: new Date(Date.now() - 120000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      status: "degraded",
    },
    {
      id: "initial-3",
      type: "deployment",
      title: "Deployment #8f21ac completed",
      subtitle: "DocRev API • Production (2m 14s)",
      timestamp: new Date(Date.now() - 300000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      status: "success",
    },
    {
      id: "initial-4",
      type: "heartbeat",
      title: "Database Cluster latency normal",
      subtitle: "21ms response time",
      timestamp: new Date(Date.now() - 420000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      status: "healthy",
      latency: 21,
    },
  ]);

  useEffect(() => {
    let eventSource: EventSource | null = null;
    try {
      eventSource = new EventSource("/api/events");

      eventSource.onmessage = (e) => {
        try {
          const parsed = JSON.parse(e.data);
          if (parsed.channel === "pulse:heartbeat") {
            const data = parsed.payload;
            const newEvent: FeedEvent = {
              id: `hb-${Date.now()}-${Math.random()}`,
              type: "heartbeat",
              title: `${data.serviceName || "Service"} heartbeat received`,
              subtitle: `${Math.round(data.responseTime)}ms • HTTP ${data.statusCode}`,
              timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
              status: data.status,
              latency: data.responseTime,
            };
            setEvents((prev) => [newEvent, ...prev.slice(0, 19)]);
          } else if (parsed.channel === "pulse:incident:created") {
            const data = parsed.payload;
            const newEvent: FeedEvent = {
              id: `inc-${Date.now()}`,
              type: "incident_created",
              title: `Incident: ${data.title}`,
              subtitle: `${data.serviceName} • Severity ${data.severity}`,
              timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
              status: "down",
            };
            setEvents((prev) => [newEvent, ...prev.slice(0, 19)]);
          } else if (parsed.channel === "pulse:incident:updated") {
            const data = parsed.payload;
            const newEvent: FeedEvent = {
              id: `incu-${Date.now()}`,
              type: "incident_updated",
              title: `Incident resolved: ${data.serviceName}`,
              subtitle: data.message || "Status returned to operational",
              timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
              status: "healthy",
            };
            setEvents((prev) => [newEvent, ...prev.slice(0, 19)]);
          } else if (parsed.channel === "pulse:deployment") {
            const data = parsed.payload;
            const newEvent: FeedEvent = {
              id: `dep-${Date.now()}`,
              type: "deployment",
              title: `Deployment #${data.commitHash} on ${data.serviceName}`,
              subtitle: `Status: ${data.status}`,
              timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
              status: data.status,
            };
            setEvents((prev) => [newEvent, ...prev.slice(0, 19)]);
          }
        } catch {}
      };
    } catch {}

    return () => {
      eventSource?.close();
    };
  }, []);

  const getIcon = (item: FeedEvent) => {
    switch (item.type) {
      case "incident_created":
        return <AlertTriangle className="h-3.5 w-3.5 text-rose-600" />;
      case "incident_updated":
        return <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />;
      case "deployment":
        return <GitCommit className="h-3.5 w-3.5 text-sky-600" />;
      default:
        return item.latency && item.latency > 200 ? (
          <Activity className="h-3.5 w-3.5 text-amber-600" />
        ) : (
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
        );
    }
  };

  return (
    <Card className="p-0 overflow-hidden h-full flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 p-4">
        <div className="flex items-center gap-2">
          <Radio className="h-4 w-4 text-emerald-600 animate-pulse" />
          <CardTitle className="text-sm font-semibold">Real-Time Event Stream</CardTitle>
        </div>
        <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
          ● STREAMING
        </span>
      </CardHeader>

      <CardContent className="p-0 flex-1 overflow-y-auto max-h-[320px] divide-y divide-slate-100">
        {events.map((event) => (
          <div
            key={event.id}
            className="flex items-start justify-between gap-3 p-3 text-xs hover:bg-slate-50 transition-colors"
          >
            <div className="flex items-start gap-2.5">
              <div className="mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-md bg-slate-100 border border-slate-200">
                {getIcon(event)}
              </div>
              <div>
                <p className="font-semibold text-slate-800">{event.title}</p>
                {event.subtitle && (
                  <p className="text-[11px] text-slate-500 font-mono mt-0.5">{event.subtitle}</p>
                )}
              </div>
            </div>

            <span className="flex-shrink-0 font-mono text-[10px] text-slate-500">
              {event.timestamp}
            </span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

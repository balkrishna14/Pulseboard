"use client";

import React, { useState } from "react";
import { Header } from "@/navigation/Header";
import { Card, CardHeader, CardTitle, CardContent } from "@/ui/Card";
import { Button } from "@/ui/Button";
import { Copy, Check, Shield } from "lucide-react";

export default function ApiDocsPage() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const endpoints = [
    {
      id: "heartbeat",
      method: "POST",
      path: "/api/heartbeat",
      title: "Ingest Service Heartbeat",
      description: "Send telemetry pings containing response latency, HTTP status codes, and optional CPU/memory usage.",
      auth: "Bearer <PULSEBOARD_API_KEY>",
      body: `{
  "serviceId": "docrev-api",
  "responseTime": 64,
  "statusCode": 200,
  "cpuUsage": 42.5,
  "memoryUsage": 68.1,
  "region": "us-east-1"
}`,
      response: `{
  "success": true,
  "service": {
    "id": "service-cuid",
    "name": "DocRev API",
    "status": "healthy",
    "currentLatency": 64,
    "uptimePercentage": 99.98
  },
  "metric": {
    "id": "metric-cuid",
    "responseTime": 64,
    "statusCode": 200,
    "timestamp": "2026-08-14T18:00:00.000Z"
  }
}`,
    },
    {
      id: "services-get",
      method: "GET",
      path: "/api/services",
      title: "List All Registered Services",
      description: "Retrieve all monitored services with their current health statuses, latency, and uptime SLA.",
      auth: "Cookie Session or API Key",
      body: null,
      response: `{
  "services": [
    {
      "id": "cuid_1",
      "name": "DocRev API",
      "slug": "docrev-api",
      "status": "healthy",
      "currentLatency": 82,
      "uptimePercentage": 99.98,
      "totalRequests": 284921
    }
  ]
}`,
    },
    {
      id: "metrics-get",
      method: "GET",
      path: "/api/metrics?range=24h&serviceId=docrev-api",
      title: "Query Aggregated Metrics",
      description: "Fetch time-bucketed telemetry data points and global KPI counters for charts.",
      auth: "Cookie Session",
      body: null,
      response: `{
  "chartData": [
    {
      "timestamp": "2026-08-14T17:00:00.000Z",
      "timeLabel": "05:00 PM",
      "requests": 2840,
      "errors": 2,
      "errorRate": 0.07,
      "latency": 78
    }
  ],
  "kpis": {
    "totalRequests": 284921,
    "uptimePercentage": 99.98,
    "avgLatency": 82
  }
}`,
    },
    {
      id: "events-stream",
      method: "GET",
      path: "/api/events",
      title: "Server-Sent Events (SSE) Stream",
      description: "Subscribe to real-time telemetry broadcasts, automated incident triggers, and release notifications.",
      auth: "Public / Session Stream",
      body: null,
      response: `data: {"channel":"pulse:heartbeat","payload":{"serviceName":"DocRev API","responseTime":74,"status":"healthy"}}\n\n`,
    },
  ];

  return (
    <div className="space-y-6">
      <Header
        title="Developer API Reference"
        subtitle="Complete REST and Server-Sent Events API reference for telemetry ingestion and querying."
      />

      <div className="px-6 space-y-6 max-w-5xl mx-auto">
        {/* Authentication Guide */}
        <Card className="p-5 space-y-3 border-sky-200 bg-sky-50/50">
          <div className="flex items-center gap-2 text-sky-900 font-bold">
            <Shield className="h-4 w-4 text-sky-700" />
            <h3 className="text-sm font-semibold">API Key Authentication</h3>
          </div>
          <p className="text-xs text-slate-700 leading-relaxed font-medium">
            All telemetry ingestion endpoints authenticate requests using a Bearer token in the{" "}
            <code className="text-sky-800 font-mono bg-white px-1.5 py-0.5 rounded border border-sky-200 font-bold">Authorization</code> header:
          </p>
          <div className="rounded-lg bg-white border border-slate-200 p-3 font-mono text-xs text-slate-800 font-bold shadow-xs">
            Authorization: Bearer pb_live_••••••••••••••••••••••••
          </div>
        </Card>

        {/* Endpoints List */}
        <div className="space-y-6">
          {endpoints.map((ep) => (
            <Card key={ep.id} className="p-0 overflow-hidden">
              <CardHeader className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 font-mono text-xs">
                  <span
                    className={`px-2 py-0.5 rounded font-bold uppercase ${
                      ep.method === "POST"
                        ? "bg-sky-100 text-sky-800 border border-sky-200"
                        : "bg-emerald-100 text-emerald-800 border border-emerald-200"
                    }`}
                  >
                    {ep.method}
                  </span>
                  <span className="font-bold text-slate-900">{ep.path}</span>
                </div>

                <span className="text-[11px] font-mono text-slate-500 font-semibold">Auth: {ep.auth}</span>
              </CardHeader>

              <CardContent className="p-5 space-y-4 text-xs">
                <div>
                  <h4 className="font-bold text-slate-900">{ep.title}</h4>
                  <p className="text-slate-600 mt-1">{ep.description}</p>
                </div>

                {ep.body && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] font-bold uppercase text-slate-500">Request Body (JSON)</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCopy(`${ep.id}-req`, ep.body)}
                        className="h-6 text-[10px] px-2"
                      >
                        {copiedId === `${ep.id}-req` ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                        <span>{copiedId === `${ep.id}-req` ? "Copied" : "Copy"}</span>
                      </Button>
                    </div>
                    <pre className="p-3 bg-slate-900 rounded-lg border border-slate-800 font-mono text-[11px] text-sky-300 overflow-x-auto">
                      <code>{ep.body}</code>
                    </pre>
                  </div>
                )}

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-bold uppercase text-slate-500">Example Response</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleCopy(`${ep.id}-res`, ep.response)}
                      className="h-6 text-[10px] px-2"
                    >
                      {copiedId === `${ep.id}-res` ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                      <span>{copiedId === `${ep.id}-res` ? "Copied" : "Copy"}</span>
                    </Button>
                  </div>
                  <pre className="p-3 bg-slate-900 rounded-lg border border-slate-800 font-mono text-[11px] text-emerald-300 overflow-x-auto">
                    <code>{ep.response}</code>
                  </pre>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

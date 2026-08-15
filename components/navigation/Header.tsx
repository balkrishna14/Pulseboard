"use client";

import React, { useState, useEffect } from "react";
import { Plus, Zap, ExternalLink } from "lucide-react";
import { Button } from "@/ui/Button";
import Link from "next/link";

export interface HeaderProps {
  title?: string;
  subtitle?: string;
  onAddService?: () => void;
  onSimulateTraffic?: () => void;
}

export function Header({
  title,
  subtitle,
  onAddService,
  onSimulateTraffic,
}: HeaderProps) {
  const [isSseConnected, setIsSseConnected] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);

  // Check SSE stream connectivity
  useEffect(() => {
    try {
      const eventSource = new EventSource("/api/events");
      eventSource.onopen = () => setIsSseConnected(true);
      eventSource.onerror = () => setIsSseConnected(false);

      return () => {
        eventSource.close();
      };
    } catch {
      setIsSseConnected(false);
    }
  }, []);

  const handleSimulate = async () => {
    setIsSimulating(true);
    try {
      if (onSimulateTraffic) {
        onSimulateTraffic();
      } else {
        await fetch("/api/heartbeat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            serviceId: "docrev-api",
            responseTime: Math.round(65 + Math.random() * 30),
            statusCode: 200,
            region: "us-east-1",
          }),
        });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setTimeout(() => setIsSimulating(false), 800);
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white/95 px-6 backdrop-blur-md">
      {/* Title / Breadcrumb */}
      <div>
        <h1 className="text-base font-bold text-slate-900 tracking-tight">
          {title || "Dashboard Overview"}
        </h1>
        {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
      </div>

      {/* Action Controls & Real-Time Status */}
      <div className="flex items-center gap-3">
        {/* Real-Time SSE Indicator */}
        <div
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono border transition-all ${
            isSseConnected
              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
              : "bg-slate-100 text-slate-600 border-slate-200"
          }`}
          title={isSseConnected ? "Live SSE event stream connected" : "Connecting to event stream..."}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              isSseConnected ? "bg-emerald-500 animate-ping" : "bg-slate-400"
            }`}
          />
          <span className="text-[11px] font-bold">
            {isSseConnected ? "LIVE" : "CONNECTING"}
          </span>
        </div>

        {/* Public Status Page Shortcut */}
        <Link
          href="/status/pulse-cloud"
          target="_blank"
          className="hidden sm:inline-flex items-center gap-1.5 text-xs text-slate-600 hover:text-slate-900 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 transition-colors border border-slate-200 bg-white"
        >
          <span>Status Page</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>

        {/* Traffic Simulation Button */}
        <Button
          variant="secondary"
          size="sm"
          onClick={handleSimulate}
          isLoading={isSimulating}
          className="text-xs"
          title="Send immediate simulated heartbeat payload"
        >
          <Zap className="h-3.5 w-3.5 text-amber-500" />
          <span className="hidden sm:inline">Send Heartbeat</span>
        </Button>

        {/* Add Service Button */}
        {onAddService && (
          <Button size="sm" onClick={onAddService} className="text-xs font-semibold">
            <Plus className="h-3.5 w-3.5" />
            <span>Add Service</span>
          </Button>
        )}
      </div>
    </header>
  );
}

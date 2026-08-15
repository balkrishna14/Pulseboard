"use client";

import React, { useState } from "react";
import { Zap, AlertTriangle, CheckCircle2, Flame, Loader2 } from "lucide-react";
import { Button } from "@/ui/Button";

interface TrafficSimulatorBarProps {
  onEventFired?: () => void;
}

export function TrafficSimulatorBar({ onEventFired }: TrafficSimulatorBarProps) {
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [lastMessage, setLastMessage] = useState<string | null>(null);

  const triggerSimulation = async (type: "normal" | "spike" | "error" | "recover") => {
    setLoadingAction(type);
    try {
      if (type === "normal") {
        const services = ["docrev-api", "auth-service", "notification-worker", "database-cluster"];
        for (const s of services) {
          await fetch("/api/heartbeat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              serviceId: s,
              responseTime: Math.round(35 + Math.random() * 45),
              statusCode: 200,
              region: "us-east-1",
            }),
          });
        }
        setLastMessage("Sent normal traffic burst across all 4 services");
      } else if (type === "spike") {
        await fetch("/api/heartbeat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            serviceId: "docrev-api",
            responseTime: 480,
            statusCode: 200,
            region: "us-east-1",
          }),
        });
        setLastMessage("Injected latency spike: 480ms (Triggered auto-incident)");
      } else if (type === "error") {
        await fetch("/api/heartbeat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            serviceId: "notification-worker",
            responseTime: 620,
            statusCode: 503,
            region: "us-west-2",
          }),
        });
        setLastMessage("Injected HTTP 503 error (Triggered critical alert)");
      } else if (type === "recover") {
        const services = ["docrev-api", "notification-worker"];
        for (const s of services) {
          await fetch("/api/heartbeat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              serviceId: s,
              responseTime: 45,
              statusCode: 200,
              region: "us-east-1",
            }),
          });
        }
        setLastMessage("Services recovered to healthy operational state");
      }

      if (onEventFired) onEventFired();
    } catch (e: any) {
      setLastMessage(`Error: ${e.message}`);
    } finally {
      setLoadingAction(null);
      setTimeout(() => setLastMessage(null), 4000);
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-200 bg-sky-50/60 px-4 py-3 text-xs shadow-sm">
      <div className="flex items-center gap-2">
        <span className="flex h-2 w-2 rounded-full bg-sky-500 animate-pulse" />
        <span className="font-bold text-sky-900">Live Traffic Control:</span>
        <span className="text-slate-600 hidden sm:inline">
          Test real-time SSE updates and automated incident triggers
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          disabled={!!loadingAction}
          onClick={() => triggerSimulation("normal")}
          className="h-7 text-xs bg-white text-slate-800 hover:bg-slate-50 border-slate-200"
        >
          {loadingAction === "normal" ? <Loader2 className="h-3 w-3 animate-spin" /> : <Zap className="h-3 w-3 text-emerald-600" />}
          <span>Burst Traffic</span>
        </Button>

        <Button
          variant="secondary"
          size="sm"
          disabled={!!loadingAction}
          onClick={() => triggerSimulation("spike")}
          className="h-7 text-xs border-amber-300 text-amber-800 bg-amber-50 hover:bg-amber-100"
        >
          {loadingAction === "spike" ? <Loader2 className="h-3 w-3 animate-spin" /> : <Flame className="h-3 w-3 text-amber-600" />}
          <span>Inject Latency Spike</span>
        </Button>

        <Button
          variant="secondary"
          size="sm"
          disabled={!!loadingAction}
          onClick={() => triggerSimulation("error")}
          className="h-7 text-xs border-rose-300 text-rose-800 bg-rose-50 hover:bg-rose-100"
        >
          {loadingAction === "error" ? <Loader2 className="h-3 w-3 animate-spin" /> : <AlertTriangle className="h-3 w-3 text-rose-600" />}
          <span>Inject 503 Error</span>
        </Button>

        <Button
          variant="emerald"
          size="sm"
          disabled={!!loadingAction}
          onClick={() => triggerSimulation("recover")}
          className="h-7 text-xs"
        >
          {loadingAction === "recover" ? <Loader2 className="h-3 w-3 animate-spin" /> : <CheckCircle2 className="h-3 w-3 text-emerald-600" />}
          <span>Auto-Recover All</span>
        </Button>
      </div>

      {lastMessage && (
        <div className="w-full text-center font-semibold text-[11px] text-sky-800 animate-in fade-in duration-150">
          ✓ {lastMessage}
        </div>
      )}
    </div>
  );
}

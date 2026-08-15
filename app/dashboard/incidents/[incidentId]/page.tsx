"use client";

import React, { useState, useEffect, use } from "react";
import Link from "next/link";
import { Header } from "@/navigation/Header";
import { Badge } from "@/ui/Badge";
import { Button } from "@/ui/Button";
import { Card, CardHeader, CardTitle, CardContent } from "@/ui/Card";
import { AiAnalysisModal } from "@/incidents/AiAnalysisModal";
import {
  ArrowLeft,
  Clock,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

export default function IncidentDetailPage({
  params,
}: {
  params: Promise<{ incidentId: string }>;
}) {
  const { incidentId } = use(params);
  const [incident, setIncident] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [newUpdateMessage, setNewUpdateMessage] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  const fetchIncident = async () => {
    try {
      const res = await fetch(`/api/incidents/${incidentId}`);
      if (res.ok) {
        const data = await res.json();
        setIncident(data.incident);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchIncident();
  }, [incidentId]);

  const handleUpdateStatus = async (status: string) => {
    setIsUpdating(true);
    try {
      await fetch(`/api/incidents/${incidentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          message: newUpdateMessage || `Status changed to ${status}`,
        }),
      });
      setNewUpdateMessage("");
      fetchIncident();
    } catch (e) {
      console.error(e);
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return <div className="p-8 text-center font-mono text-xs text-slate-500">Loading incident...</div>;
  }

  if (!incident) {
    return (
      <div className="p-8 text-center space-y-3">
        <p className="text-sm text-slate-700">Incident not found.</p>
        <Link href="/dashboard/incidents">
          <Button variant="secondary" size="sm">Back to Incidents</Button>
        </Link>
      </div>
    );
  }

  const isResolved = incident.status === "resolved";

  return (
    <div className="space-y-6">
      <Header title="Incident Details" subtitle={`Incident #${incident.id.slice(-8)}`} />

      <div className="px-6 space-y-6 max-w-5xl mx-auto">
        {/* Navigation & Status Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/dashboard/incidents">
              <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>All Incidents</span>
              </Button>
            </Link>

            <Badge variant="severity" severity={incident.severity} />
            <span className="font-mono text-xs uppercase bg-slate-100 px-2.5 py-1 rounded text-slate-800 font-bold border border-slate-200">
              {incident.status}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              onClick={() => setIsAiModalOpen(true)}
              className="text-xs font-bold gap-1.5 bg-slate-900 text-white hover:bg-slate-800"
            >
              <Sparkles className="h-4 w-4 text-sky-400" />
              <span>Analyze Incident with AI</span>
            </Button>
          </div>
        </div>

        {/* Incident Summary Card */}
        <Card className="p-5 space-y-3">
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">{incident.title}</h2>
          <p className="text-xs text-slate-600 leading-relaxed font-medium">{incident.description}</p>

          <div className="pt-3 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
            <div>
              <span className="text-slate-500 block text-[10px] font-bold">SERVICE</span>
              <span className="text-slate-800 font-bold">{incident.service?.name}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px] font-bold">TRIGGER</span>
              <span className="text-slate-800 font-bold uppercase">{incident.triggeredBy}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px] font-bold">STARTED</span>
              <span className="text-slate-800 font-bold">
                {new Date(incident.startedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px] font-bold">STATUS</span>
              <span className={isResolved ? "text-emerald-700 font-bold" : "text-amber-700 font-bold"}>
                {isResolved ? "RESOLVED" : "ACTIVE"}
              </span>
            </div>
          </div>
        </Card>

        {/* Timeline Updates Section */}
        <Card className="p-0 overflow-hidden">
          <CardHeader className="p-4 border-b border-slate-100">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Clock className="h-4 w-4 text-sky-600" />
              <span>Incident Response Timeline</span>
            </CardTitle>
          </CardHeader>

          <CardContent className="p-6 space-y-6">
            {/* Timeline Stream */}
            <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
              {(incident.events || []).map((event: any, idx: number) => (
                <div key={event.id || idx} className="relative group">
                  {/* Dot */}
                  <span
                    className={`absolute -left-6 top-1 flex h-4 w-4 items-center justify-center rounded-full border bg-white ${
                      event.status === "resolved"
                        ? "border-emerald-500 text-emerald-600"
                        : "border-sky-500 text-sky-600"
                    }`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-current" />
                  </span>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2 font-mono text-xs">
                      <span className="font-bold uppercase text-slate-800">{event.status}</span>
                      <span className="text-slate-500 text-[11px]">
                        {new Date(event.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">{event.message}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Post Update Actions Form */}
            {!isResolved && (
              <div className="pt-6 border-t border-slate-100 space-y-3">
                <h4 className="text-xs font-bold text-slate-800">Post Timeline Update</h4>
                <textarea
                  rows={2}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20 shadow-sm"
                  placeholder="Describe status updates, root cause findings, or mitigation steps..."
                  value={newUpdateMessage}
                  onChange={(e) => setNewUpdateMessage(e.target.value)}
                />

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => handleUpdateStatus("identified")}
                      isLoading={isUpdating}
                      className="text-xs h-8 font-semibold"
                    >
                      Mark Identified
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => handleUpdateStatus("monitoring")}
                      isLoading={isUpdating}
                      className="text-xs h-8 font-semibold"
                    >
                      Mark Monitoring
                    </Button>
                  </div>

                  <Button
                    size="sm"
                    variant="emerald"
                    onClick={() => handleUpdateStatus("resolved")}
                    isLoading={isUpdating}
                    className="text-xs h-8 font-bold"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Resolve Incident</span>
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* AI Analysis Modal */}
      <AiAnalysisModal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        incidentId={incident.id}
        existingAnalysis={incident.aiAnalysis}
      />
    </div>
  );
}

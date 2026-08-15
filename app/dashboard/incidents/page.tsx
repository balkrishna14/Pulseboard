"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Header } from "@/navigation/Header";
import { CreateIncidentModal } from "@/incidents/CreateIncidentModal";
import { Badge } from "@/ui/Badge";
import { Button } from "@/ui/Button";
import { Card } from "@/ui/Card";
import { CheckCircle2, Plus, ChevronRight, Sparkles } from "lucide-react";

export default function IncidentsPage() {
  const [incidents, setIncidents] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [incRes, servRes] = await Promise.all([
        fetch(`/api/incidents${statusFilter !== "all" ? `?status=${statusFilter}` : ""}`),
        fetch("/api/services"),
      ]);

      if (incRes.ok) {
        const incJson = await incRes.json();
        setIncidents(incJson.incidents || []);
      }

      if (servRes.ok) {
        const servJson = await servRes.json();
        setServices(servJson.services || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [statusFilter]);

  const handleCreated = (newIncident: any) => {
    setIncidents((prev) => [newIncident, ...prev]);
    fetchData();
  };

  return (
    <div className="space-y-6">
      <Header
        title="Incident Management"
        subtitle="Active anomaly detection, triage timelines, and root-cause resolution."
      />

      <div className="px-6 space-y-4 max-w-7xl mx-auto">
        {/* Controls Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          {/* Status Tabs */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button
              onClick={() => setStatusFilter("all")}
              className={`px-3 py-1 rounded text-xs font-bold transition-all ${
                statusFilter === "all"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              All ({incidents.length})
            </button>
            <button
              onClick={() => setStatusFilter("open")}
              className={`px-3 py-1 rounded text-xs font-bold transition-all ${
                statusFilter === "open"
                  ? "bg-white text-amber-800 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Active
            </button>
            <button
              onClick={() => setStatusFilter("resolved")}
              className={`px-3 py-1 rounded text-xs font-bold transition-all ${
                statusFilter === "resolved"
                  ? "bg-white text-emerald-800 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Resolved
            </button>
          </div>

          <Button
            size="sm"
            onClick={() => setIsCreateOpen(true)}
            className="text-xs font-semibold"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Declare Incident</span>
          </Button>
        </div>

        {/* Incidents List */}
        {incidents.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-12 text-center space-y-2 shadow-sm">
            <CheckCircle2 className="h-8 w-8 text-emerald-600 mx-auto" />
            <h3 className="text-sm font-bold text-slate-900">No Incidents Reported</h3>
            <p className="text-xs text-slate-500">All monitored services are operating normally.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {incidents.map((incident) => {
              const isResolved = incident.status === "resolved";
              return (
                <Link
                  key={incident.id}
                  href={`/dashboard/incidents/${incident.id}`}
                  className="block"
                >
                  <Card
                    interactive
                    className={`p-4 border-l-4 ${
                      isResolved
                        ? "border-l-emerald-500"
                        : incident.severity === "critical"
                        ? "border-l-rose-500"
                        : "border-l-amber-500"
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`flex h-2.5 w-2.5 rounded-full ${
                              isResolved ? "bg-emerald-500" : "bg-amber-500 animate-ping"
                            }`}
                          />
                          <h3 className="text-sm font-bold text-slate-900">{incident.title}</h3>
                          <Badge variant="severity" severity={incident.severity} />
                          <span className="text-xs font-mono font-bold uppercase bg-slate-100 px-2 py-0.5 rounded text-slate-700">
                            {incident.status}
                          </span>
                        </div>

                        <p className="text-xs text-slate-600 line-clamp-1">{incident.description}</p>

                        <div className="flex items-center gap-4 text-[11px] font-mono text-slate-500">
                          <span className="font-semibold text-slate-700">Service: {incident.service?.name}</span>
                          <span>•</span>
                          <span>
                            Started: {new Date(incident.startedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </span>
                          {incident.events?.length > 0 && (
                            <>
                              <span>•</span>
                              <span>{incident.events.length} timeline events</span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center">
                        <Button variant="secondary" size="sm" className="h-8 text-xs font-bold gap-1 text-sky-800 border-sky-200 bg-sky-50 hover:bg-sky-100">
                          <Sparkles className="h-3.5 w-3.5 text-sky-600" />
                          <span>AI Triage</span>
                          <ChevronRight className="h-3.5 w-3.5 ml-0.5" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      <CreateIncidentModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        services={services}
        onSuccess={handleCreated}
      />
    </div>
  );
}

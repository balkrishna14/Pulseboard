"use client";

import React, { useState, useEffect } from "react";
import { Header } from "@/navigation/Header";
import { ServiceTable } from "@/dashboard/ServiceTable";
import { AddServiceModal } from "@/services/AddServiceModal";
import { ApiKeyRevealModal } from "@/services/ApiKeyRevealModal";
import { Input } from "@/ui/Input";
import { Search } from "lucide-react";

export default function ServicesPage() {
  const [services, setServices] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [envFilter, setEnvFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [revealKeyData, setRevealKeyData] = useState<{
    serviceName: string;
    apiKey: any;
  } | null>(null);

  const fetchServices = async () => {
    try {
      const res = await fetch("/api/services");
      if (res.ok) {
        const data = await res.json();
        setServices(data.services || []);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const filteredServices = services.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.slug.toLowerCase().includes(search.toLowerCase());
    const matchesEnv = envFilter === "all" || s.environment === envFilter;
    const matchesStatus = statusFilter === "all" || s.status === statusFilter;
    return matchesSearch && matchesEnv && matchesStatus;
  });

  const handlePing = async (serviceId: string) => {
    await fetch("/api/heartbeat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        serviceId,
        responseTime: Math.round(50 + Math.random() * 40),
        statusCode: 200,
        region: "us-east-1",
      }),
    });
    fetchServices();
  };

  const handleCreated = (service: any, apiKey: any) => {
    setServices((prev) => [service, ...prev]);
    setRevealKeyData({ serviceName: service.name, apiKey });
  };

  return (
    <div className="space-y-6">
      <Header
        title="Services Catalog"
        subtitle="Manage and monitor all registered microservices, endpoints, and background workers."
        onAddService={() => setIsAddOpen(true)}
      />

      <div className="px-6 space-y-4 max-w-7xl mx-auto">
        {/* Filters and Search Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="w-full sm:w-72">
            <Input
              placeholder="Search by name or slug..."
              icon={<Search className="h-4 w-4 text-slate-400" />}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={envFilter}
              onChange={(e) => setEnvFilter(e.target.value)}
              className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/30 shadow-sm"
            >
              <option value="all">All Environments</option>
              <option value="production">Production</option>
              <option value="staging">Staging</option>
              <option value="development">Development</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/30 shadow-sm"
            >
              <option value="all">All Statuses</option>
              <option value="healthy">Operational</option>
              <option value="degraded">Degraded</option>
              <option value="down">Down</option>
            </select>
          </div>
        </div>

        {/* Services List Table */}
        <ServiceTable services={filteredServices} onPing={handlePing} />
      </div>

      <AddServiceModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onSuccess={handleCreated}
      />

      <ApiKeyRevealModal
        isOpen={!!revealKeyData}
        onClose={() => setRevealKeyData(null)}
        serviceName={revealKeyData?.serviceName}
        apiKey={revealKeyData?.apiKey}
      />
    </div>
  );
}

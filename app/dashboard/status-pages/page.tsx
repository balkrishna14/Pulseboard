"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Header } from "@/navigation/Header";
import { Card } from "@/ui/Card";
import { Button } from "@/ui/Button";
import { Input } from "@/ui/Input";
import { Modal } from "@/ui/Modal";
import { Globe, Plus, ExternalLink, Check } from "lucide-react";

export default function StatusPagesPage() {
  const [statusPages, setStatusPages] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchData = async () => {
    try {
      const [spRes, sRes] = await Promise.all([
        fetch("/api/status"),
        fetch("/api/services"),
      ]);

      if (spRes.ok) {
        const spJson = await spRes.json();
        setStatusPages(spJson.statusPages || []);
      }
      if (sRes.ok) {
        const sJson = await sRes.json();
        setServices(sJson.services || []);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !slug) return;

    setIsLoading(true);
    try {
      const res = await fetch("/api/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          slug,
          description,
          serviceIds: selectedServices.length > 0 ? selectedServices : services.map((s) => s.id),
        }),
      });

      if (res.ok) {
        setIsCreateOpen(false);
        setTitle("");
        setSlug("");
        setDescription("");
        fetchData();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleService = (id: string) => {
    setSelectedServices((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-6">
      <Header
        title="Public Status Pages"
        subtitle="Create decoupled, branded status portals to communicate uptime, incidents, and SLA metrics with users."
      />

      <div className="px-6 space-y-6 max-w-7xl mx-auto">
        {/* Controls */}
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs text-slate-700">
            <Globe className="h-4 w-4 text-emerald-600" />
            <span className="font-bold">Public Uptime Portals</span>
          </div>

          <Button
            size="sm"
            onClick={() => setIsCreateOpen(true)}
            className="text-xs font-semibold"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Create Status Page</span>
          </Button>
        </div>

        {/* Status Pages Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {statusPages.map((page) => (
            <Card key={page.id} className="p-5 space-y-4">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900">{page.title}</h3>
                    <span className="text-[10px] font-mono uppercase bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold px-2 py-0.5 rounded-full">
                      ● Live
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 line-clamp-2">
                    {page.description || "Public system status and incident timeline page."}
                  </p>
                </div>
              </div>

              <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs font-mono text-slate-700 flex items-center justify-between">
                <span className="font-bold">/status/{page.slug}</span>
                <Link
                  href={`/status/${page.slug}`}
                  target="_blank"
                  className="flex items-center gap-1 text-sky-600 hover:text-sky-800 text-[11px] font-bold"
                >
                  <span>Open Page</span>
                  <ExternalLink className="h-3 w-3" />
                </Link>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-mono">
                <span>{page.services?.length || 0} Monitored Services</span>
                <span className="text-emerald-700 font-bold">99.98% 90-day SLA</span>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Create Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Create Public Status Page"
        description="Publish a dedicated, real-time uptime dashboard for your customers."
        maxWidth="lg"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Portal Title *"
            placeholder="e.g. Acme Cloud System Status"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (!slug) {
                setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, "-"));
              }
            }}
            required
          />

          <Input
            label="URL Slug *"
            placeholder="e.g. acme-status"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            required
          />

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Description
            </label>
            <textarea
              rows={2}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20 shadow-sm"
              placeholder="Real-time performance and incident notices"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Select Services to Display
            </label>
            <div className="space-y-1.5 max-h-36 overflow-y-auto border border-slate-200 rounded-lg p-2 bg-slate-50">
              {services.map((s) => (
                <div
                  key={s.id}
                  onClick={() => toggleService(s.id)}
                  className={`flex items-center justify-between p-2 rounded text-xs cursor-pointer ${
                    selectedServices.includes(s.id)
                      ? "bg-sky-100 text-sky-900 font-bold border border-sky-200"
                      : "text-slate-700 hover:bg-slate-100 bg-white border border-slate-100"
                  }`}
                >
                  <span>{s.name}</span>
                  {selectedServices.includes(s.id) && <Check className="h-3.5 w-3.5 text-sky-700" />}
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <Button type="button" variant="ghost" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isLoading} className="font-semibold">
              Create Status Page
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

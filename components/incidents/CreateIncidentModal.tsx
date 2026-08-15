"use client";

import React, { useState } from "react";
import { Modal } from "@/ui/Modal";
import { Input } from "@/ui/Input";
import { Button } from "@/ui/Button";

interface CreateIncidentModalProps {
  isOpen: boolean;
  onClose: () => void;
  services: { id: string; name: string }[];
  onSuccess: (incident: any) => void;
}

export function CreateIncidentModal({
  isOpen,
  onClose,
  services,
  onSuccess,
}: CreateIncidentModalProps) {
  const [serviceId, setServiceId] = useState(services[0]?.id || "");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState("high");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !serviceId) {
      setError("Title and Service are required");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/incidents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId,
          title,
          description,
          severity,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create incident");

      onSuccess(data.incident);
      onClose();
      setTitle("");
      setDescription("");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Declare New Incident"
      description="Manually create an incident ticket, alert subscribers, and mark service as degraded."
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-lg bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700 font-medium">
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Affected Service *
          </label>
          <select
            value={serviceId}
            onChange={(e) => setServiceId(e.target.value)}
            className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500/30 shadow-sm"
            required
          >
            {services.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <Input
          label="Incident Title *"
          placeholder="e.g. Ingress Gateway high error rate"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Description & Impact
          </label>
          <textarea
            rows={3}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:border-sky-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/20 shadow-sm"
            placeholder="Details on symptoms, affected customers, or initial diagnosis"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Severity Level
          </label>
          <div className="grid grid-cols-4 gap-2">
            {(["low", "medium", "high", "critical"] as const).map((sev) => (
              <button
                type="button"
                key={sev}
                onClick={() => setSeverity(sev)}
                className={`py-1.5 rounded-lg border text-xs font-semibold capitalize transition-all ${
                  severity === sev
                    ? "bg-slate-900 border-slate-900 text-white font-bold shadow-xs"
                    : "border-slate-200 text-slate-700 hover:bg-slate-50 bg-white"
                }`}
              >
                {sev}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
          <Button type="button" variant="ghost" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isLoading} className="font-semibold">
            Declare Incident
          </Button>
        </div>
      </form>
    </Modal>
  );
}

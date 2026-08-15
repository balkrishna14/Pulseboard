"use client";

import React, { useState, useEffect } from "react";
import { Header } from "@/navigation/Header";
import { Card, CardHeader, CardTitle, CardContent } from "@/ui/Card";
import { Button } from "@/ui/Button";
import { Input } from "@/ui/Input";
import { Modal } from "@/ui/Modal";
import { ApiKeyRevealModal } from "@/services/ApiKeyRevealModal";
import { Key, User, Bell, Plus, RefreshCw, Trash2, CheckCircle2 } from "lucide-react";

export default function SettingsPage() {
  const [apiKeys, setApiKeys] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [name, setName] = useState("BalKrishna Pandey");
  const [email, setEmail] = useState("alex@pulseboard.dev");
  const [isSaved, setIsSaved] = useState(false);
  const [isCreateKeyOpen, setIsCreateKeyOpen] = useState(false);
  const [newKeyName, setNewKeyName] = useState("");
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const [revealedKey, setRevealedKey] = useState<any | null>(null);

  const fetchData = async () => {
    try {
      const [keysRes, servRes] = await Promise.all([
        fetch("/api/api-keys"),
        fetch("/api/services"),
      ]);

      if (keysRes.ok) {
        const kJson = await keysRes.json();
        setApiKeys(kJson.apiKeys || []);
      }
      if (servRes.ok) {
        const sJson = await servRes.json();
        setServices(sJson.services || []);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSaveAccount = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const handleCreateKey = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/api-keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newKeyName || "Global API Key",
          serviceId: selectedServiceId || null,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setIsCreateKeyOpen(false);
        setNewKeyName("");
        setRevealedKey(data.apiKey);
        fetchData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleRevokeKey = async (keyId: string) => {
    if (!confirm("Are you sure you want to revoke this API key?")) return;
    try {
      await fetch(`/api/api-keys/${keyId}`, { method: "DELETE" });
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleRotateKey = async (keyId: string) => {
    if (!confirm("Rotate this key? The old key will immediately stop working.")) return;
    try {
      const res = await fetch(`/api/api-keys/${keyId}`, { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setRevealedKey(data.apiKey);
        fetchData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6">
      <Header
        title="Settings & Access Control"
        subtitle="Manage account preferences, default telemetry thresholds, and API authentication keys."
      />

      <div className="px-6 space-y-6 max-w-4xl mx-auto">
        {/* Account Profile Card */}
        <Card className="p-0 overflow-hidden">
          <CardHeader className="p-4 border-b border-slate-100 flex items-center gap-2">
            <User className="h-4 w-4 text-sky-600" />
            <CardTitle className="text-sm font-semibold">Account Profile</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={handleSaveAccount} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <Input
                  label="Email Address"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                {isSaved ? (
                  <span className="flex items-center gap-1 text-xs text-emerald-700 font-bold animate-in fade-in">
                    <CheckCircle2 className="h-4 w-4" /> Preferences saved!
                  </span>
                ) : (
                  <span />
                )}
                <Button type="submit" size="sm" className="font-semibold">
                  Save Changes
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* API Key Management Card */}
        <Card className="p-0 overflow-hidden">
          <CardHeader className="p-4 border-b border-slate-100 flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <Key className="h-4 w-4 text-emerald-600" />
              <CardTitle className="text-sm font-semibold">API Ingestion Keys</CardTitle>
            </div>
            <Button
              size="sm"
              onClick={() => setIsCreateKeyOpen(true)}
              className="text-xs font-semibold h-8"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Generate Key</span>
            </Button>
          </CardHeader>

          <CardContent className="p-0 divide-y divide-slate-100 text-xs">
            {apiKeys.map((key) => (
              <div
                key={key.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{key.name}</span>
                    {key.isRevoked ? (
                      <span className="text-[10px] uppercase font-mono font-bold bg-rose-50 text-rose-700 border border-rose-200 px-1.5 py-0.5 rounded">
                        Revoked
                      </span>
                    ) : (
                      <span className="text-[10px] uppercase font-mono font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.5 rounded">
                        Active
                      </span>
                    )}
                  </div>
                  <p className="font-mono text-slate-600 text-[11px] font-semibold">{key.masked}</p>
                  {key.serviceName && (
                    <p className="text-[11px] text-slate-500">Bound to: {key.serviceName}</p>
                  )}
                </div>

                {!key.isRevoked && (
                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleRotateKey(key.id)}
                      className="h-7 text-xs px-2.5 text-slate-700 hover:text-amber-700"
                    >
                      <RefreshCw className="h-3 w-3 mr-1" />
                      Rotate
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleRevokeKey(key.id)}
                      className="h-7 text-xs px-2.5"
                    >
                      <Trash2 className="h-3 w-3 mr-1" />
                      Revoke
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Global Monitoring Defaults */}
        <Card className="p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-sky-600" />
            <CardTitle className="text-sm font-semibold">Monitoring & Alert Rules</CardTitle>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">
                Default Health Check Interval
              </label>
              <select className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-slate-800 shadow-sm">
                <option>60 seconds</option>
                <option>30 seconds</option>
                <option>15 seconds</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">
                Default Latency Anomaly Threshold
              </label>
              <input
                type="number"
                defaultValue={250}
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-slate-800 shadow-sm"
              />
            </div>
          </div>
        </Card>
      </div>

      {/* Generate API Key Modal */}
      <Modal
        isOpen={isCreateKeyOpen}
        onClose={() => setIsCreateKeyOpen(false)}
        title="Generate New API Ingestion Key"
        description="Create an authentication token for CI/CD or backend monitoring reporters."
        maxWidth="md"
      >
        <form onSubmit={handleCreateKey} className="space-y-4">
          <Input
            label="Key Name *"
            placeholder="e.g. Production Cluster Key"
            value={newKeyName}
            onChange={(e) => setNewKeyName(e.target.value)}
            required
          />

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Bind to Specific Service (Optional)
            </label>
            <select
              value={selectedServiceId}
              onChange={(e) => setSelectedServiceId(e.target.value)}
              className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-800 shadow-sm"
            >
              <option value="">All Services (Global Master Key)</option>
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <Button type="button" variant="ghost" onClick={() => setIsCreateKeyOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" className="font-semibold">
              Generate Key
            </Button>
          </div>
        </form>
      </Modal>

      {/* Reveal API Key Modal */}
      <ApiKeyRevealModal
        isOpen={!!revealedKey}
        onClose={() => setRevealedKey(null)}
        apiKey={revealedKey}
      />
    </div>
  );
}

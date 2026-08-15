"use client";

import React, { useState, useEffect } from "react";
import { Header } from "@/navigation/Header";
import { Card, CardHeader, CardTitle, CardContent } from "@/ui/Card";
import { Button } from "@/ui/Button";
import { GitCommit, CheckCircle2, XCircle, GitBranch, Plus, Terminal } from "lucide-react";

export default function DeploymentsPage() {
  const [deployments, setDeployments] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [isDeploying, setIsDeploying] = useState(false);

  const fetchData = async () => {
    try {
      const [depRes, servRes] = await Promise.all([
        fetch("/api/deployments"),
        fetch("/api/services"),
      ]);

      if (depRes.ok) {
        const dJson = await depRes.json();
        setDeployments(dJson.deployments || []);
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

  const handleSimulateDeploy = async () => {
    if (services.length === 0) return;
    setIsDeploying(true);
    const targetService = services[0];
    const randomHash = Math.random().toString(16).slice(2, 10);

    try {
      await fetch("/api/deployments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: targetService.id,
          commitHash: randomHash,
          commitMessage: "perf(telemetry): optimize worker connection pool timeout and buffer flush",
          branch: "main",
          author: "BalKrishna Pandey",
          environment: "production",
          status: "success",
          durationSeconds: Math.round(90 + Math.random() * 60),
        }),
      });
      await fetchData();
    } catch (e) {
      console.error(e);
    } finally {
      setIsDeploying(false);
    }
  };

  return (
    <div className="space-y-6">
      <Header
        title="Deployments Log"
        subtitle="Track CI/CD releases, correlate deployment timestamps with latency fluctuations, and rollback safely."
      />

      <div className="px-6 space-y-6 max-w-7xl mx-auto">
        {/* Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs text-slate-700">
            <GitBranch className="h-4 w-4 text-sky-600" />
            <span className="font-bold">Automated CI/CD Webhooks:</span>
            <span className="text-slate-500">GitHub Actions & GitLab CI Compatible</span>
          </div>

          <Button
            size="sm"
            onClick={handleSimulateDeploy}
            isLoading={isDeploying}
            className="text-xs font-semibold"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Simulate Release Deployment</span>
          </Button>
        </div>

        {/* Deployments Stream List */}
        <Card className="p-0 overflow-hidden">
          <CardHeader className="p-4 border-b border-slate-100">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <GitCommit className="h-4 w-4 text-sky-600" />
              <span>Production Releases History</span>
            </CardTitle>
          </CardHeader>

          <CardContent className="p-0 divide-y divide-slate-100">
            {deployments.map((d) => {
              const isSuccess = d.status === "success";
              return (
                <div
                  key={d.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg border ${
                        isSuccess
                          ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                          : "bg-rose-50 border-rose-200 text-rose-700"
                      }`}
                    >
                      {isSuccess ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2 font-mono text-xs">
                        <span className="font-bold text-slate-900">{d.service?.name}</span>
                        <span className="text-sky-700 font-bold">#{d.commitHash}</span>
                        <span className="text-[10px] text-slate-700 font-semibold uppercase bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                          {d.environment}
                        </span>
                        <span className="text-slate-500 text-[11px]">branch: {d.branch}</span>
                      </div>
                      <p className="text-xs text-slate-700">{d.commitMessage}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-right font-mono text-xs self-end sm:self-center">
                    <div>
                      <span className="text-slate-500 block text-[10px] font-bold">DURATION</span>
                      <span className="text-slate-800 font-semibold">{d.durationSeconds}s</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px] font-bold">DEPLOYED</span>
                      <span className="text-slate-800 font-semibold">
                        {new Date(d.deployedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Webhook integration instructions */}
        <Card className="p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-sky-600" />
            <h4 className="text-xs font-bold text-slate-900">GitHub Actions CI/CD Integration</h4>
          </div>
          <p className="text-xs text-slate-600">
            Automatically log deployments by adding this step to your GitHub Actions workflow:
          </p>
          <pre className="p-3 bg-slate-900 rounded-lg border border-slate-800 text-xs font-mono text-sky-300 overflow-x-auto">
{`- name: Notify PulseBoard of Deployment
  run: |
    curl -X POST https://pulseboard.dev/api/deployments \\
      -H "Authorization: Bearer \${{ secrets.PULSEBOARD_API_KEY }}" \\
      -H "Content-Type: application/json" \\
      -d '{
        "serviceId": "docrev-api",
        "commitHash": "\${{ github.sha }}",
        "commitMessage": "\${{ github.event.head_commit.message }}",
        "status": "success",
        "environment": "production"
      }'`}
          </pre>
        </Card>
      </div>
    </div>
  );
}

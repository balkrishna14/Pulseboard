"use client";

import React, { useState } from "react";
import { Modal } from "@/ui/Modal";
import { Button } from "@/ui/Button";
import { Sparkles, GitCommit, Loader2 } from "lucide-react";
import { IncidentAnalysisResult } from "@/lib/ai-assistant";

interface AiAnalysisModalProps {
  isOpen: boolean;
  onClose: () => void;
  incidentId: string;
  existingAnalysis?: string | null;
}

export function AiAnalysisModal({
  isOpen,
  onClose,
  incidentId,
  existingAnalysis,
}: AiAnalysisModalProps) {
  const [analysis, setAnalysis] = useState<IncidentAnalysisResult | null>(() => {
    if (existingAnalysis) {
      try {
        return JSON.parse(existingAnalysis);
      } catch {
        return null;
      }
    }
    return null;
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalysis = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/ai/analyze-incident", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ incidentId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed");
      setAnalysis(data.analysis);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="AI Incident Root-Cause Analysis"
      description="Automated telemetry correlation, deployment diff matching, and heuristic diagnosis."
      maxWidth="2xl"
    >
      <div className="space-y-4">
        {!analysis && !isLoading && !error && (
          <div className="text-center py-8 space-y-3">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-sky-50 border border-sky-200 text-sky-600">
              <Sparkles className="h-6 w-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-800">
              Run AI Diagnostic on Telemetry
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              PulseBoard will analyze latency percentiles, error rate shifts, and recent deployment commits around this incident.
            </p>
            <Button onClick={fetchAnalysis} className="mt-2 font-semibold">
              <Sparkles className="h-4 w-4 text-sky-400 mr-1.5" />
              Generate Incident Analysis
            </Button>
          </div>
        )}

        {isLoading && (
          <div className="text-center py-12 space-y-3">
            <Loader2 className="h-8 w-8 animate-spin mx-auto text-sky-600" />
            <p className="text-xs font-semibold text-slate-700">
              Correlating telemetry anomalies and deployments...
            </p>
          </div>
        )}

        {error && (
          <div className="p-4 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
            {error}
            <div className="mt-2">
              <Button size="sm" variant="secondary" onClick={fetchAnalysis}>
                Retry Analysis
              </Button>
            </div>
          </div>
        )}

        {analysis && (
          <div className="space-y-4 text-xs">
            {/* AI Banner Disclaimer */}
            <div className="flex items-center justify-between rounded-lg bg-sky-50 border border-sky-200 px-3.5 py-2">
              <div className="flex items-center gap-2 text-sky-900 font-semibold">
                <Sparkles className="h-3.5 w-3.5 text-sky-600" />
                <span>AI-generated analysis • Heuristic correlation</span>
              </div>
              <span className="font-mono text-[11px] text-sky-700 font-bold">
                Confidence: {analysis.confidenceScore}%
              </span>
            </div>

            {/* Likely Cause */}
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-1.5">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Likely Root Cause
              </h4>
              <p className="text-sm font-semibold text-slate-900 leading-relaxed">
                {analysis.likelyCause}
              </p>
            </div>

            {/* Correlated Deployment */}
            {analysis.correlatedDeployment && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3.5 space-y-1.5">
                <div className="flex items-center gap-1.5 text-amber-900 font-bold">
                  <GitCommit className="h-4 w-4 text-amber-700" />
                  <span>Correlated Deployment Detected</span>
                </div>
                <div className="font-mono text-[11px] text-slate-700 space-y-0.5">
                  <p>
                    <span className="text-slate-500">Commit:</span> #{analysis.correlatedDeployment.commitHash} (
                    {analysis.correlatedDeployment.commitMessage})
                  </p>
                  <p>
                    <span className="text-slate-500">Author:</span> {analysis.correlatedDeployment.author}
                  </p>
                </div>
              </div>
            )}

            {/* Evidence */}
            <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-2">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Diagnostic Evidence
              </h4>
              <ul className="space-y-1.5">
                {analysis.evidence.map((item, index) => (
                  <li key={index} className="flex items-start gap-2 text-slate-700 font-medium">
                    <span className="text-sky-600 font-bold">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Recommended Actions */}
            <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-4 space-y-2">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                Recommended Actions
              </h4>
              <ol className="space-y-1.5">
                {analysis.recommendedActions.map((action, index) => (
                  <li key={index} className="flex items-start gap-2 text-slate-800 font-medium">
                    <span className="flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full bg-emerald-200 text-emerald-800 font-mono text-[10px] font-bold">
                      {index + 1}
                    </span>
                    <span>{action}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <Button variant="ghost" size="sm" onClick={fetchAnalysis} isLoading={isLoading}>
                Re-analyze
              </Button>
              <Button onClick={onClose} size="sm" className="font-semibold">
                Close
              </Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

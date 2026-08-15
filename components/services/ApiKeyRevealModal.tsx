"use client";

import React, { useState } from "react";
import { Modal } from "@/ui/Modal";
import { Button } from "@/ui/Button";
import { Copy, Check, AlertTriangle } from "lucide-react";

interface ApiKeyRevealModalProps {
  isOpen: boolean;
  onClose: () => void;
  serviceName?: string;
  apiKey: {
    rawKey: string;
    prefix: string;
    masked: string;
  } | null;
}

export function ApiKeyRevealModal({
  isOpen,
  onClose,
  serviceName,
  apiKey,
}: ApiKeyRevealModalProps) {
  const [copied, setCopied] = useState(false);

  if (!apiKey) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(apiKey.rawKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Save Your Service API Key"
      description={`Generated authentication key for ${serviceName || "your service"}.`}
      maxWidth="lg"
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
          <AlertTriangle className="h-4 w-4 flex-shrink-0 mt-0.5 text-amber-600" />
          <div>
            <p className="font-bold">Copy this API key now</p>
            <p className="mt-0.5 text-amber-800">
              For security reasons, this raw key will <strong>never be shown again</strong>. Store it securely in your environment variables.
            </p>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-slate-700 mb-1.5">
            API Key
          </label>
          <div className="flex items-center gap-2">
            <div className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-sky-800 font-semibold break-all select-all">
              {apiKey.rawKey}
            </div>
            <Button
              variant="secondary"
              size="md"
              onClick={handleCopy}
              className="flex-shrink-0"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
              <span>{copied ? "Copied" : "Copy"}</span>
            </Button>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600 space-y-1.5">
          <p className="font-semibold text-slate-900">How to authenticate:</p>
          <p className="font-mono text-[11px] text-slate-800">
            Authorization: Bearer {apiKey.prefix}••••••••••••
          </p>
          <p className="text-[11px] text-slate-500">
            Send this header with every POST request to <code className="text-slate-800 font-semibold">/api/heartbeat</code>
          </p>
        </div>

        <div className="flex justify-end pt-2">
          <Button onClick={onClose} className="font-semibold">
            I Have Saved My Key
          </Button>
        </div>
      </div>
    </Modal>
  );
}

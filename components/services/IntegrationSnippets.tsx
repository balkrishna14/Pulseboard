"use client";

import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/ui/Card";
import { Button } from "@/ui/Button";
import { Copy, Check, Code2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface IntegrationSnippetsProps {
  serviceId: string;
  serviceSlug: string;
  apiKeyPrefix?: string;
}

export function IntegrationSnippets({
  serviceId,
  serviceSlug,
  apiKeyPrefix = "pb_live_...",
}: IntegrationSnippetsProps) {
  const [activeTab, setActiveTab] = useState<"curl" | "node" | "python" | "go">("curl");
  const [copied, setCopied] = useState(false);

  const snippets = {
    curl: `# Send a heartbeat via cURL
curl -X POST "http://localhost:3000/api/heartbeat" \\
  -H "Authorization: Bearer ${apiKeyPrefix}" \\
  -H "Content-Type: application/json" \\
  -d '{
    "serviceId": "${serviceSlug}",
    "responseTime": 64,
    "statusCode": 200,
    "region": "us-east-1"
  }'`,

    node: `// Node.js / Express Middleware
import axios from 'axios';

async function sendHeartbeat(durationMs, statusCode = 200) {
  try {
    await axios.post('http://localhost:3000/api/heartbeat', {
      serviceId: '${serviceSlug}',
      responseTime: durationMs,
      statusCode: statusCode,
      region: process.env.AWS_REGION || 'us-east-1'
    }, {
      headers: {
        'Authorization': 'Bearer ' + process.env.PULSEBOARD_API_KEY
      },
      timeout: 3000
    });
  } catch (err) {
    console.error('PulseBoard telemetry ping failed:', err.message);
  }
}`,

    python: `# Python / FastAPI Middleware or Background Task
import time
import requests
import os

PULSE_URL = "http://localhost:3000/api/heartbeat"
API_KEY = os.getenv("PULSEBOARD_API_KEY", "${apiKeyPrefix}")

def send_heartbeat(response_time_ms: float, status_code: int = 200):
    payload = {
        "serviceId": "${serviceSlug}",
        "responseTime": response_time_ms,
        "statusCode": status_code,
        "region": os.getenv("AWS_DEFAULT_REGION", "us-east-1")
    }
    headers = {"Authorization": f"Bearer {API_KEY}"}
    try:
        requests.post(PULSE_URL, json=payload, headers=headers, timeout=2.0)
    except Exception as e:
        print(f"Telemetry reporting error: {e}")`,

    go: `// Go (Golang) Telemetry Reporter
package main

import (
	"bytes"
	"encoding/json"
	"net/http"
	"time"
)

type HeartbeatPayload struct {
	ServiceID    string  \`json:"serviceId"\`
	ResponseTime float64 \`json:"responseTime"\`
	StatusCode   int     \`json:"statusCode"\`
	Region       string  \`json:"region"\`
}

func ReportHeartbeat(latencyMs float64, statusCode int) {
	data, _ := json.Marshal(HeartbeatPayload{
		ServiceID:    "${serviceSlug}",
		ResponseTime: latencyMs,
		StatusCode:   statusCode,
		Region:       "us-east-1",
	})

	req, _ := http.NewRequest("POST", "http://localhost:3000/api/heartbeat", bytes.NewBuffer(data))
	req.Header.Set("Authorization", "Bearer ${apiKeyPrefix}")
	req.Header.Set("Content-Type", "application/json")

	client := &http.Client{Timeout: 2 * time.Second}
	client.Do(req)
}`,
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(snippets[activeTab]);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card className="p-0 overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 p-4">
        <div className="flex items-center gap-2">
          <Code2 className="h-4 w-4 text-sky-600" />
          <CardTitle className="text-sm font-semibold">Service Integration Guide</CardTitle>
        </div>

        <div className="flex items-center gap-2">
          {/* Language Tabs */}
          <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg border border-slate-200">
            {(["curl", "node", "python", "go"] as const).map((lang) => (
              <button
                key={lang}
                onClick={() => setActiveTab(lang)}
                className={cn(
                  "px-2.5 py-1 rounded text-xs font-mono font-medium transition-all uppercase",
                  activeTab === lang
                    ? "bg-white text-sky-800 font-bold shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                )}
              >
                {lang}
              </button>
            ))}
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={handleCopy}
            className="h-7 text-xs px-2.5"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? "Copied" : "Copy"}</span>
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <pre className="p-4 bg-slate-900 text-slate-100 overflow-x-auto text-xs font-mono leading-relaxed rounded-b-xl">
          <code>{snippets[activeTab]}</code>
        </pre>
      </CardContent>
    </Card>
  );
}

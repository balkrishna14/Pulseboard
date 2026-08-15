"use client";

import React from "react";
import Link from "next/link";
import { Button } from "@/ui/Button";
import {
  Radio,
  Zap,
  Globe,
  Sparkles,
  ArrowRight,
  Server,
  Layers,
  ChevronRight,
  Terminal,
  Activity,
  CheckCircle2,
} from "lucide-react";

export default function MarketingPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] selection:bg-sky-100 selection:text-sky-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-600">
              <Radio className="h-4 w-4 animate-pulse" />
            </div>
            <span className="text-sm font-bold tracking-wider text-slate-900">PULSEBOARD</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-600">
            <a href="#features" className="hover:text-slate-900 transition-colors">
              Features
            </a>
            <a href="#architecture" className="hover:text-slate-900 transition-colors">
              Architecture
            </a>
            <Link href="/status/pulse-cloud" className="hover:text-slate-900 transition-colors flex items-center gap-1">
              <span>Status Page</span>
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
            </Link>
            <Link href="/dashboard/docs" className="hover:text-slate-900 transition-colors">
              API Docs
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm" className="text-xs">
                Log In
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button size="sm" className="text-xs font-semibold">
                <span>Open Console</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-16 md:pt-24 md:pb-20 bg-grid-pattern">
        <div className="mx-auto max-w-5xl px-6 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-800 mb-8 shadow-xs">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
            <span>Real-time observability for modern microservices</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl md:text-7xl">
            Monitor everything.
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-600 to-emerald-600">
              Understand anything.
            </span>
          </h1>

          {/* Subtitle */}
          <p className="mx-auto mt-6 max-w-2xl text-base sm:text-lg text-slate-600 leading-relaxed font-normal">
            PulseBoard gives developers real-time visibility into application health, performance, latency percentiles, and reliability without bloated complexity.
          </p>

          {/* CTAs */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <Link href="/dashboard">
              <Button size="lg" className="font-semibold text-sm px-6 gap-2 bg-slate-900 text-white hover:bg-slate-800">
                <span>Start Monitoring</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="secondary" size="lg" className="font-semibold text-sm px-6 gap-2 border-slate-300">
                <span>View Live Demo</span>
              </Button>
            </Link>
          </div>

          {/* Monospace Quick Start Command */}
          <div className="mt-8 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-mono text-slate-700 shadow-sm">
            <Terminal className="h-3.5 w-3.5 text-sky-600" />
            <span>curl -X POST https://pulseboard.dev/api/heartbeat</span>
          </div>
        </div>

        {/* HERO VISUAL: Live Interactive Preview Component */}
        <div className="mx-auto mt-14 max-w-5xl px-4 sm:px-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-5 shadow-xl">
            {/* Window Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 text-xs">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-rose-400 inline-block" />
                <span className="h-3 w-3 rounded-full bg-amber-400 inline-block" />
                <span className="h-3 w-3 rounded-full bg-emerald-400 inline-block" />
                <span className="ml-2 font-mono font-bold text-slate-600 text-[11px]">
                  pulseboard-console / production
                </span>
              </div>

              <div className="flex items-center gap-2 font-mono text-[11px] text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full font-bold">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
                <span>ALL SYSTEMS OPERATIONAL</span>
              </div>
            </div>

            {/* Preview Body */}
            <div className="mt-4 space-y-4">
              {/* 4 Telemetry Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
                <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5">
                  <span className="text-[10px] font-bold uppercase text-slate-500">Uptime</span>
                  <p className="text-xl font-bold font-mono text-slate-900 mt-1">99.98%</p>
                  <span className="text-[10px] text-emerald-700 font-semibold font-mono">Last 30 days</span>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5">
                  <span className="text-[10px] font-bold uppercase text-slate-500">Total Requests</span>
                  <p className="text-xl font-bold font-mono text-slate-900 mt-1">284,921</p>
                  <span className="text-[10px] text-sky-700 font-semibold font-mono">+12.4% vs lw</span>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5">
                  <span className="text-[10px] font-bold uppercase text-slate-500">Error Rate</span>
                  <p className="text-xl font-bold font-mono text-slate-900 mt-1">0.42%</p>
                  <span className="text-[10px] text-emerald-700 font-semibold font-mono">-0.08% healthy</span>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5">
                  <span className="text-[10px] font-bold uppercase text-slate-500">Avg Latency</span>
                  <p className="text-xl font-bold font-mono text-slate-900 mt-1">82ms</p>
                  <span className="text-[10px] text-slate-600 font-mono">P95: 114ms</span>
                </div>
              </div>

              {/* Simulated Wave Chart Area */}
              <div className="rounded-xl border border-slate-200 bg-white p-4 text-left">
                <div className="flex items-center justify-between pb-3 text-xs">
                  <span className="font-bold text-slate-800">Request Activity & Latency Pulse</span>
                  <div className="flex items-center gap-1 font-mono text-[10px] text-slate-600 font-semibold">
                    <span className="h-2 w-2 rounded-full bg-sky-500" />
                    <span>Inbound Volume</span>
                  </div>
                </div>
                {/* SVG Visual Graphic */}
                <div className="h-24 w-full relative flex items-end">
                  <svg className="w-full h-full" viewBox="0 0 500 100" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="heroLightGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0284C7" stopOpacity="0.2" />
                        <stop offset="100%" stopColor="#0284C7" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M0,70 Q50,40 100,60 T200,30 T300,50 T400,20 T500,45 L500,100 L0,100 Z"
                      fill="url(#heroLightGrad)"
                    />
                    <path
                      d="M0,70 Q50,40 100,60 T200,30 T300,50 T400,20 T500,45"
                      fill="none"
                      stroke="#0284C7"
                      strokeWidth="2.5"
                    />
                  </svg>
                </div>
              </div>

              {/* Monitored Microservices Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-left text-xs font-mono">
                <div className="flex items-center justify-between rounded-lg bg-slate-50 border border-slate-200 px-3 py-2.5">
                  <span className="text-slate-800 font-semibold flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    API Gateway
                  </span>
                  <span className="text-slate-600 font-bold">82ms</span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-slate-50 border border-slate-200 px-3 py-2.5">
                  <span className="text-slate-800 font-semibold flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    Authentication
                  </span>
                  <span className="text-slate-600 font-bold">64ms</span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-slate-50 border border-slate-200 px-3 py-2.5">
                  <span className="text-slate-800 font-semibold flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    Database
                  </span>
                  <span className="text-slate-600 font-bold">21ms</span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-slate-50 border border-slate-200 px-3 py-2.5">
                  <span className="text-slate-800 font-semibold flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    Worker Queue
                  </span>
                  <span className="text-slate-600 font-bold">114ms</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Showcase Grid */}
      <section id="features" className="py-20 border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-6">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              Engineered for developer velocity
            </h2>
            <p className="text-sm text-slate-600">
              Zero bloat. Instant setup. High-density metrics designed specifically for software engineers.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Feature 1 */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-6 space-y-3 shadow-xs">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-100 text-sky-700">
                <Zap className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Real-Time Event Stream</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Powered by Server-Sent Events (SSE) and Redis Pub/Sub. Receive live telemetry updates with zero browser polling overhead.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-6 space-y-3 shadow-xs">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                <Globe className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Public Status Pages</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Share clean, 90-day uptime history with custom domains and live incident communications. Fully decoupled and zero-auth accessible.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-6 space-y-3 shadow-xs">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-rose-100 text-rose-700">
                <Sparkles className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">AI Incident Assistant</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Automatically correlates metric anomalies with recent deployments and server errors to generate structured root cause diagnoses and remediation steps.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Architecture Visual Section */}
      <section id="architecture" className="py-20 border-t border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-5xl px-6">
          <div className="text-center max-w-xl mx-auto space-y-2 mb-12">
            <span className="text-xs font-mono font-bold uppercase text-sky-700 tracking-wider">
              Telemetry Flow
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              End-to-End Observability Pipeline
            </h2>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 text-center font-mono text-xs text-slate-700 overflow-x-auto shadow-sm">
            <div className="flex items-center justify-between gap-4 min-w-[600px]">
              <div className="flex-1 rounded-lg border border-sky-200 bg-sky-50 p-3 space-y-1">
                <Server className="h-5 w-5 mx-auto text-sky-700" />
                <p className="font-bold text-slate-900">Monitored Service</p>
                <p className="text-[10px] text-slate-600">cURL / Node / Python / Go</p>
              </div>

              <ChevronRight className="h-5 w-5 text-slate-400 flex-shrink-0" />

              <div className="flex-1 rounded-lg border border-emerald-200 bg-emerald-50 p-3 space-y-1">
                <Radio className="h-5 w-5 mx-auto text-emerald-700" />
                <p className="font-bold text-slate-900">Heartbeat API</p>
                <p className="text-[10px] text-slate-600">POST /api/heartbeat</p>
              </div>

              <ChevronRight className="h-5 w-5 text-slate-400 flex-shrink-0" />

              <div className="flex-1 rounded-lg border border-amber-200 bg-amber-50 p-3 space-y-1">
                <Layers className="h-5 w-5 mx-auto text-amber-700" />
                <p className="font-bold text-slate-900">Postgres + Redis</p>
                <p className="text-[10px] text-slate-600">Persistence & PubSub</p>
              </div>

              <ChevronRight className="h-5 w-5 text-slate-400 flex-shrink-0" />

              <div className="flex-1 rounded-lg border border-sky-200 bg-sky-50 p-3 space-y-1">
                <Activity className="h-5 w-5 mx-auto text-sky-700" />
                <p className="font-bold text-slate-900">SSE Dashboard</p>
                <p className="text-[10px] text-slate-600">Instant UI Refresh</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 py-8 bg-white text-xs text-slate-500">
        <div className="mx-auto max-w-7xl px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Radio className="h-3.5 w-3.5 text-emerald-600" />
            <span className="font-bold text-slate-800">PulseBoard</span>
            <span>— Real-time application monitoring platform.</span>
          </div>

          <div className="flex items-center gap-6 font-medium">
            <Link href="/login" className="hover:text-slate-900">
              Sign In
            </Link>
            <Link href="/status/pulse-cloud" className="hover:text-slate-900">
              System Status
            </Link>
            <Link href="/dashboard/docs" className="hover:text-slate-900">
              Developer Docs
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

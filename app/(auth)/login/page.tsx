"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Radio, Github, ArrowRight, Lock, Mail, Sparkles } from "lucide-react";
import { Input } from "@/ui/Input";
import { Button } from "@/ui/Button";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in both email and password.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Invalid login credentials");
      }

      router.push("/dashboard");
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFillDemo = () => {
    setEmail("alex@pulseboard.dev");
    setPassword("password123");
    setError(null);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] p-6 text-[#0F172A] selection:bg-sky-100 selection:text-sky-900">
      <div className="w-full max-w-md space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600">
              <Radio className="h-5 w-5 animate-pulse" />
            </div>
            <span className="text-base font-bold tracking-wider text-slate-900">PULSEBOARD</span>
          </Link>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Welcome back</h2>
          <p className="text-xs text-slate-500">Sign in to your observability dashboard</p>
        </div>

        {/* Demo Credentials Quick Fill Banner */}
        <div className="rounded-xl border border-sky-200 bg-sky-50 p-3.5 text-xs text-sky-900 flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-sky-600 flex-shrink-0" />
            <div>
              <p className="font-bold text-slate-900">Portfolio / Demo Mode</p>
              <p className="text-[11px] text-slate-600">alex@pulseboard.dev / password123</p>
            </div>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleFillDemo}
            className="h-7 text-xs bg-white text-sky-700 border-sky-200 hover:bg-sky-50 font-bold"
          >
            Autofill
          </Button>
        </div>

        {/* Login Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-md space-y-4">
          {error && (
            <div className="rounded-lg bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700 font-medium">
              {error}
            </div>
          )}

          {/* GitHub OAuth Button */}
          <Button
            type="button"
            variant="secondary"
            onClick={handleFillDemo}
            className="w-full justify-center gap-2 text-xs font-bold h-10 border-slate-200 bg-slate-50 text-slate-800"
          >
            <Github className="h-4 w-4" />
            <span>Continue with GitHub</span>
          </Button>

          <div className="flex items-center gap-3 text-xs text-slate-400">
            <span className="h-px flex-1 bg-slate-200" />
            <span>or email</span>
            <span className="h-px flex-1 bg-slate-200" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email Address"
              type="email"
              placeholder="alex@pulseboard.dev"
              icon={<Mail className="h-4 w-4" />}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <Input
              label="Password"
              type="password"
              placeholder="••••••••••••"
              icon={<Lock className="h-4 w-4" />}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <Button
              type="submit"
              isLoading={isLoading}
              className="w-full justify-center h-10 font-bold mt-2 bg-slate-900 text-white hover:bg-slate-800"
            >
              <span>Sign In to Console</span>
              <ArrowRight className="h-4 w-4 ml-1.5" />
            </Button>
          </form>
        </div>

        {/* Footer link */}
        <p className="text-center text-xs text-slate-500">
          Don't have an account?{" "}
          <Link href="/register" className="text-sky-600 hover:underline font-bold">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

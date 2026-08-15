"use client";

import React, { useEffect } from "react";
import { Button } from "@/ui/Button";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("PulseBoard runtime error:", error);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center p-6 text-center bg-[#F8FAFC]">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 border border-rose-200 text-rose-600 mb-4">
        <AlertTriangle className="h-7 w-7" />
      </div>

      <h2 className="text-xl font-bold text-slate-900 tracking-tight">
        Unable to load service metrics
      </h2>
      <p className="mt-2 text-xs text-slate-600 max-w-md leading-relaxed">
        Something went wrong while retrieving your monitoring data. Please verify database connectivity or try again.
      </p>

      <div className="mt-6 flex items-center gap-3">
        <Button onClick={() => reset()} className="font-semibold gap-2 bg-slate-900 text-white hover:bg-slate-800">
          <RefreshCw className="h-4 w-4" />
          <span>Try Again</span>
        </Button>
        <Button variant="outline" onClick={() => (window.location.href = "/dashboard")}>
          Return to Dashboard
        </Button>
      </div>
    </div>
  );
}

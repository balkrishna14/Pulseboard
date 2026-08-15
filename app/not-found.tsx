import Link from "next/link";
import { Button } from "@/ui/Button";
import { Radio, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-6 text-center bg-[#F8FAFC]">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-50 border border-sky-200 text-sky-600 mb-6">
        <Radio className="h-6 w-6" />
      </div>

      <span className="font-mono text-xs font-bold text-sky-700 tracking-widest uppercase">
        404 — Not Found
      </span>
      <h1 className="mt-2 text-2xl font-bold text-slate-900 tracking-tight">
        Target Resource Unavailable
      </h1>
      <p className="mt-2 text-xs text-slate-600 max-w-sm">
        The service, metric series, or status page you requested could not be located in the monitoring index.
      </p>

      <div className="mt-6">
        <Link href="/dashboard">
          <Button className="font-semibold gap-2 bg-slate-900 text-white hover:bg-slate-800">
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Dashboard</span>
          </Button>
        </Link>
      </div>
    </div>
  );
}

"use client";

import React from "react";
import Link from "next/link";
import { Badge } from "@/ui/Badge";
import { Button } from "@/ui/Button";
import { formatLatency, formatUptime, formatNumber } from "@/lib/utils";
import { ChevronRight, Zap } from "lucide-react";

export interface ServiceItem {
  id: string;
  name: string;
  slug: string;
  url?: string | null;
  environment: string;
  status: string;
  currentLatency: number;
  uptimePercentage: number;
  totalRequests: number;
  totalErrors: number;
  lastHeartbeatAt?: string | Date | null;
}

export interface ServiceTableProps {
  services: ServiceItem[];
  onPing?: (serviceId: string) => void;
}

export function ServiceTable({ services, onPing }: ServiceTableProps) {
  if (services.length === 0) {
    return (
      <div className="p-8 text-center border border-slate-200 rounded-xl bg-white shadow-sm">
        <p className="text-sm font-semibold text-slate-700">No services monitored yet.</p>
        <p className="text-xs text-slate-500 mt-1">
          Click "Add Service" in the top bar to register your first endpoint.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full text-left text-xs">
        <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-600">
          <tr>
            <th className="px-5 py-3.5">Service</th>
            <th className="px-4 py-3.5">Status</th>
            <th className="px-4 py-3.5">Latency</th>
            <th className="px-4 py-3.5">Uptime</th>
            <th className="px-4 py-3.5 hidden sm:table-cell">Requests</th>
            <th className="px-4 py-3.5 hidden md:table-cell">Environment</th>
            <th className="px-5 py-3.5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-slate-700">
          {services.map((service) => (
            <tr
              key={service.id}
              className="hover:bg-slate-50/80 transition-colors group"
            >
              {/* Service Name & Link */}
              <td className="px-5 py-3.5">
                <Link
                  href={`/dashboard/services/${service.id}`}
                  className="flex flex-col group-hover:text-sky-700 transition-colors"
                >
                  <span className="font-bold text-slate-900 group-hover:text-sky-600 flex items-center gap-1.5">
                    {service.name}
                    <ChevronRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </span>
                  {service.url && (
                    <span className="text-[11px] text-slate-500 font-mono truncate max-w-[200px]">
                      {service.url}
                    </span>
                  )}
                </Link>
              </td>

              {/* Status Badge */}
              <td className="px-4 py-3.5">
                <Badge variant="status" status={service.status} />
              </td>

              {/* Latency */}
              <td className="px-4 py-3.5 font-mono font-medium">
                <span
                  className={
                    service.currentLatency > 250
                      ? "text-amber-700 font-bold"
                      : service.currentLatency > 500
                      ? "text-rose-700 font-bold"
                      : "text-slate-800"
                  }
                >
                  {formatLatency(service.currentLatency)}
                </span>
              </td>

              {/* Uptime */}
              <td className="px-4 py-3.5 font-mono text-slate-800 font-semibold">
                {formatUptime(service.uptimePercentage)}
              </td>

              {/* Total Requests */}
              <td className="px-4 py-3.5 font-mono text-slate-600 hidden sm:table-cell">
                {formatNumber(service.totalRequests)}
              </td>

              {/* Environment */}
              <td className="px-4 py-3.5 hidden md:table-cell">
                <span className="inline-block px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-slate-100 border border-slate-200 text-slate-700 font-semibold">
                  {service.environment}
                </span>
              </td>

              {/* Actions */}
              <td className="px-5 py-3.5 text-right">
                <div className="flex items-center justify-end gap-1.5">
                  {onPing && (
                    <Button
                      variant="ghost"
                      size="icon"
                      title="Send test heartbeat"
                      onClick={() => onPing(service.id)}
                      className="h-7 w-7 text-slate-500 hover:text-amber-600"
                    >
                      <Zap className="h-3.5 w-3.5" />
                    </Button>
                  )}
                  <Link href={`/dashboard/services/${service.id}`}>
                    <Button variant="secondary" size="sm" className="h-7 text-xs px-2.5">
                      Details
                    </Button>
                  </Link>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

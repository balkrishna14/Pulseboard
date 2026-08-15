import React from "react";
import { getCurrentUser } from "@/lib/auth";
import { Sidebar } from "@/navigation/Sidebar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] text-[#0F172A] antialiased selection:bg-sky-100 selection:text-sky-900">
      {/* Persistent Desktop Sidebar */}
      <Sidebar user={user} />

      {/* Main App Container */}
      <div className="flex flex-1 flex-col overflow-x-hidden min-w-0">
        <main className="flex-1 pb-12">{children}</main>
      </div>
    </div>
  );
}

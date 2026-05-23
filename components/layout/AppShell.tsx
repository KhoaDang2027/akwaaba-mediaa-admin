import React from "react";
import Sidebar from "./Sidebar";

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />
      <main className="flex-1 overflow-auto p-6 md:p-8">
        <div className="min-h-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          {children}
        </div>
      </main>
    </div>
  );
}

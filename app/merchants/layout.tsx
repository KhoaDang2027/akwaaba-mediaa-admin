import React from "react";
import AppShell from "@/components/layout/AppShell";

export default function MerchantsLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}

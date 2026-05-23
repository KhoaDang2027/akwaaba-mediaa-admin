import "./globals.css";
import type { Metadata } from "next";
import React from "react";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "Akwaaba Media Admin",
  description: "Back office for ads and monetization",
  icons: {
    icon: "/logo-rounded.png",
    apple: "/logo-rounded.png",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Toaster position="top-right" />
      </body>
    </html>
  );
}

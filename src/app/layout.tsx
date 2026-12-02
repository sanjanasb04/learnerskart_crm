import type { Metadata } from "next";
import "./globals.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "LearnersKart CRM | Enterprise Education CRM",
  description:
    "Next-generation enterprise CRM for LearnersKart: Lead to Certification journey, Sales Pipeline, Cohorts, and Revenue Management.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen bg-[#f8fafc] text-slate-900">
        {children}
      </body>
    </html>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";

export function CRMShell({
  children,
  user: initialUser,
}: {
  children: React.ReactNode;
  user?: any;
}) {
  const [user, setUser] = useState<any>(initialUser || null);
  const [authChecked, setAuthChecked] = useState<boolean>(Boolean(initialUser));

  useEffect(() => {
    if (!initialUser) {
      fetch("/api/auth/me", { cache: "no-store" })
        .then(async (res) => {
          if (!res.ok) return null;
          return res.json();
        })
        .then((data) => {
          if (data?.user) {
            setUser(data.user);
            setAuthChecked(true);
          } else {
            window.location.replace("/login");
          }
        })
        .catch(() => {
          window.location.replace("/login");
        });
    }
  }, [initialUser]);

  if (!authChecked || !user) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-blue-600/30 border-t-blue-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#f8fafc]">
      <Sidebar user={user} />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar user={user} />
        <main className="flex-1 p-6 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users2,
  Contact2,
  GitBranch,
  PhoneCall,
  CalendarClock,
  UserCheck,
  BookOpen,
  GraduationCap,
  ClipboardList,
  CreditCard,
  Award,
  Megaphone,
  BarChart3,
  Bell,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Sparkles,
  Layers,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface NavItem {
  title: string;
  href: string;
  icon: React.ElementType;
  badge?: string;
  allowedRoles?: string[];
}

const navItems: NavItem[] = [
  { title: "Dashboard", href: "/", icon: LayoutDashboard },
  { title: "Leads", href: "/leads", icon: Users2, badge: "Hot" },
  {
    title: "Contacts",
    href: "/contacts",
    icon: Contact2,
    allowedRoles: ["SUPER_ADMIN", "ADMIN", "SALES_MANAGER", "SALES_REPRESENTATIVE"],
  },
  {
    title: "Sales Pipeline",
    href: "/deals",
    icon: GitBranch,
    allowedRoles: ["SUPER_ADMIN", "ADMIN", "SALES_MANAGER", "SALES_REPRESENTATIVE"],
  },
  {
    title: "Calls",
    href: "/calls",
    icon: PhoneCall,
    allowedRoles: ["SUPER_ADMIN", "ADMIN", "SALES_MANAGER", "SALES_REPRESENTATIVE"],
  },
  {
    title: "Follow-ups",
    href: "/follow-ups",
    icon: CalendarClock,
    allowedRoles: ["SUPER_ADMIN", "ADMIN", "SALES_MANAGER", "SALES_REPRESENTATIVE"],
  },
  {
    title: "Employees",
    href: "/employees",
    icon: UserCheck,
    allowedRoles: ["SUPER_ADMIN", "ADMIN"],
  },
  { title: "Courses", href: "/courses", icon: BookOpen },
  {
    title: "Batches",
    href: "/batches",
    icon: Layers,
    allowedRoles: ["SUPER_ADMIN", "ADMIN", "SALES_MANAGER", "SALES_REPRESENTATIVE", "TRAINER"],
  },
  {
    title: "Learners",
    href: "/learners",
    icon: GraduationCap,
    allowedRoles: ["SUPER_ADMIN", "ADMIN", "SALES_MANAGER", "COUNSELLOR", "TRAINER"],
  },
  {
    title: "Enrolments",
    href: "/enrolments",
    icon: ClipboardList,
    allowedRoles: ["SUPER_ADMIN", "ADMIN", "SALES_MANAGER", "ACCOUNTS"],
  },
  {
    title: "Payments",
    href: "/payments",
    icon: CreditCard,
    allowedRoles: ["SUPER_ADMIN", "ADMIN", "ACCOUNTS"],
  },
  {
    title: "Certificates",
    href: "/certificates",
    icon: Award,
    allowedRoles: ["SUPER_ADMIN", "ADMIN", "TRAINER"],
  },
  {
    title: "Marketing",
    href: "/marketing",
    icon: Megaphone,
    allowedRoles: ["SUPER_ADMIN", "ADMIN", "MARKETING"],
  },
  {
    title: "Reports",
    href: "/reports",
    icon: BarChart3,
    allowedRoles: ["SUPER_ADMIN", "ADMIN", "SALES_MANAGER", "MARKETING"],
  },
  { title: "Notifications", href: "/notifications", icon: Bell },
  {
    title: "Settings",
    href: "/settings",
    icon: Settings,
    allowedRoles: ["SUPER_ADMIN", "ADMIN"],
  },
];

export function Sidebar({ user }: { user?: any }) {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      window.location.href = "/login";
    } catch {
      window.location.href = "/login";
    }
  };

  return (
    <aside
      className={cn(
        "bg-[#0f172a] text-slate-300 flex flex-col h-screen sticky top-0 transition-all duration-300 z-30 select-none border-r border-slate-800",
        collapsed ? "w-20" : "w-64"
      )}
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800/80 bg-[#0a0f1d]/50">
        <Link href="/" className="flex items-center gap-3 overflow-hidden">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-blue-500/20 shrink-0">
            <GraduationCap className="w-6 h-6" />
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="font-bold text-white text-base tracking-tight leading-none flex items-center gap-1.5">
                Learners<span className="text-blue-400">Kart</span>
              </span>
              <span className="text-[10px] text-slate-400 uppercase tracking-widest mt-1 font-semibold">
                Enterprise CRM
              </span>
            </div>
          )}
        </Link>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors"
          title={collapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Navigation List */}
      <div className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
        {!collapsed && (
          <div className="px-3 pb-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Main Navigation
          </div>
        )}
        {navItems
          .filter((item) => {
            if (!item.allowedRoles || !user?.role) return true;
            if (user.role === "SUPER_ADMIN" || user.role === "ADMIN") return true;
            return item.allowedRoles.includes(user.role);
          })
          .map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all group relative",
                isActive
                  ? "bg-blue-600 text-white shadow-sm shadow-blue-600/30"
                  : "text-slate-300 hover:text-white hover:bg-slate-800/70"
              )}
              title={collapsed ? item.title : undefined}
            >
              <Icon
                className={cn(
                  "w-4 h-4 shrink-0 transition-transform group-hover:scale-110",
                  isActive ? "text-white" : "text-slate-400 group-hover:text-slate-200"
                )}
              />
              {!collapsed && (
                <span className="flex-1 truncate">{item.title}</span>
              )}
              {!collapsed && item.badge && (
                <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </div>

      {/* User Footer Card */}
      <div className="p-3 border-t border-slate-800/80 bg-[#0a0f1d]/40">
        <div
          className={cn(
            "flex items-center gap-3 p-2 rounded-lg bg-slate-800/50 hover:bg-slate-800 transition-colors",
            collapsed && "justify-center"
          )}
        >
          <div className="w-8 h-8 rounded-full bg-blue-600/30 border border-blue-500/40 text-blue-300 flex items-center justify-center font-bold text-xs shrink-0">
            {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-white truncate">
                {user?.name || "Loading..."}
              </div>
              <div className="text-[10px] text-blue-400 truncate uppercase font-medium">
                {user?.role?.replace("_", " ") || "CRM USER"}
              </div>
            </div>
          )}
          {!collapsed && (
            <button
              onClick={handleLogout}
              className="text-slate-400 hover:text-rose-400 p-1 rounded transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}

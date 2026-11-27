"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  Bell,
  Clock,
  User as UserIcon,
  ChevronDown,
  PhoneCall,
  Calendar,
  CreditCard,
  UserPlus,
  Sparkles,
  ShieldCheck,
  LogOut,
} from "lucide-react";

export function Topbar({ user }: { user?: any }) {
  const [currentTime, setCurrentTime] = useState("");
  const [isQuickOpen, setIsQuickOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        new Intl.DateTimeFormat("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
          day: "2-digit",
          month: "short",
        }).format(now) + " IST"
      );
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      window.location.href = "/login";
    } catch {
      window.location.href = "/login";
    }
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-20 shadow-sm">
      {/* Global Search Bar */}
      <div className="flex items-center gap-4 flex-1 max-w-xl">
        <div className="relative w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search leads, learners, contacts, courses, invoices... (Ctrl + K)"
            className="w-full pl-10 pr-12 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all text-slate-800 placeholder:text-slate-400"
          />
          <kbd className="absolute right-3 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 bg-slate-200/60 rounded border border-slate-300">
            ⌘K
          </kbd>
        </div>
      </div>

      {/* Right Controls & Quick Actions */}
      <div className="flex items-center gap-3">
        {/* Official Contact Hotlines & Site Tracking */}
        <div className="hidden xl:flex items-center gap-2">
          <a
            href="https://wa.me/919844591589"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-full border border-emerald-200 transition"
            title="WhatsApp & India Contact: 98445 91589"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>WhatsApp / 🇮🇳 India: 98445 91589</span>
          </a>
          <a
            href="tel:+16172718477"
            className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-full border border-indigo-200 transition"
            title="USA Hotline: +1 (617) 271-8477"
          >
            <span>🇺🇸 USA: +1 (617) 271-8477</span>
          </a>
          <a
            href="https://www.learnerskart.com/"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-full border border-blue-200 transition"
            title="Live Site Tracking: www.learnerskart.com"
          >
            <span>🌐 learnerskart.com</span>
          </a>
        </div>

        {/* Live IST Clock */}
        <div className="hidden lg:flex items-center gap-1.5 text-xs font-medium text-slate-500 bg-slate-100 px-3 py-1.5 rounded-full border border-slate-200">
          <Clock className="w-3.5 h-3.5 text-blue-600" />
          <span>{currentTime || "IST Live"}</span>
        </div>

        {/* Quick Add Menu */}
        <div className="relative">
          <button
            onClick={() => setIsQuickOpen(!isQuickOpen)}
            className="flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm shadow-blue-500/20 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Create</span>
            <ChevronDown className="w-3.5 h-3.5 opacity-80" />
          </button>

          {isQuickOpen && (
            <div
              className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-xl border border-slate-100 py-1 z-50 animate-in fade-in slide-in-from-top-1"
              onMouseLeave={() => setIsQuickOpen(false)}
            >
              <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Quick Actions
              </div>
              <Link
                href="/leads?action=new"
                className="flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                onClick={() => setIsQuickOpen(false)}
              >
                <UserPlus className="w-4 h-4 text-blue-500" />
                <span>New Lead</span>
              </Link>
              <Link
                href="/calls?action=log"
                className="flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 hover:bg-emerald-50 hover:text-emerald-600 transition-colors"
                onClick={() => setIsQuickOpen(false)}
              >
                <PhoneCall className="w-4 h-4 text-emerald-500" />
                <span>Log Call</span>
              </Link>
              <Link
                href="/follow-ups?action=new"
                className="flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 hover:bg-purple-50 hover:text-purple-600 transition-colors"
                onClick={() => setIsQuickOpen(false)}
              >
                <Calendar className="w-4 h-4 text-purple-500" />
                <span>Schedule Follow-up</span>
              </Link>
              <Link
                href="/payments?action=new"
                className="flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 hover:bg-amber-50 hover:text-amber-600 transition-colors"
                onClick={() => setIsQuickOpen(false)}
              >
                <CreditCard className="w-4 h-4 text-amber-500" />
                <span>Record Payment</span>
              </Link>
            </div>
          )}
        </div>

        {/* Notifications Icon */}
        <Link
          href="/notifications"
          className="p-2 text-slate-600 hover:text-blue-600 hover:bg-slate-100 rounded-lg relative transition-colors"
          title="Notifications"
        >
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white"></span>
        </Link>

        {/* User Profile Dropdown */}
        <div className="relative">
          <button
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className="flex items-center gap-2.5 pl-2 pr-1.5 py-1.5 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-sm">
              {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
            </div>
            <div className="hidden md:flex flex-col text-left">
              <span className="text-xs font-semibold text-slate-800 leading-tight">
                {user?.name || "Admin"}
              </span>
              <span className="text-[10px] text-slate-500 font-medium">
                {user?.role?.replace("_", " ") || "SUPER ADMIN"}
              </span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {isProfileOpen && (
            <div
              className="absolute right-0 mt-2 w-60 bg-white rounded-xl shadow-xl border border-slate-100 py-1.5 z-50 animate-in fade-in slide-in-from-top-1"
              onMouseLeave={() => setIsProfileOpen(false)}
            >
              <div className="px-4 py-2 border-b border-slate-100">
                <p className="text-xs font-semibold text-slate-800">
                  {user?.name || "Administrator"}
                </p>
                <p className="text-[11px] text-slate-500 truncate">
                  {user?.email || "admin@learnerskart.com"}
                </p>
                <span className="inline-block mt-1 px-2 py-0.5 text-[10px] font-semibold bg-blue-50 text-blue-700 rounded border border-blue-200">
                  {user?.role?.replace("_", " ") || "SUPER ADMIN"}
                </span>
              </div>
              <Link
                href="/settings"
                className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                onClick={() => setIsProfileOpen(false)}
              >
                <ShieldCheck className="w-4 h-4 text-slate-500" />
                <span>Account & Security</span>
              </Link>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 transition-colors text-left"
              >
                <LogOut className="w-4 h-4 text-rose-500" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

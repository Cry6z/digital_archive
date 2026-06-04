"use client";

import React from "react";
import { useAuth } from "../context/AuthContext";
import { BatikHeaderBorder } from "./BatikPattern";
import { Menu, ShieldAlert, ChevronDown, Check } from "lucide-react";

interface HeaderProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  activeTab: string;
}

export default function Header({ sidebarOpen, setSidebarOpen, activeTab }: HeaderProps) {
  const { currentUser, switchRole } = useAuth();
  const [dropdownOpen, setDropdownOpen] = React.useState(false);

  if (!currentUser) return null;

  const tabNames: Record<string, string> = {
    dashboard: "Beranda Statistik",
    archives: "Pusat Arsip Dokumen",
    gdrive: "Pencadangan Google Drive",
    users: "Persetujuan Akun Staff",
    logs: "Log Aktivitas Audit",
    trash: "Tempat Sampah (Recycle Bin)",
  };

  const roles = [
    { id: "admin", name: "Admin (Budi Santoso, S.Sos)", desc: "Akses penuh (CRUD & User Approval)" },
    { id: "kepala_desa", name: "Kepala Desa (H. Achmad Fauzi, S.E.)", desc: "Akses Baca Seluruh Arsip & Log" },
    { id: "staff_desa", name: "Staff Desa (Siti Rahmawati)", desc: "Unggah & Edit Arsip Sendiri" },
  ] as const;

  return (
    <header className="sticky top-0 z-30 flex flex-col bg-stone-50 border-b border-stone-200">
      {/* Top Batik Border */}
      <BatikHeaderBorder />

      {/* Main Header Content */}
      <div className="flex h-16 items-center justify-between px-6 bg-white shadow-sm">
        {/* Left Side: Sidebar Toggle & Page Title */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="rounded-lg p-2 text-stone-600 transition-colors hover:bg-stone-100 lg:hidden"
            aria-label="Open sidebar"
          >
            <Menu className="h-6 w-6" />
          </button>
          
          <div className="hidden sm:block">
            <h1 className="text-lg font-bold text-stone-850">
              {tabNames[activeTab] || "Sistem Arsip"}
            </h1>
            <p className="text-xs text-stone-500 font-medium">
              Desa Sawohan • Buduran • Sidoarjo • Jawa Timur
            </p>
          </div>
        </div>

        {/* Right Side: Demo Tool & User Info */}
        <div className="flex items-center gap-4">
          {/* Demo Role Switcher Tool */}
          <div className="relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2 rounded-lg bg-amber-50 border border-amber-900/15 px-3 py-1.5 text-xs font-semibold text-amber-900 transition-all hover:bg-amber-100 hover:border-amber-900/35"
            >
              <ShieldAlert className="h-3.5 w-3.5 text-amber-700 animate-pulse" />
              <span className="hidden md:inline">Mode Evaluasi:</span>
              <span className="capitalize">{currentUser.role.replace("_", " ")}</span>
              <ChevronDown className="h-3 w-3" />
            </button>

            {dropdownOpen && (
              <>
                <div
                  className="fixed inset-0 z-30"
                  onClick={() => setDropdownOpen(false)}
                />
                <div className="absolute right-0 mt-2 z-40 w-72 rounded-lg border border-stone-250 bg-white p-2 shadow-lg ring-1 ring-black/5 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-3 py-2 border-b border-stone-100 mb-1">
                    <span className="text-[10px] font-bold tracking-wider text-stone-400 uppercase">
                      PILIH PERAN DEMO
                    </span>
                    <p className="text-xs text-stone-500">
                      Uji hak akses sistem secara langsung.
                    </p>
                  </div>
                  {roles.map(r => {
                    const isSelected = currentUser.role === r.id;
                    return (
                      <button
                        key={r.id}
                        onClick={() => {
                          switchRole(r.id);
                          setDropdownOpen(false);
                        }}
                        className={`flex w-full items-start gap-2.5 rounded-md p-2 text-left text-xs transition-colors ${
                          isSelected
                            ? "bg-amber-800 text-amber-100"
                            : "hover:bg-stone-50 text-stone-700"
                        }`}
                      >
                        <div className={`mt-0.5 rounded-full p-0.5 ${
                          isSelected ? "bg-amber-600 text-amber-100" : "bg-stone-100 text-stone-400"
                        }`}>
                          <Check className="h-3 w-3" strokeWidth={3} />
                        </div>
                        <div>
                          <p className="font-semibold">{r.name}</p>
                          <p className={`text-[10px] ${isSelected ? "text-amber-200" : "text-stone-400"}`}>
                            {r.desc}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          {/* User Profile Card */}
          <div className="flex items-center gap-2 border-l border-stone-200 pl-4">
            <div className="hidden lg:block text-right">
              <p className="text-xs font-bold text-stone-800 truncate max-w-[150px]">
                {currentUser.full_name}
              </p>
              <p className="text-[10px] text-stone-500 font-medium font-mono uppercase tracking-wide">
                {currentUser.role.replace("_", " ")}
              </p>
            </div>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-800 text-amber-100 font-bold border border-amber-900/15">
              {currentUser.full_name.charAt(0).toUpperCase()}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

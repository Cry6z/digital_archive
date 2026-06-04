"use client";

import React from "react";
import { useAuth } from "../context/AuthContext";
import { BatikKawungBg, BatikLogoAccent } from "./BatikPattern";
import {
  LayoutDashboard,
  FileBox,
  Trash2,
  Users,
  History,
  CloudLightning,
  LogOut,
  FolderSync
} from "lucide-react";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export default function Sidebar({ activeTab, setActiveTab, isOpen, setIsOpen }: SidebarProps) {
  const { currentUser, logout } = useAuth();
  if (!currentUser) return null;

  const isAdmin = currentUser.role === "admin";
  const isKades = currentUser.role === "kepala_desa";

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["admin", "kepala_desa", "staff_desa"] },
    { id: "archives", label: "Arsip Dokumen", icon: FileBox, roles: ["admin", "kepala_desa", "staff_desa"] },
    { id: "gdrive", label: "Google Drive Sync", icon: CloudLightning, roles: ["admin", "staff_desa", "kepala_desa"] },
    { id: "users", label: "Persetujuan Akun", icon: Users, roles: ["admin"] },
    { id: "logs", label: "Log Aktivitas", icon: History, roles: ["admin", "kepala_desa"] },
    { id: "trash", label: "Tempat Sampah", icon: Trash2, roles: ["admin"] },
  ];

  const handleTabClick = (tabId: string) => {
    setActiveTab(tabId);
    setIsOpen(false); // Close on mobile
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-stone-900/60 backdrop-blur-sm lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 flex w-72 flex-col border-r border-amber-900/15 bg-stone-900 text-stone-100 transition-transform duration-300 lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Background Batik Accent */}
        <BatikKawungBg className="opacity-5 text-amber-500" />

        {/* Brand Header */}
        <div className="flex h-20 items-center gap-3 border-b border-amber-900/20 px-6 bg-stone-950/40 relative">
          <BatikLogoAccent />
          <div>
            <h2 className="text-base font-bold tracking-wide text-amber-100">Arsip Sawohan</h2>
            <p className="text-xs text-stone-400">Pemerintah Desa Sawohan</p>
          </div>
        </div>

        {/* Menu Navigation */}
        <nav className="flex-1 space-y-1 px-4 py-6 overflow-y-auto">
          {menuItems
            .filter(item => item.roles.includes(currentUser.role))
            .map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleTabClick(item.id)}
                  className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-all duration-200 group relative overflow-hidden ${
                    isActive
                      ? "bg-amber-800 text-amber-100 shadow-md shadow-amber-950/50"
                      : "text-stone-300 hover:bg-stone-800/80 hover:text-amber-100"
                  }`}
                >
                  <Icon
                    className={`h-5 w-5 transition-transform duration-200 group-hover:scale-110 ${
                      isActive ? "text-amber-300" : "text-stone-400 group-hover:text-amber-300"
                    }`}
                  />
                  <span className="z-10">{item.label}</span>
                  {isActive && (
                    <span className="absolute right-0 top-0 bottom-0 w-1 bg-amber-400 rounded-l" />
                  )}
                </button>
              );
            })}
        </nav>

        {/* Current User Info */}
        <div className="border-t border-amber-900/20 p-4 bg-stone-950/40">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-800 text-amber-100 font-bold border border-amber-700">
              {currentUser.full_name.substring(0, 2).toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <h4 className="text-sm font-semibold truncate text-stone-200">
                {currentUser.full_name}
              </h4>
              <p className="text-xs text-amber-400 font-medium tracking-wide uppercase">
                {currentUser.role.replace("_", " ")}
              </p>
            </div>
          </div>
          
          <button
            onClick={logout}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-stone-700 py-2.5 text-sm font-medium text-stone-300 transition-colors hover:bg-amber-900/20 hover:text-red-400 hover:border-amber-900/40"
          >
            <LogOut className="h-4 w-4" />
            Keluar
          </button>
        </div>
      </aside>
    </>
  );
}

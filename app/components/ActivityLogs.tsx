"use client";

import React, { useEffect, useState } from "react";
import { db, ActivityLog } from "../lib/db";
import { useAuth } from "../context/AuthContext";
import { History, Search, Calendar, Filter, AlertOctagon, User, ShieldAlert } from "lucide-react";

export default function ActivityLogs() {
  const { currentUser } = useAuth();
  const [logs, setLogs] = useState<ActivityLog[]>([]);

  // Filter states
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = () => {
    const data = db.getActivityLogs();
    setLogs(data);
  };

  // Access check: only Admin and Kepala Desa can view logs
  if (currentUser?.role !== "admin" && currentUser?.role !== "kepala_desa") {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center text-red-900">
        <ShieldAlert className="mx-auto h-12 w-12 text-red-650 stroke-1 mb-2" />
        <h3 className="text-sm font-bold uppercase tracking-wider">Akses Ditolak</h3>
        <p className="text-xs mt-1">Halaman Log Aktivitas hanya dapat diakses oleh Kepala Desa dan Administrator.</p>
      </div>
    );
  }

  const actions = [
    { id: "create", name: "Pembuatan Arsip" },
    { id: "update", name: "Pembaruan" },
    { id: "delete", name: "Hapus Sementara" },
    { id: "restore", name: "Pemulihan" },
    { id: "delete_permanent", name: "Hapus Permanen" },
    { id: "login", name: "Login & Logout" },
    { id: "register", name: "Pendaftaran Staf" },
    { id: "approve_user", name: "Persetujuan Admin" },
    { id: "sync_drive", name: "Sinkronisasi Drive" }
  ];

  const filteredLogs = logs.filter(log => {
    const matchesSearch = 
      log.user_name.toLowerCase().includes(search.toLowerCase()) ||
      log.details.toLowerCase().includes(search.toLowerCase()) ||
      (log.entity_id && log.entity_id.toLowerCase().includes(search.toLowerCase()));

    const matchesAction = !actionFilter || log.action === actionFilter;
    const matchesRole = !roleFilter || log.user_role === roleFilter;

    const matchesStartDate = !startDate || new Date(log.created_at) >= new Date(startDate);
    const matchesEndDate = !endDate || new Date(log.created_at) <= new Date(endDate);

    return matchesSearch && matchesAction && matchesRole && matchesStartDate && matchesEndDate;
  });

  return (
    <div className="space-y-6">
      {/* Search and Filters panel */}
      <div className="bg-white rounded-xl border border-stone-200 p-5 shadow-sm space-y-4">
        <h3 className="text-xs font-bold text-stone-500 uppercase tracking-wider flex items-center gap-1.5">
          <Filter className="h-4 w-4 text-amber-700" />
          Filter Log Aktivitas
        </h3>

        {/* Row 1: Search */}
        <div className="relative">
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Cari berdasarkan nama staf, rincian aktivitas, atau ID entitas..."
            className="w-full rounded-lg border border-stone-300 bg-stone-50/50 pl-10 pr-4 py-2 text-xs text-stone-850 placeholder-stone-400 focus:border-amber-700 focus:bg-white focus:outline-none"
          />
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-stone-400" />
        </div>

        {/* Row 2: Select Filters */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Action Filter */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-stone-600">Aksi Sistem</label>
            <select
              value={actionFilter}
              onChange={e => setActionFilter(e.target.value)}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs text-stone-805 bg-white focus:border-amber-700 focus:outline-none"
            >
              <option value="">Semua Aksi</option>
              {actions.map(a => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </select>
          </div>

          {/* Role Filter */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-stone-600">Peran Pengguna</label>
            <select
              value={roleFilter}
              onChange={e => setRoleFilter(e.target.value)}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs text-stone-805 bg-white focus:border-amber-700 focus:outline-none"
            >
              <option value="">Semua Peran</option>
              <option value="admin">Admin</option>
              <option value="kepala_desa">Kepala Desa</option>
              <option value="staff_desa">Staff Desa</option>
            </select>
          </div>

          {/* Date range from */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-stone-600">Mulai Tanggal</label>
            <input
              type="date"
              value={startDate}
              onChange={e => setStartDate(e.target.value)}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs text-stone-800 focus:border-amber-700 focus:outline-none"
            />
          </div>

          {/* Date range to */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-stone-600">Selesai Tanggal</label>
            <input
              type="date"
              value={endDate}
              onChange={e => setEndDate(e.target.value)}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs text-stone-800 focus:border-amber-700 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Logs timeline list */}
      <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="bg-stone-50 px-6 py-4 border-b border-stone-200 flex items-center gap-2">
          <History className="h-5 w-5 text-stone-500" />
          <div>
            <h3 className="text-sm font-bold text-stone-850 uppercase tracking-wider">Jejak Audit Aktivitas</h3>
            <p className="text-[11px] text-stone-500 font-medium">Seluruh log audit yang tidak dapat dihapus (Immutable Audit Trail).</p>
          </div>
        </div>

        <div className="divide-y divide-stone-100">
          {filteredLogs.length > 0 ? (
            filteredLogs.map(log => {
              // Set background colors for actions to look polished
              let badgeColor = "bg-stone-100 text-stone-600 border border-stone-200";
              if (log.action === "create") badgeColor = "bg-emerald-500/10 text-emerald-800 border border-emerald-500/10";
              if (log.action === "delete" || log.action === "delete_permanent") badgeColor = "bg-red-500/10 text-red-800 border border-red-500/10";
              if (log.action === "approve_user") badgeColor = "bg-indigo-500/10 text-indigo-800 border border-indigo-500/10";
              if (log.action === "sync_drive") badgeColor = "bg-amber-900/10 text-amber-900 border border-amber-900/10";
              if (log.action === "login") badgeColor = "bg-blue-500/10 text-blue-800 border border-blue-500/10";

              return (
                <div key={log.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs hover:bg-stone-50/30 transition-colors">
                  <div className="flex items-start gap-3">
                    {/* User profile identifier */}
                    <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-800 text-[10px] font-bold text-amber-100 uppercase">
                      {log.user_name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-stone-850 font-medium">
                        <strong className="text-stone-900 font-bold">{log.user_name}</strong> ({log.user_role.replace("_", " ").toUpperCase()}) — {log.details}
                      </p>
                      <p className="text-[10px] text-stone-400 font-semibold font-mono mt-0.5">
                        Log ID: {log.id} • Tanggal: {new Date(log.created_at).toLocaleString("id-ID")}
                      </p>
                    </div>
                  </div>

                  {/* Action Badge */}
                  <span className={`shrink-0 self-start sm:self-auto px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${badgeColor}`}>
                    {log.action.replace("_", " ")}
                  </span>
                </div>
              );
            })
          ) : (
            <div className="py-12 text-center text-stone-400">
              <History className="mx-auto h-12 w-12 stroke-1 opacity-30 mb-2" />
              Tidak ada rekaman log audit yang memenuhi filter pencarian.
            </div>
          )}
        </div>

        {/* Footer info counts */}
        <div className="bg-stone-50 border-t border-stone-200 px-6 py-3 flex justify-between items-center text-[10px] text-stone-500 font-bold uppercase tracking-wider">
          <span>Menampilkan {filteredLogs.length} dari {logs.length} Log Terdaftar</span>
          <span>Akses: Admin & Kepala Desa</span>
        </div>
      </div>
    </div>
  );
}

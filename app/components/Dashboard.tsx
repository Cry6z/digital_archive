"use client";

import React, { useEffect, useState } from "react";
import { db, Document, ActivityLog } from "../lib/db";
import { useAuth } from "../context/AuthContext";
import { 
  FileText, 
  Users, 
  CloudCheck, 
  HardDrive, 
  Upload, 
  Download, 
  Trash2, 
  Clock, 
  FileBox,
  TrendingUp,
  FileSpreadsheet
} from "lucide-react";
import { exportDocumentsToExcel } from "../lib/excel";

interface DashboardProps {
  setActiveTab: (tab: string) => void;
  onOpenUploadModal: () => void;
}

export default function Dashboard({ setActiveTab, onOpenUploadModal }: DashboardProps) {
  const { currentUser } = useAuth();
  const [stats, setStats] = useState({
    totalDocs: 0,
    pendingUsers: 0,
    syncPct: 100,
    storageUsed: 0, // in bytes
    storageLimit: 104857600, // 100 MB limit
  });
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>({});
  const [recentDocs, setRecentDocs] = useState<Document[]>([]);
  const [recentLogs, setRecentLogs] = useState<ActivityLog[]>([]);

  useEffect(() => {
    // Load statistics
    const docs = db.getDocuments();
    const allDocs = db.getDocuments(true);
    const profiles = db.getProfiles();
    const logs = db.getActivityLogs();

    const pendingCount = profiles.filter(p => !p.is_approved).length;

    // Calculate total size of uploaded files
    const totalSize = allDocs.reduce((acc, d) => acc + (d.file_size || 0), 0);

    // Sync status
    const driveStatus = db.getGoogleDriveStatus();

    // Category counts
    const cats: Record<string, number> = {};
    docs.forEach(d => {
      cats[d.category] = (cats[d.category] || 0) + 1;
    });

    setStats({
      totalDocs: docs.length,
      pendingUsers: pendingCount,
      syncPct: driveStatus.syncPercentage,
      storageUsed: totalSize,
      storageLimit: 100 * 1024 * 1024, // 100 MB
    });

    setCategoryCounts(cats);
    setRecentDocs(docs.slice(0, 5));
    setRecentLogs(logs.slice(0, 5));
  }, []);

  const formatSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const handleExport = () => {
    const docs = db.getDocuments();
    exportDocumentsToExcel(docs);
  };

  // SVG Chart Calculation
  const categories = Object.keys(categoryCounts);
  const counts = Object.values(categoryCounts);
  const maxCount = counts.length > 0 ? Math.max(...counts) : 1;

  const storagePct = Math.min((stats.storageUsed / stats.storageLimit) * 100, 100);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-amber-900 via-amber-800 to-amber-950 p-6 text-amber-50 shadow-md relative overflow-hidden">
        {/* Subtle decorative grid */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#F5F5DC_1px,transparent_1px)] [background-size:16px_16px]" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold tracking-wide">
              Selamat Datang, {currentUser?.full_name}!
            </h2>
            <p className="text-xs text-amber-200 mt-1 max-w-xl">
              Sistem Manajemen Arsip Digital Desa Sawohan memudahkan pengelolaan dokumen pemerintah desa secara aman, tertib klasifikasi, dan tercadangkan di Google Drive.
            </p>
          </div>
          <div className="bg-amber-950/40 backdrop-blur-md border border-amber-500/25 px-4 py-2.5 rounded-xl self-start md:self-auto">
            <span className="text-[10px] uppercase font-bold tracking-wider text-amber-300 block">
              PERAN ANDA
            </span>
            <span className="text-sm font-semibold capitalize tracking-wide">
              {currentUser?.role.replace("_", " ")}
            </span>
          </div>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Metric 1: Total Docs */}
        <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider">Total Arsip Aktif</p>
              <h3 className="mt-1 text-2xl font-bold text-stone-800">{stats.totalDocs} Berkas</h3>
            </div>
            <div className="rounded-lg bg-amber-900/10 p-3 text-amber-800 border border-amber-900/5">
              <FileBox className="h-6 w-6" />
            </div>
          </div>
          <p className="mt-3 text-xs text-stone-500 font-medium">
            Dokumen yang sah dan terklasifikasi.
          </p>
        </div>

        {/* Metric 2: Pending Users */}
        <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider">Persetujuan Akun</p>
              <h3 className="mt-1 text-2xl font-bold text-stone-800">{stats.pendingUsers} Antrean</h3>
            </div>
            <div className={`rounded-lg p-3 border ${
              stats.pendingUsers > 0 
                ? "bg-amber-500/10 text-amber-700 border-amber-500/10 animate-pulse" 
                : "bg-stone-100 text-stone-400 border-stone-200"
            }`}>
              <Users className="h-6 w-6" />
            </div>
          </div>
          <p className="mt-3 text-xs text-stone-500 font-medium">
            {stats.pendingUsers > 0 
              ? `${stats.pendingUsers} staf membutuhkan verifikasi.` 
              : "Tidak ada pendaftaran tertunda."}
          </p>
        </div>

        {/* Metric 3: GDrive Backup Status */}
        <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider">Google Drive</p>
              <h3 className="mt-1 text-2xl font-bold text-stone-800">{stats.syncPct}% Cadangan</h3>
            </div>
            <div className="rounded-lg bg-emerald-500/10 p-3 text-emerald-700 border border-emerald-500/10">
              <CloudCheck className="h-6 w-6" />
            </div>
          </div>
          {/* Progress Bar */}
          <div className="mt-3 w-full bg-stone-100 rounded-full h-1.5 overflow-hidden">
            <div className="bg-emerald-600 h-1.5 rounded-full" style={{ width: `${stats.syncPct}%` }} />
          </div>
        </div>

        {/* Metric 4: Storage usage */}
        <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider">Penyimpanan Server</p>
              <h3 className="mt-1 text-base font-bold text-stone-800">
                {formatSize(stats.storageUsed)}
              </h3>
            </div>
            <div className="rounded-lg bg-indigo-500/10 p-3 text-indigo-700 border border-indigo-500/5">
              <HardDrive className="h-6 w-6" />
            </div>
          </div>
          {/* Progress Bar */}
          <div className="mt-2.5 w-full bg-stone-100 rounded-full h-1.5 overflow-hidden">
            <div className="bg-indigo-600 h-1.5 rounded-full" style={{ width: `${storagePct}%` }} />
          </div>
          <div className="mt-1.5 flex justify-between text-[10px] text-stone-500 font-semibold font-mono">
            <span>{storagePct.toFixed(1)}%</span>
            <span>Batas: {formatSize(stats.storageLimit)}</span>
          </div>
        </div>
      </div>

      {/* Main Charts & Quick Actions */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* SVG Category Chart */}
        <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm lg:col-span-2">
          <h3 className="text-sm font-bold text-stone-800 uppercase tracking-wider mb-4 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-amber-700" />
            Distribusi Arsip Per Kategori
          </h3>

          {categories.length > 0 ? (
            <div className="space-y-4">
              {categories.map(cat => {
                const count = categoryCounts[cat];
                const pct = Math.max((count / maxCount) * 100, 5);
                return (
                  <div key={cat} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-stone-700">{cat}</span>
                      <span className="font-bold text-stone-500 bg-stone-100 px-2 py-0.5 rounded-md">
                        {count} dokumen
                      </span>
                    </div>
                    <div className="w-full bg-stone-100 rounded-lg h-5 overflow-hidden relative border border-stone-200/50">
                      <div
                        className="bg-gradient-to-r from-amber-700 to-amber-800 h-5 rounded-r transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-stone-400">
              <FileText className="h-12 w-12 stroke-1 opacity-40 mb-2" />
              <p className="text-xs">Belum ada arsip yang diunggah.</p>
            </div>
          )}
        </div>

        {/* Quick Actions Panel */}
        <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
          <h3 className="text-sm font-bold text-stone-800 uppercase tracking-wider mb-4">
            Menu Pintasan Cepat
          </h3>
          <div className="flex flex-col gap-2.5">
            {currentUser?.role !== "kepala_desa" && (
              <button
                onClick={onOpenUploadModal}
                className="flex w-full items-center gap-3 rounded-lg bg-amber-800 hover:bg-amber-900 px-4 py-3 text-xs font-bold text-amber-50 shadow-md transition-colors"
              >
                <Upload className="h-4 w-4" />
                Unggah Dokumen Baru
              </button>
            )}

            <button
              onClick={handleExport}
              className="flex w-full items-center gap-3 rounded-lg border border-stone-250 hover:bg-stone-50 px-4 py-3 text-xs font-bold text-stone-700 transition-colors"
            >
              <Download className="h-4 w-4 text-stone-500" />
              Ekspor Arsip ke Excel
            </button>

            {currentUser?.role !== "kepala_desa" && (
              <button
                onClick={() => setActiveTab("archives")} // Switches tab, excel import modal is inside list page
                className="flex w-full items-center gap-3 rounded-lg border border-stone-250 hover:bg-stone-50 px-4 py-3 text-xs font-bold text-stone-700 transition-colors"
              >
                <FileSpreadsheet className="h-4 w-4 text-stone-500" />
                Wizard Impor Excel
              </button>
            )}

            {currentUser?.role === "admin" && (
              <button
                onClick={() => setActiveTab("trash")}
                className="flex w-full items-center gap-3 rounded-lg border border-stone-250 hover:bg-red-50 hover:text-red-700 hover:border-red-200 px-4 py-3 text-xs font-bold text-stone-700 transition-all"
              >
                <Trash2 className="h-4 w-4 text-stone-500 hover:text-red-650" />
                Buka Tempat Sampah
              </button>
            )}
          </div>

          {/* Quick Guide */}
          <div className="mt-6 rounded-lg bg-amber-50/50 border border-amber-900/10 p-3.5 text-amber-900">
            <h4 className="text-xs font-bold flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              Info Penomoran Otomatis
            </h4>
            <p className="text-[10px] leading-relaxed mt-1 text-amber-950/80 font-medium">
              Nomor dokumen disusun otomatis berdasarkan standar PERBUP 18/2023. Contoh: <strong className="font-mono">050.12/001/2026</strong>. Urutan (001) bertambah otomatis per kode klasifikasi per tahun dokumen.
            </p>
          </div>
        </div>
      </div>

      {/* Recent Lists Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Uploads */}
        <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
          <h3 className="text-sm font-bold text-stone-800 uppercase tracking-wider mb-4 flex items-center justify-between">
            <span>Arsip Terbaru</span>
            <button
              onClick={() => setActiveTab("archives")}
              className="text-xs font-bold text-amber-700 hover:underline"
            >
              Lihat Semua
            </button>
          </h3>
          <div className="divide-y divide-stone-100">
            {recentDocs.length > 0 ? (
              recentDocs.map(doc => (
                <div key={doc.id} className="py-3 flex items-start justify-between gap-3 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-stone-850 truncate">{doc.title}</h4>
                    <p className="text-[10px] text-stone-500 font-semibold font-mono mt-0.5">
                      No: {doc.archive_number} • {doc.category}
                    </p>
                  </div>
                  <span className="text-[10px] text-stone-400 font-semibold shrink-0">
                    {new Date(doc.created_at).toLocaleDateString("id-ID")}
                  </span>
                </div>
              ))
            ) : (
              <div className="py-8 text-center text-xs text-stone-400">
                Belum ada arsip terdaftar.
              </div>
            )}
          </div>
        </div>

        {/* Recent Activities */}
        <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
          <h3 className="text-sm font-bold text-stone-800 uppercase tracking-wider mb-4 flex items-center justify-between">
            <span>Aktivitas Sistem</span>
            {(currentUser?.role === "admin" || currentUser?.role === "kepala_desa") && (
              <button
                onClick={() => setActiveTab("logs")}
                className="text-xs font-bold text-amber-700 hover:underline"
              >
                Seluruh Log
              </button>
            )}
          </h3>
          <div className="space-y-3">
            {recentLogs.length > 0 ? (
              recentLogs.map(log => (
                <div key={log.id} className="flex gap-3 text-xs leading-relaxed">
                  <div className="mt-1 flex h-2 w-2 shrink-0 rounded-full bg-amber-700" />
                  <div className="min-w-0">
                    <p className="text-stone-700">
                      <strong className="text-stone-900 font-bold">{log.user_name}</strong> ({log.user_role.replace("_", " ")}): {log.details}
                    </p>
                    <span className="text-[9px] text-stone-400 font-bold font-mono">
                      {new Date(log.created_at).toLocaleString("id-ID")}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-8 text-center text-xs text-stone-400">
                Belum ada rekaman aktivitas.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import { db, Document, ActivityLog } from "../lib/db";
import { useAuth } from "../context/AuthContext";
import { 
  CloudCheck, 
  CloudLightning, 
  RefreshCw, 
  Folder, 
  FolderPlus, 
  CheckCircle, 
  FileText,
  AlertCircle,
  HelpCircle
} from "lucide-react";

export default function GoogleDriveSync() {
  const { currentUser } = useAuth();
  const [syncStats, setSyncStats] = useState({
    connected: true,
    rootFolder: "Arsip Desa Sawohan",
    totalSynced: 0,
    totalFiles: 0,
    syncPercentage: 100,
  });
  const [syncLogs, setSyncLogs] = useState<ActivityLog[]>([]);
  const [syncing, setSyncing] = useState(false);
  const [syncSuccessMsg, setSyncSuccessMsg] = useState("");

  useEffect(() => {
    loadDriveStats();
  }, []);

  const loadDriveStats = () => {
    const stats = db.getGoogleDriveStatus();
    setSyncStats(stats);

    // Get logs specific to drive synchronization
    const logs = db.getActivityLogs();
    const driveLogs = logs.filter(l => l.action === "sync_drive" || l.details.includes("Google Drive"));
    setSyncLogs(driveLogs.slice(0, 8));
  };

  const handleManualSync = () => {
    if (!currentUser) return;
    setSyncing(true);
    setSyncSuccessMsg("");

    setTimeout(() => {
      // Simulate sync logic
      const docs = db.getDocuments(true);
      let syncCount = 0;
      
      docs.forEach(doc => {
        // If some files don't have gdrive id, add them
        if (!doc.google_drive_file_id) {
          const gdriveId = "gdrive-" + Math.random().toString(36).substr(2, 12);
          db.updateDocument(doc.id, { ...doc, google_drive_file_id: gdriveId }, currentUser.id);
          syncCount++;
        }
      });

      // Write Sync log
      db.writeLog(
        currentUser.id,
        currentUser.full_name,
        currentUser.role,
        "sync_drive",
        "system",
        null,
        syncCount > 0 
          ? `Memicu sinkronisasi manual Google Drive. Berhasil mencadangkan ${syncCount} dokumen baru.`
          : "Memicu sinkronisasi manual Google Drive. Seluruh dokumen arsip sudah tersinkronisasi dengan aman."
      );

      setSyncing(false);
      setSyncSuccessMsg(
        syncCount > 0 
          ? `Sinkronisasi berhasil! ${syncCount} berkas baru diunggah ke Google Drive.` 
          : "Seluruh berkas sudah tersinkronisasi 100%. Tidak ada berkas baru."
      );
      
      loadDriveStats();
    }, 2000);
  };

  const currentYear = new Date().getFullYear().toString();

  return (
    <div className="space-y-6">
      {/* Sync Health Card */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* Status indicator */}
        <div className="bg-white rounded-xl border border-stone-200 p-5 shadow-sm md:col-span-2 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="bg-emerald-500/10 text-emerald-800 px-2 py-0.5 rounded text-[9px] font-bold tracking-wider uppercase border border-emerald-500/10">
                Terhubung Otomatis
              </span>
              <h3 className="text-sm font-bold text-stone-850 uppercase tracking-wider mt-2.5">
                Google Drive Cloud Backup
              </h3>
              <p className="text-xs text-stone-500 mt-1">
                Kredensial Akun Layanan (Service Account) terhubung ke API Google Drive secara aman di Supabase Secrets. Setiap dokumen baru yang diunggah staf otomatis dicadangkan.
              </p>
            </div>
            <div className="rounded-full bg-emerald-500/10 p-3.5 text-emerald-700">
              <CloudCheck className="h-8 w-8" />
            </div>
          </div>

          <div className="border-t border-stone-150 pt-4 mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs font-semibold text-stone-600">
              Folder Root: <strong className="text-amber-850 font-mono">/{syncStats.rootFolder}/</strong>
            </div>

            <button
              onClick={handleManualSync}
              disabled={syncing}
              className="flex items-center gap-1.5 rounded-lg bg-amber-800 hover:bg-amber-900 disabled:bg-stone-250 px-4 py-2 text-xs font-bold text-amber-50 shadow transition-all"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${syncing ? "animate-spin" : ""}`} />
              {syncing ? "Menyinkronkan..." : "Periksa & Sinkronkan Sekarang"}
            </button>
          </div>
        </div>

        {/* Sync Metric */}
        <div className="bg-white rounded-xl border border-stone-200 p-5 shadow-sm flex flex-col justify-between text-center items-center">
          <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">
            Rasio Sinkronisasi
          </span>
          <div className="my-4 relative flex items-center justify-center">
            {/* SVG circular progress ring */}
            <svg className="w-24 h-24 transform -rotate-95">
              <circle
                cx="48"
                cy="48"
                r="40"
                stroke="#F1EFEA"
                strokeWidth="8"
                fill="transparent"
              />
              <circle
                cx="48"
                cy="48"
                r="40"
                stroke="#8D6E63"
                strokeWidth="8"
                fill="transparent"
                strokeDasharray="251.2"
                strokeDashoffset={251.2 - (251.2 * syncStats.syncPercentage) / 100}
                className="transition-all duration-1000"
              />
            </svg>
            <span className="absolute text-xl font-bold text-stone-800">
              {syncStats.syncPercentage}%
            </span>
          </div>
          <div className="text-xs text-stone-500 font-semibold">
            {syncStats.totalSynced} dari {syncStats.totalFiles} berkas aman di cloud.
          </div>
        </div>
      </div>

      {syncSuccessMsg && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-250 p-3 text-xs text-emerald-800 font-semibold flex items-center gap-2 animate-in fade-in duration-300">
          <CheckCircle className="h-4 w-4 text-emerald-700 shrink-0" />
          <span>{syncSuccessMsg}</span>
        </div>
      )}

      {/* Structure and Logs Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Structure Visualization */}
        <div className="bg-white rounded-xl border border-stone-200 p-5 shadow-sm">
          <h3 className="text-sm font-bold text-stone-800 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Folder className="h-4.5 w-4.5 text-amber-700" />
            Struktur Folder Drive
          </h3>

          <div className="space-y-3 text-xs font-semibold text-stone-700">
            {/* Root folder */}
            <div className="flex items-center gap-2 text-stone-900">
              <FolderPlus className="h-4.5 w-4.5 text-amber-800 shrink-0" />
              <span>Arsip Desa Sawohan/</span>
            </div>

            {/* Year Subfolder */}
            <div className="pl-6 space-y-2">
              <div className="flex items-center gap-2 text-stone-800">
                <Folder className="h-4.5 w-4.5 text-amber-750 shrink-0" />
                <span>{currentYear}/ <span className="text-[10px] text-stone-400 font-normal">(Tahun Berjalan)</span></span>
              </div>

              {/* Categories */}
              <div className="pl-6 space-y-1.5 text-stone-500">
                <div className="flex items-center gap-1.5">
                  <Folder className="h-4 w-4 text-amber-900/40 shrink-0" />
                  <span>Pemerintahan/</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Folder className="h-4 w-4 text-amber-900/40 shrink-0" />
                  <span>Keuangan/</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Folder className="h-4 w-4 text-amber-900/40 shrink-0" />
                  <span>Pembangunan/</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Folder className="h-4 w-4 text-amber-900/40 shrink-0" />
                  <span>Kesejahteraan/</span>
                </div>
              </div>
            </div>

            <div className="pl-6 text-stone-400">
              <div className="flex items-center gap-2">
                <Folder className="h-4.5 w-4.5 text-stone-300 shrink-0" />
                <span>2025/ <span className="text-[10px] text-stone-400 font-normal">(Arsip Lampau)</span></span>
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-lg bg-stone-50 border border-stone-200 p-3 text-[10px] text-stone-500 leading-relaxed font-semibold">
            <div className="flex gap-1.5 items-start">
              <HelpCircle className="h-4 w-4 text-stone-400 mt-0.5 shrink-0" />
              <p>
                Dokumen diunggah ke sub-folder berdasarkan <strong className="text-stone-750">Tahun Dokumen</strong> dan <strong className="text-stone-750">Kategori Dokumen</strong> untuk kerapian penataan arsip cloud.
              </p>
            </div>
          </div>
        </div>

        {/* Sync logs history */}
        <div className="bg-white rounded-xl border border-stone-200 p-5 shadow-sm lg:col-span-2">
          <h3 className="text-sm font-bold text-stone-800 uppercase tracking-wider mb-4 flex items-center gap-2">
            <CloudLightning className="h-4.5 w-4.5 text-amber-700" />
            Riwayat Log Pencadangan
          </h3>

          <div className="divide-y divide-stone-100 max-h-80 overflow-y-auto">
            {syncLogs.length > 0 ? (
              syncLogs.map(log => (
                <div key={log.id} className="py-2.5 first:pt-0 last:pb-0 text-xs">
                  <div className="flex justify-between items-center gap-4">
                    <span className="font-bold text-stone-800 flex items-center gap-1">
                      <CheckCircle className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      Pencadangan Sukses
                    </span>
                    <span className="font-mono text-[9px] text-stone-400 font-semibold">
                      {new Date(log.created_at).toLocaleString("id-ID")}
                    </span>
                  </div>
                  <p className="text-stone-600 mt-1 pl-4.5 leading-relaxed font-medium">
                    {log.details}
                  </p>
                </div>
              ))
            ) : (
              <div className="py-12 text-center text-stone-400">
                <FileText className="mx-auto h-12 w-12 stroke-1 opacity-30 mb-2" />
                Belum ada log pencadangan drive tercatat.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

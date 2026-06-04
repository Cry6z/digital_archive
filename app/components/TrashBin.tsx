"use client";

import React, { useEffect, useState } from "react";
import { db, Document } from "../lib/db";
import { useAuth } from "../context/AuthContext";
import { Trash2, RotateCcw, AlertOctagon, FileText, Info } from "lucide-react";

export default function TrashBin() {
  const { currentUser } = useAuth();
  const [deletedDocs, setDeletedDocs] = useState<Document[]>([]);

  useEffect(() => {
    loadDeletedDocs();
  }, []);

  const loadDeletedDocs = () => {
    const docs = db.getDeletedDocuments();
    setDeletedDocs(docs);
  };

  const handleRestore = (id: string, title: string) => {
    if (!currentUser) return;
    if (confirm(`Apakah Anda yakin ingin memulihkan dokumen "${title}" ke arsip aktif?`)) {
      db.restoreDocument(id, currentUser.id);
      loadDeletedDocs();
    }
  };

  const handlePermanentDelete = (id: string, title: string) => {
    if (!currentUser) return;
    if (
      confirm(
        `PERINGATAN KERAS!\n\nApakah Anda yakin ingin menghapus dokumen "${title}" secara PERMANEN?\nTindakan ini tidak dapat dibatalkan dan file akan terhapus selamanya dari database.`
      )
    ) {
      db.permanentlyDeleteDocument(id, currentUser.id);
      loadDeletedDocs();
    }
  };

  if (currentUser?.role !== "admin") {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center text-red-900">
        <AlertOctagon className="mx-auto h-12 w-12 text-red-650 stroke-1 mb-2" />
        <h3 className="text-sm font-bold uppercase tracking-wider">Akses Ditolak</h3>
        <p className="text-xs mt-1">Halaman Tempat Sampah hanya dapat diakses oleh Administrator Desa.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Alert Warning */}
      <div className="rounded-xl bg-amber-50 border border-amber-900/10 p-4 flex gap-3 text-amber-900">
        <AlertOctagon className="h-5 w-5 shrink-0 text-amber-700 mt-0.5" />
        <div className="text-xs">
          <span className="font-bold">Informasi Tempat Sampah (Soft Delete)</span>
          <p className="text-[11px] leading-relaxed mt-0.5 text-amber-950/80">
            Dokumen yang dihapus oleh staf/admin akan dipindahkan ke halaman ini dan tidak lagi terlihat di pencarian arsip aktif. Dokumen dapat dipulihkan kembali ke status aktif kapan saja atau dihapus secara permanen dari server oleh Admin.
          </p>
        </div>
      </div>

      {/* Deleted Documents Table */}
      <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-stone-50 border-b border-stone-200 text-stone-600 font-bold">
              <tr>
                <th className="px-6 py-3 w-40">Nomor Arsip</th>
                <th className="px-6 py-3">Judul / Kategori</th>
                <th className="px-6 py-3 w-40">Tanggal Dihapus</th>
                <th className="px-6 py-3 w-44 text-center">Tindakan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 bg-white">
              {deletedDocs.length > 0 ? (
                deletedDocs.map(doc => (
                  <tr key={doc.id} className="hover:bg-red-50/5">
                    {/* Archive number */}
                    <td className="px-6 py-4 font-mono font-bold text-stone-500 whitespace-nowrap">
                      {doc.archive_number}
                    </td>

                    {/* Title & Category */}
                    <td className="px-6 py-4">
                      <p className="font-bold text-stone-700 line-through decoration-stone-400">{doc.title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="bg-stone-100 text-stone-500 px-1.5 py-0.5 rounded text-[9px] font-bold tracking-wider uppercase">
                          {doc.category}
                        </span>
                        <span className="text-[10px] text-stone-400 font-semibold font-mono">
                          Ref: {doc.classification_code}
                        </span>
                      </div>
                    </td>

                    {/* Deleted At */}
                    <td className="px-6 py-4 text-stone-500 whitespace-nowrap font-medium">
                      {doc.deleted_at 
                        ? new Date(doc.deleted_at).toLocaleString("id-ID", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit"
                          })
                        : "-"}
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-2">
                        {/* Restore */}
                        <button
                          onClick={() => handleRestore(doc.id, doc.title)}
                          className="flex items-center gap-1 rounded-lg border border-emerald-200 hover:bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-800 transition-colors"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Pulihkan
                        </button>

                        {/* Permanent Delete */}
                        <button
                          onClick={() => handlePermanentDelete(doc.id, doc.title)}
                          className="flex items-center gap-1 rounded-lg border border-red-200 hover:bg-red-55 px-3 py-1.5 text-[11px] font-bold text-red-800 hover:text-red-950 transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Hapus Permanen
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="text-center py-12 text-stone-400">
                    <div className="flex flex-col items-center justify-center">
                      <FileText className="h-12 w-12 stroke-1 opacity-30 mb-2" />
                      <p className="text-xs">Tempat sampah kosong.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer info counts */}
        <div className="bg-stone-50 border-t border-stone-200 px-6 py-3 flex justify-between items-center text-[10px] text-stone-500 font-bold uppercase tracking-wider">
          <span>Total: {deletedDocs.length} Dokumen Terhapus Sementara</span>
          <span>Akses: Admin</span>
        </div>
      </div>
    </div>
  );
}

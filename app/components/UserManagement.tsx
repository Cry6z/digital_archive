"use client";

import React, { useEffect, useState } from "react";
import { db, UserProfile } from "../lib/db";
import { useAuth } from "../context/AuthContext";
import { Users, UserCheck, UserX, ShieldAlert, Award, Clock } from "lucide-react";

export default function UserManagement() {
  const { currentUser, refreshUser } = useAuth();
  const [profiles, setProfiles] = useState<UserProfile[]>([]);

  useEffect(() => {
    loadProfiles();
  }, []);

  const loadProfiles = () => {
    const data = db.getProfiles();
    setProfiles(data);
  };

  const handleApprove = (id: string, name: string) => {
    if (!currentUser) return;
    if (confirm(`Apakah Anda yakin ingin menyetujui akun untuk "${name}"?\nSetelah disetujui, user ini dapat login menggunakan email resmi mereka.`)) {
      db.approveUser(id, currentUser.id);
      loadProfiles();
      refreshUser();
    }
  };

  const handleReject = (id: string, name: string) => {
    if (!currentUser) return;
    if (confirm(`Apakah Anda yakin ingin MENOLAK dan MENGHAPUS pendaftaran akun "${name}"?\nTindakan ini akan menghapus data pendaftaran secara permanen.`)) {
      db.rejectUser(id, currentUser.id);
      loadProfiles();
    }
  };

  if (currentUser?.role !== "admin") {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center text-red-900">
        <ShieldAlert className="mx-auto h-12 w-12 text-red-650 stroke-1 mb-2" />
        <h3 className="text-sm font-bold uppercase tracking-wider">Akses Ditolak</h3>
        <p className="text-xs mt-1">Halaman Persetujuan Akun hanya dapat diakses oleh Administrator Desa.</p>
      </div>
    );
  }

  const pendingUsers = profiles.filter(p => !p.is_approved);
  const approvedUsers = profiles.filter(p => p.is_approved);

  return (
    <div className="space-y-6">
      {/* Pending approvals section */}
      <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="bg-amber-900/5 px-6 py-4 border-b border-stone-200 flex items-center gap-2">
          <Clock className="h-5 w-5 text-amber-800" />
          <div>
            <h3 className="text-sm font-bold text-stone-850 uppercase tracking-wider">Persetujuan Akun Staf (Tertunda)</h3>
            <p className="text-[11px] text-stone-500 font-medium">Antrean pendaftaran staf desa baru yang memerlukan verifikasi.</p>
          </div>
          <span className="ml-auto bg-amber-500/10 border border-amber-500/10 text-amber-800 font-bold px-2 py-0.5 rounded text-xs">
            {pendingUsers.length} Antrean
          </span>
        </div>

        <div className="divide-y divide-stone-150">
          {pendingUsers.length > 0 ? (
            pendingUsers.map(user => (
              <div key={user.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-stone-50/50 transition-colors">
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-stone-900">{user.full_name}</h4>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-stone-500 font-semibold">
                    <span>Email: <strong className="text-stone-800 font-mono">{user.email}</strong></span>
                    <span>No. Telp: <strong className="text-stone-850">{user.phone}</strong></span>
                    <span>Hak Akses: <strong className="text-amber-850 uppercase tracking-wider">{user.role.replace("_", " ")}</strong></span>
                  </div>
                  <p className="text-[10px] text-stone-400 font-medium">
                    Mendaftar pada: {new Date(user.created_at).toLocaleString("id-ID")}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleApprove(user.id, user.full_name)}
                    className="flex items-center gap-1 rounded-lg bg-emerald-800 hover:bg-emerald-950 px-3.5 py-2 text-xs font-bold text-emerald-50 shadow transition-colors"
                  >
                    <UserCheck className="h-4 w-4" />
                    Setujui Akun
                  </button>
                  <button
                    onClick={() => handleReject(user.id, user.full_name)}
                    className="flex items-center gap-1 rounded-lg border border-stone-250 hover:bg-red-50 hover:text-red-700 hover:border-red-200 px-3.5 py-2 text-xs font-bold text-stone-700 transition-colors"
                  >
                    <UserX className="h-4 w-4 text-stone-500 hover:text-red-700" />
                    Tolak & Hapus
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="py-12 text-center text-xs text-stone-400">
              <Users className="mx-auto h-12 w-12 stroke-1 opacity-30 mb-2" />
              Tidak ada pendaftaran akun tertunda saat ini.
            </div>
          )}
        </div>
      </div>

      {/* Active users section */}
      <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-stone-200 flex items-center gap-2 bg-stone-50">
          <Award className="h-5 w-5 text-stone-500" />
          <div>
            <h3 className="text-sm font-bold text-stone-850 uppercase tracking-wider">Daftar Akun Aktif</h3>
            <p className="text-[11px] text-stone-500 font-medium">Pengguna yang memiliki otorisasi penuh untuk masuk ke sistem.</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-stone-50 border-b border-stone-200 text-stone-600 font-bold">
              <tr>
                <th className="px-6 py-3">Nama Lengkap</th>
                <th className="px-6 py-3">Email Resmi Desa</th>
                <th className="px-6 py-3">Peran / Otoritas</th>
                <th className="px-6 py-3">Status Persetujuan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 bg-white">
              {approvedUsers.map(user => (
                <tr key={user.id} className="hover:bg-stone-50/50">
                  <td className="px-6 py-4 font-bold text-stone-900">{user.full_name}</td>
                  <td className="px-6 py-4 font-mono font-bold text-stone-700">{user.email}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                      user.role === "admin" 
                        ? "bg-amber-900/10 text-amber-900 border border-amber-900/10" 
                        : user.role === "kepala_desa" 
                        ? "bg-indigo-500/10 text-indigo-700 border border-indigo-500/10" 
                        : "bg-stone-100 text-stone-600 border border-stone-200"
                    }`}>
                      {user.role.replace("_", " ")}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap font-medium text-stone-500">
                    {user.id === "user-admin-1" || user.id === "user-kades-1" ? (
                      <span className="text-emerald-700 font-semibold flex items-center gap-1">
                        Sistem Inti
                      </span>
                    ) : (
                      <span className="text-stone-500 text-[11px]">
                        Disetujui pada {user.approved_at ? new Date(user.approved_at).toLocaleDateString("id-ID") : "-"}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

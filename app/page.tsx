"use client";

import React, { useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Dashboard from "./components/Dashboard";
import DocumentList from "./components/DocumentList";
import TrashBin from "./components/TrashBin";
import UserManagement from "./components/UserManagement";
import ActivityLogs from "./components/ActivityLogs";
import GoogleDriveSync from "./components/GoogleDriveSync";
import { BatikKawungBg, BatikHeaderBorder } from "./components/BatikPattern";
import { 
  ShieldCheck, 
  Mail, 
  Phone, 
  User, 
  ShieldAlert, 
  CheckCircle,
  HelpCircle,
  FileText,
  Key
} from "lucide-react";

function DashboardApp() {
  const { currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  // If user is not logged in, render auth gate inside page
  if (!currentUser) {
    return <AuthGate />;
  }

  return (
    <div className="min-h-screen bg-stone-50 flex">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
      />

      {/* Main Content Layout */}
      <div className="flex-1 flex flex-col lg:pl-72 min-w-0">
        <Header
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          activeTab={activeTab}
        />

        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto animate-in fade-in duration-200">
          {activeTab === "dashboard" && (
            <Dashboard 
              setActiveTab={setActiveTab} 
              onOpenUploadModal={() => setIsUploadModalOpen(true)} 
            />
          )}
          {activeTab === "archives" && (
            <DocumentList 
              isUploadModalOpen={isUploadModalOpen} 
              setIsUploadModalOpen={setIsUploadModalOpen} 
            />
          )}
          {activeTab === "gdrive" && <GoogleDriveSync />}
          {activeTab === "users" && <UserManagement />}
          {activeTab === "logs" && <ActivityLogs />}
          {activeTab === "trash" && <TrashBin />}
        </main>

        <footer className="border-t border-stone-200 bg-white py-4 px-6 text-center text-[10px] text-stone-500 font-semibold uppercase tracking-wider">
          © {new Date().getFullYear()} Kantor Pemerintah Desa Sawohan • Kabupaten Sidoarjo. Hak Cipta Dilindungi.
        </footer>
      </div>
    </div>
  );
}

function AuthGate() {
  const { login, register, verifyOtp } = useAuth();
  
  // Auth view states
  const [isRegister, setIsRegister] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  
  // Input fields
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<"admin" | "kepala_desa" | "staff_desa">("staff_desa");
  const [otp, setOtp] = useState("");

  // Feedback states
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    
    if (!email) {
      setErrorMsg("Harap masukkan email Anda.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await login(email);
      if (!res.success) {
        setErrorMsg(res.message);
      }
    } catch (err: any) {
      setErrorMsg("Gagal melakukan login.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!fullName || !email || !phone) {
      setErrorMsg("Harap lengkapi seluruh kolom input.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await register(fullName, email, phone, role);
      if (res.success) {
        setOtpSent(true);
        setSuccessMsg(res.message);
      } else {
        setErrorMsg(res.message);
      }
    } catch (err: any) {
      setErrorMsg("Gagal memproses pendaftaran.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!otp) {
      setErrorMsg("Harap masukkan kode verifikasi OTP.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await verifyOtp(email, otp);
      if (res.success) {
        setSuccessMsg(res.message);
        setOtpSent(false);
        setIsRegister(false); // Back to login screen
        setEmail(""); // Clear email
      } else {
        setErrorMsg(res.message);
      }
    } catch (err: any) {
      setErrorMsg("Gagal memverifikasi OTP.");
    } finally {
      setSubmitting(false);
    }
  };

  const defaultCredentials = [
    { email: "admin@sawohan.desa.id", label: "Admin Desa" },
    { email: "kades@sawohan.desa.id", label: "Kepala Desa (Kades)" },
    { email: "staff@sawohan.desa.id", label: "Staff Pelayanan Desa" },
  ];

  return (
    <div className="min-h-screen flex flex-col justify-center bg-stone-950/20 py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Traditional Batik Background */}
      <BatikKawungBg className="opacity-5 text-amber-900" />
      
      {/* Decorative top border */}
      <div className="absolute top-0 left-0 right-0">
        <BatikHeaderBorder />
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md z-10">
        {/* Government Shield Accent */}
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-800 text-amber-100 shadow-lg border border-amber-700">
          <ShieldCheck className="h-9 w-9" />
        </div>
        <h2 className="mt-4 text-center text-xl font-bold tracking-tight text-stone-900">
          ARSIP DIGITAL DESA SAWOHAN
        </h2>
        <p className="text-center text-xs text-stone-500 font-semibold uppercase tracking-wider mt-1">
          Kecamatan Buduran • Kabupaten Sidoarjo
        </p>
      </div>

      {/* Main card */}
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md z-10 px-4">
        <div className="bg-white py-8 px-6 shadow-xl rounded-2xl border border-stone-200">
          
          {errorMsg && (
            <div className="rounded-lg bg-red-50 border border-red-200 p-3 mb-4 flex items-start gap-2.5 text-xs text-red-800 font-semibold animate-in fade-in duration-200">
              <ShieldAlert className="h-4 w-4 shrink-0 text-red-650 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="rounded-lg bg-emerald-50 border border-emerald-250 p-3 mb-4 flex items-start gap-2.5 text-xs text-emerald-800 font-semibold animate-in fade-in duration-200">
              <CheckCircle className="h-4 w-4 shrink-0 text-emerald-700 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* OTP FORM */}
          {otpSent ? (
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              <div className="text-center">
                <span className="text-[10px] uppercase font-bold tracking-wider text-amber-700">
                  Verifikasi Pendaftaran
                </span>
                <p className="text-xs text-stone-500 mt-1">
                  Masukkan kode verifikasi OTP yang kami kirimkan ke email resmi Anda.
                </p>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-stone-700">Kode OTP 6-Digit</label>
                <div className="relative">
                  <input
                    type="text"
                    value={otp}
                    onChange={e => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="Contoh: 123456"
                    maxLength={6}
                    className="w-full text-center tracking-widest font-bold font-mono rounded-lg border border-stone-300 px-3 py-2.5 text-sm text-stone-850 focus:border-amber-700 focus:outline-none"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full flex items-center justify-center rounded-lg bg-amber-800 hover:bg-amber-900 disabled:bg-amber-800/65 py-2.5 text-xs font-bold text-amber-50 shadow-md transition-colors"
              >
                {submitting ? "Memverifikasi..." : "Verifikasi & Selesaikan Pendaftaran"}
              </button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setOtpSent(false)}
                  className="text-xs font-bold text-stone-500 hover:underline"
                >
                  Kembali ke Formulir
                </button>
              </div>
            </form>
          ) : !isRegister ? (
            /* LOGIN FORM */
            <form onSubmit={handleLogin} className="space-y-5">
              <div className="space-y-1">
                <label className="text-xs font-bold text-stone-700">Email Resmi Desa *</label>
                <div className="relative">
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="nama@sawohan.desa.id"
                    className="w-full rounded-lg border border-stone-300 pl-9 pr-3 py-2 text-xs text-stone-850 focus:border-amber-700 focus:outline-none"
                    required
                  />
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full flex items-center justify-center rounded-lg bg-amber-800 hover:bg-amber-900 disabled:bg-amber-800/65 py-2.5 text-xs font-bold text-amber-50 shadow-md transition-colors"
              >
                {submitting ? "Memproses..." : "Masuk Sistem"}
              </button>

              <div className="text-center border-t border-stone-100 pt-4">
                <p className="text-xs text-stone-500">
                  Staf baru belum punya akun?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setIsRegister(true);
                      setErrorMsg("");
                      setSuccessMsg("");
                    }}
                    className="font-bold text-amber-850 hover:underline"
                  >
                    Daftar Akun
                  </button>
                </p>
              </div>
            </form>
          ) : (
            /* REGISTRATION FORM */
            <form onSubmit={handleRegister} className="space-y-4">
              {/* Full Name */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-stone-700">Nama Lengkap *</label>
                <div className="relative">
                  <input
                    type="text"
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    placeholder="Nama beserta gelar lengkap"
                    className="w-full rounded-lg border border-stone-300 pl-9 pr-3 py-2 text-xs text-stone-850 focus:border-amber-700 focus:outline-none"
                    required
                  />
                  <User className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
                </div>
              </div>

              {/* Email */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-stone-700">Email Resmi Instansi *</label>
                <div className="relative">
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="nama@sawohan.desa.id"
                    className="w-full rounded-lg border border-stone-300 pl-9 pr-3 py-2 text-xs text-stone-850 focus:border-amber-700 focus:outline-none"
                    required
                  />
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
                </div>
                <span className="text-[10px] text-stone-400 font-semibold block">
                  Domain wajib: <strong className="text-amber-800 font-mono">@sawohan.desa.id</strong> atau <strong className="text-amber-800 font-mono">@desa.mail.go.id</strong>
                </span>
              </div>

              {/* Phone */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-stone-700">Nomor Handphone / WA *</label>
                <div className="relative">
                  <input
                    type="text"
                    value={phone}
                    onChange={e => setPhone(e.target.value.replace(/\D/g, ""))}
                    placeholder="Contoh: 081234567890"
                    className="w-full rounded-lg border border-stone-300 pl-9 pr-3 py-2 text-xs text-stone-850 focus:border-amber-700 focus:outline-none"
                    required
                  />
                  <Phone className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
                </div>
              </div>

              {/* Role Selection */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-stone-700">Tingkat Hak Akses / Peran *</label>
                <select
                  value={role}
                  onChange={e => setRole(e.target.value as any)}
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs text-stone-850 bg-white focus:border-amber-700 focus:outline-none"
                >
                  <option value="staff_desa">Staff Pelayanan Desa (Operator Arsip)</option>
                  <option value="kepala_desa">Kepala Desa (Village Head)</option>
                  <option value="admin">Admin Utama Kantor Desa</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full flex items-center justify-center rounded-lg bg-amber-800 hover:bg-amber-900 disabled:bg-amber-800/65 py-2.5 text-xs font-bold text-amber-50 shadow-md transition-colors"
              >
                {submitting ? "Memproses..." : "Daftar & Kirim OTP"}
              </button>

              <div className="text-center border-t border-stone-100 pt-4">
                <p className="text-xs text-stone-500">
                  Sudah terdaftar?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setIsRegister(false);
                      setErrorMsg("");
                      setSuccessMsg("");
                    }}
                    className="font-bold text-amber-850 hover:underline"
                  >
                    Masuk Di Sini
                  </button>
                </p>
              </div>
            </form>
          )}

        </div>

        {/* Demo Credentials Info Panel */}
        <div className="mt-6 rounded-2xl border border-amber-900/10 bg-amber-50/40 p-4 shadow-sm">
          <h4 className="text-xs font-bold text-amber-900 flex items-center gap-1.5 uppercase tracking-wide">
            <Key className="h-4 w-4 text-amber-800 shrink-0" />
            Akun Percobaan (Demo Mode)
          </h4>
          <p className="text-[10px] text-amber-950/70 leading-relaxed mt-1 font-semibold">
            Masukkan salah satu email berikut untuk login langsung (tanpa password):
          </p>
          <div className="mt-2 space-y-1 text-[11px] font-semibold text-stone-700">
            {defaultCredentials.map(cred => (
              <div key={cred.email} className="flex justify-between items-center bg-white border border-stone-150 p-1.5 rounded-lg">
                <span>{cred.label}:</span>
                <button
                  type="button"
                  onClick={() => setEmail(cred.email)}
                  className="font-mono text-amber-800 hover:underline text-[10px]"
                  title="Klik untuk menyalin ke input"
                >
                  {cred.email}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <AuthProvider>
      <DashboardApp />
    </AuthProvider>
  );
}

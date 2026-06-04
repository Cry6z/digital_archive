"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { db, UserProfile } from "../lib/db";

interface AuthContextType {
  currentUser: UserProfile | null;
  loading: boolean;
  login: (email: string) => Promise<{ success: boolean; message: string }>;
  register: (fullName: string, email: string, phone: string, role: UserProfile["role"]) => Promise<{ success: boolean; otpSent: boolean; message: string }>;
  verifyOtp: (email: string, otp: string) => Promise<{ success: boolean; message: string }>;
  logout: () => void;
  switchRole: (role: UserProfile["role"]) => void;
  refreshUser: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [pendingOtps, setPendingOtps] = useState<Record<string, { otp: string; data: Omit<UserProfile, "id" | "is_approved" | "approved_by" | "approved_at" | "created_at"> }>>({});

  useEffect(() => {
    // Check if user is logged in
    const storedUser = localStorage.getItem("sawohan_current_user");
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser) as UserProfile;
        // Refresh from database to ensure approval status is correct
        const profiles = db.getProfiles();
        const freshUser = profiles.find(p => p.id === user.id);
        if (freshUser && freshUser.is_approved) {
          setCurrentUser(freshUser);
        } else {
          localStorage.removeItem("sawohan_current_user");
        }
      } catch (e) {
        console.error(e);
      }
    }
    setLoading(false);
  }, []);

  const login = async (email: string): Promise<{ success: boolean; message: string }> => {
    const profiles = db.getProfiles();
    const user = profiles.find(p => p.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      return { success: false, message: "Email tidak terdaftar di sistem Desa Sawohan." };
    }

    if (!user.is_approved) {
      return { 
        success: false, 
        message: "Akun Anda terdaftar tetapi belum disetujui oleh Admin. Silakan hubungi Admin Desa untuk mengaktifkan akun Anda." 
      };
    }

    setCurrentUser(user);
    localStorage.setItem("sawohan_current_user", JSON.stringify(user));

    // Write audit log
    db.writeLog(
      user.id,
      user.full_name,
      user.role,
      "login",
      "user",
      user.id,
      `User ${user.full_name} berhasil masuk ke sistem dengan peran ${user.role.toUpperCase()}.`
    );

    return { success: true, message: "Login berhasil!" };
  };

  const register = async (
    fullName: string,
    email: string,
    phone: string,
    role: UserProfile["role"]
  ): Promise<{ success: boolean; otpSent: boolean; message: string }> => {
    // Domain validation
    const validDomains = ["sawohan.desa.id", "desa.mail.go.id"];
    const emailParts = email.split("@");
    if (emailParts.length !== 2 || !validDomains.includes(emailParts[1].toLowerCase())) {
      return { 
        success: false, 
        otpSent: false, 
        message: "Registrasi ditolak. Harus menggunakan email resmi instansi Desa Sawohan (*@sawohan.desa.id) atau domain resmi desa.mail.go.id." 
      };
    }

    // Check duplicate
    const profiles = db.getProfiles();
    if (profiles.some(p => p.email.toLowerCase() === email.toLowerCase())) {
      return { success: false, otpSent: false, message: "Email sudah terdaftar." };
    }

    // Simulate OTP sending
    const mockOtp = String(Math.floor(100000 + Math.random() * 900000));
    console.log(`[SIMULASI OTP] Kode verifikasi untuk ${email} adalah: ${mockOtp}`);
    
    // Save to pending list
    setPendingOtps(prev => ({
      ...prev,
      [email.toLowerCase()]: {
        otp: mockOtp,
        data: {
          full_name: fullName,
          email,
          phone,
          role,
        }
      }
    }));

    // Alert simulation in UI
    alert(`[MOCK OTP SERVICE] Kode OTP Anda: ${mockOtp}\n(Gunakan kode ini untuk memverifikasi pendaftaran Anda)`);

    return { 
      success: true, 
      otpSent: true, 
      message: `Kode OTP verifikasi telah dikirimkan ke ${email}.` 
    };
  };

  const verifyOtp = async (email: string, otp: string): Promise<{ success: boolean; message: string }> => {
    const pending = pendingOtps[email.toLowerCase()];
    if (!pending) {
      return { success: false, message: "Tidak ada registrasi tertunda untuk email ini." };
    }

    if (pending.otp !== otp) {
      return { success: false, message: "Kode OTP salah. Silakan coba lagi." };
    }

    // Save user profile as PENDING approval
    const newUserId = "user-" + Math.random().toString(36).substr(2, 9);
    const newProfile: UserProfile = {
      id: newUserId,
      full_name: pending.data.full_name,
      role: pending.data.role,
      email: pending.data.email,
      phone: pending.data.phone,
      is_approved: false, // Must be approved by Admin
      approved_by: null,
      approved_at: null,
      created_at: new Date().toISOString(),
    };

    db.updateProfile(newProfile);

    // Write registration log
    db.writeLog(
      newUserId,
      newProfile.full_name,
      newProfile.role,
      "register",
      "user",
      newUserId,
      `Mendaftarkan akun baru (${newProfile.full_name}) - Menunggu persetujuan Admin.`
    );

    // Clean up
    setPendingOtps(prev => {
      const updated = { ...prev };
      delete updated[email.toLowerCase()];
      return updated;
    });

    return { 
      success: true, 
      message: "Akun berhasil didaftarkan dan diverifikasi! Silakan hubungi Admin Desa untuk menyetujui akun Anda sebelum Anda dapat login." 
    };
  };

  const logout = () => {
    if (currentUser) {
      db.writeLog(
        currentUser.id,
        currentUser.full_name,
        currentUser.role,
        "login", // logout is logged in auth logs
        "user",
        currentUser.id,
        `User ${currentUser.full_name} keluar dari sistem.`
      );
    }
    setCurrentUser(null);
    localStorage.removeItem("sawohan_current_user");
  };

  const switchRole = (role: UserProfile["role"]) => {
    const profiles = db.getProfiles();
    const user = profiles.find(p => p.role === role && p.is_approved);
    if (user) {
      setCurrentUser(user);
      localStorage.setItem("sawohan_current_user", JSON.stringify(user));
      db.writeLog(
        user.id,
        user.full_name,
        user.role,
        "login",
        "system",
        user.id,
        `Demo mode: Berpindah peran menjadi ${role.toUpperCase()} (${user.full_name}).`
      );
    }
  };

  const refreshUser = () => {
    if (currentUser) {
      const profiles = db.getProfiles();
      const freshUser = profiles.find(p => p.id === currentUser.id);
      if (freshUser) {
        setCurrentUser(freshUser);
        localStorage.setItem("sawohan_current_user", JSON.stringify(freshUser));
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        loading,
        login,
        register,
        verifyOtp,
        logout,
        switchRole,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

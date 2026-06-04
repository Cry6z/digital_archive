import { CLASSIFICATION_CODES } from "./classification";

export interface Document {
  id: string;
  archive_number: string;
  classification_code: string;
  title: string;
  description: string;
  category: string;
  document_date: string;
  creator_name: string;
  related_parties: string;
  file_url: string;
  file_name: string;
  file_size: number;
  google_drive_file_id: string;
  qr_code_data: string;
  uploaded_by: string;
  created_at: string;
  updated_at: string;
  is_deleted: boolean;
  deleted_at: string | null;
}

export interface UserProfile {
  id: string;
  full_name: string;
  role: "admin" | "kepala_desa" | "staff_desa";
  email: string;
  phone: string;
  is_approved: boolean;
  approved_by: string | null;
  approved_at: string | null;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  user_id: string;
  user_name: string;
  user_role: string;
  action: "create" | "update" | "delete" | "restore" | "delete_permanent" | "login" | "register" | "approve_user" | "sync_drive";
  entity_type: "document" | "user" | "system";
  entity_id: string | null;
  details: string;
  created_at: string;
}

const STORAGE_KEYS = {
  DOCUMENTS: "sawohan_arsip_documents",
  PROFILES: "sawohan_arsip_profiles",
  LOGS: "sawohan_arsip_logs",
};

// Seed Data
const initialProfiles: UserProfile[] = [
  {
    id: "user-admin-1",
    full_name: "Budi Santoso, S.Sos",
    role: "admin",
    email: "admin@sawohan.desa.id",
    phone: "081234567890",
    is_approved: true,
    approved_by: null,
    approved_at: null,
    created_at: "2025-01-01T08:00:00Z",
  },
  {
    id: "user-kades-1",
    full_name: "H. Achmad Fauzi, S.E.",
    role: "kepala_desa",
    email: "kades@sawohan.desa.id",
    phone: "081234567891",
    is_approved: true,
    approved_by: null,
    approved_at: null,
    created_at: "2025-01-01T08:30:00Z",
  },
  {
    id: "user-staff-1",
    full_name: "Siti Rahmawati",
    role: "staff_desa",
    email: "staff@sawohan.desa.id",
    phone: "081234567892",
    is_approved: true,
    approved_by: "user-admin-1",
    approved_at: "2025-01-02T09:00:00Z",
    created_at: "2025-01-02T08:00:00Z",
  },
  {
    id: "user-staff-2",
    full_name: "Dwi Wahyuni",
    role: "staff_desa",
    email: "dwi.wahyuni@sawohan.desa.id",
    phone: "081234567893",
    is_approved: false,
    approved_by: null,
    approved_at: null,
    created_at: "2026-06-03T10:15:00Z",
  },
];

const initialDocuments = (profiles: UserProfile[]): Document[] => [
  {
    id: "doc-1",
    archive_number: "050.12/001/2025",
    classification_code: "050.12",
    title: "SK Penetapan Kader Posyandu Lansia Desa Sawohan Tahun 2025",
    description: "Surat Keputusan Kepala Desa Sawohan tentang struktur kepengurusan dan penetapan kader kesehatan Posyandu Lansia untuk wilayah Dusun Sawohan Barat dan Timur.",
    category: "Pembangunan",
    document_date: "2025-01-10",
    creator_name: "H. Achmad Fauzi, S.E.",
    related_parties: "Kader Kesehatan, Kepala Dusun Sawohan",
    file_url: "#",
    file_name: "SK_Kader_Posyandu_Lansia_2025.pdf",
    file_size: 2450000, // 2.45 MB
    google_drive_file_id: "gdrive-1abc123xyz",
    qr_code_data: "No: 050.12/001/2025 | Judul: SK Penetapan Kader Posyandu Lansia Desa Sawohan | Tanggal: 2025-01-10 | Desa Sawohan",
    uploaded_by: "user-staff-1",
    created_at: "2025-01-11T09:30:00Z",
    updated_at: "2025-01-11T09:30:00Z",
    is_deleted: false,
    deleted_at: null,
  },
  {
    id: "doc-2",
    archive_number: "910/001/2026",
    classification_code: "910",
    title: "Anggaran Rencana Kerja APBDes Semester I Tahun 2026",
    description: "Dokumen Rencana Anggaran Pendapatan dan Belanja Desa Sawohan untuk program pembangunan jalan paving, drainase, dan operasional kantor desa semester pertama.",
    category: "Keuangan",
    document_date: "2026-01-05",
    creator_name: "Siti Rahmawati",
    related_parties: "Pemerintah Desa, BPD Sawohan",
    file_url: "#",
    file_name: "APBDes_Semester_I_2026_Final.xlsx",
    file_size: 4890000, // 4.89 MB
    google_drive_file_id: "gdrive-2def456uvw",
    qr_code_data: "No: 910/001/2026 | Judul: Anggaran Rencana Kerja APBDes Semester I | Tanggal: 2026-01-05 | Desa Sawohan",
    uploaded_by: "user-staff-1",
    created_at: "2026-01-06T10:15:00Z",
    updated_at: "2026-01-06T10:15:00Z",
    is_deleted: false,
    deleted_at: null,
  },
  {
    id: "doc-3",
    archive_number: "130/001/2025",
    classification_code: "130",
    title: "Peraturan Desa No 3 Tahun 2025 tentang Ketertiban Usaha Tambak Bandeng",
    description: "Peraturan Desa yang mengatur tata tertib saluran irigasi tambak, perizinan, dan batas zonasi perikanan bandeng/udang di Desa Sawohan, Buduran, Sidoarjo.",
    category: "Pemerintahan",
    document_date: "2025-08-14",
    creator_name: "H. Achmad Fauzi, S.E.",
    related_parties: "Kelompok Pembudidaya Ikan (Pokdakan), BPD Desa Sawohan",
    file_url: "#",
    file_name: "Perdes_Usaha_Tambak_Bandeng_2025.pdf",
    file_size: 5120000, // 5.12 MB
    google_drive_file_id: "gdrive-3ghi789rst",
    qr_code_data: "No: 130/001/2025 | Judul: Perdes No 3 2025 Ketertiban Usaha Tambak Bandeng | Tanggal: 2025-08-14 | Desa Sawohan",
    uploaded_by: "user-admin-1",
    created_at: "2025-08-15T11:00:00Z",
    updated_at: "2025-08-15T11:00:00Z",
    is_deleted: false,
    deleted_at: null,
  },
  {
    id: "doc-4",
    archive_number: "090/001/2026",
    classification_code: "090",
    title: "SPPD Perjalanan Dinas Koordinasi Evaluasi BUMDes ke Sidoarjo",
    description: "Surat Perintah Perjalanan Dinas (SPPD) Staff Pemberdayaan untuk koordinasi berkala ke Dinas Pemberdayaan Masyarakat dan Desa (DPMD) Kabupaten Sidoarjo.",
    category: "Pemerintahan",
    document_date: "2026-03-12",
    creator_name: "Budi Santoso, S.Sos",
    related_parties: "DPMD Kabupaten Sidoarjo, Staff Pemberdayaan Desa",
    file_url: "#",
    file_name: "SPPD_Koordinasi_BUMDes_Maret_2026.docx",
    file_size: 1024000, // 1.02 MB
    google_drive_file_id: "gdrive-4jkl012qwe",
    qr_code_data: "No: 090/001/2026 | Judul: SPPD Perjalanan Dinas Koordinasi Evaluasi BUMDes | Tanggal: 2026-03-12 | Desa Sawohan",
    uploaded_by: "user-staff-1",
    created_at: "2026-03-12T08:00:00Z",
    updated_at: "2026-03-12T08:00:00Z",
    is_deleted: false,
    deleted_at: null,
  },
  {
    id: "doc-5",
    archive_number: "440/001/2025",
    classification_code: "440",
    title: "Daftar Penerima Bantuan Langsung Tunai (BLT) DD Bulan Desember 2025",
    description: "Berkas rekapan KPM (Keluarga Penerima Manfaat) penerima Bantuan Langsung Tunai Dana Desa (BLT DD) periode bulan Desember tahun anggaran 2025.",
    category: "Kesejahteraan",
    document_date: "2025-12-01",
    creator_name: "Siti Rahmawati",
    related_parties: "Penerima BLT Desa Sawohan, Kasi Pelayanan",
    file_url: "#",
    file_name: "Daftar_Penerima_BLT_Desember_2025.xlsx",
    file_size: 1540000,
    google_drive_file_id: "gdrive-5mno345asd",
    qr_code_data: "No: 440/001/2025 | Judul: Daftar Penerima BLT DD Desember 2025 | Tanggal: 2025-12-01 | Desa Sawohan",
    uploaded_by: "user-staff-1",
    created_at: "2025-12-02T14:30:00Z",
    updated_at: "2025-12-02T14:30:00Z",
    is_deleted: true,
    deleted_at: "2026-01-05T09:00:00Z",
  }
];

const initialLogs: ActivityLog[] = [
  {
    id: "log-1",
    user_id: "user-admin-1",
    user_name: "Budi Santoso, S.Sos",
    user_role: "admin",
    action: "login",
    entity_type: "user",
    entity_id: "user-admin-1",
    details: "Melakukan login ke sistem sebagai Admin Desa.",
    created_at: "2026-06-04T07:30:00Z",
  },
  {
    id: "log-2",
    user_id: "user-staff-1",
    user_name: "Siti Rahmawati",
    user_role: "staff_desa",
    action: "create",
    entity_type: "document",
    entity_id: "doc-2",
    details: "Mengunggah dokumen arsip baru dengan No: 910/001/2026.",
    created_at: "2026-01-06T10:15:00Z",
  },
  {
    id: "log-3",
    user_id: "user-admin-1",
    user_name: "Budi Santoso, S.Sos",
    user_role: "admin",
    action: "delete",
    entity_type: "document",
    entity_id: "doc-5",
    details: "Memindahkan dokumen No: 440/001/2025 ke Tempat Sampah (Soft Delete).",
    created_at: "2026-01-05T09:00:00Z",
  },
  {
    id: "log-4",
    user_id: "user-staff-2",
    user_name: "Dwi Wahyuni",
    user_role: "staff_desa",
    action: "register",
    entity_type: "user",
    entity_id: "user-staff-2",
    details: "Mendaftar akun staff baru dengan email dwi.wahyuni@sawohan.desa.id.",
    created_at: "2026-06-03T10:15:00Z",
  }
];

// Helper to check if running in browser
const isBrowser = typeof window !== "undefined";

// Init LocalStorage if not exists
export function initDB() {
  if (!isBrowser) return;

  if (!localStorage.getItem(STORAGE_KEYS.PROFILES)) {
    localStorage.setItem(STORAGE_KEYS.PROFILES, JSON.stringify(initialProfiles));
  }

  if (!localStorage.getItem(STORAGE_KEYS.DOCUMENTS)) {
    localStorage.setItem(STORAGE_KEYS.DOCUMENTS, JSON.stringify(initialDocuments(initialProfiles)));
  }

  if (!localStorage.getItem(STORAGE_KEYS.LOGS)) {
    localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(initialLogs));
  }
}

// Ensure DB is initialized
if (isBrowser) {
  initDB();
}

function getStoredData<T>(key: string): T[] {
  if (!isBrowser) return [];
  const data = localStorage.getItem(key);
  return data ? JSON.stringify(data).startsWith("[") || data.startsWith("[") ? JSON.parse(data) : [] : [];
}

function setStoredData<T>(key: string, data: T[]) {
  if (!isBrowser) return;
  localStorage.setItem(key, JSON.stringify(data));
}

// User Profiles API
export const db = {
  // Profiles
  getProfiles(): UserProfile[] {
    return getStoredData<UserProfile>(STORAGE_KEYS.PROFILES);
  },

  updateProfile(profile: UserProfile) {
    const profiles = this.getProfiles();
    const index = profiles.findIndex(p => p.id === profile.id);
    if (index !== -1) {
      profiles[index] = profile;
      setStoredData(STORAGE_KEYS.PROFILES, profiles);
    } else {
      profiles.push(profile);
      setStoredData(STORAGE_KEYS.PROFILES, profiles);
    }
  },

  approveUser(userId: string, adminId: string): UserProfile | null {
    const profiles = this.getProfiles();
    const profileIndex = profiles.findIndex(p => p.id === userId);
    if (profileIndex === -1) return null;

    const admin = profiles.find(p => p.id === adminId);
    profiles[profileIndex].is_approved = true;
    profiles[profileIndex].approved_by = adminId;
    profiles[profileIndex].approved_at = new Date().toISOString();
    
    setStoredData(STORAGE_KEYS.PROFILES, profiles);

    this.writeLog(
      adminId,
      admin?.full_name || "Admin",
      admin?.role || "admin",
      "approve_user",
      "user",
      userId,
      `Menyetujui pendaftaran akun untuk user ${profiles[profileIndex].full_name} (${profiles[profileIndex].email}).`
    );

    return profiles[profileIndex];
  },

  rejectUser(userId: string, adminId: string): boolean {
    const profiles = this.getProfiles();
    const userIndex = profiles.findIndex(p => p.id === userId);
    if (userIndex === -1) return false;
    
    const user = profiles[userIndex];
    const admin = profiles.find(p => p.id === adminId);
    profiles.splice(userIndex, 1);
    setStoredData(STORAGE_KEYS.PROFILES, profiles);

    this.writeLog(
      adminId,
      admin?.full_name || "Admin",
      admin?.role || "admin",
      "delete_permanent",
      "user",
      userId,
      `Menolak pendaftaran akun dan menghapus data user ${user.full_name} (${user.email}).`
    );

    return true;
  },

  // Documents
  getDocuments(includeDeleted = false): Document[] {
    const docs = getStoredData<Document>(STORAGE_KEYS.DOCUMENTS);
    return includeDeleted ? docs : docs.filter(d => !d.is_deleted);
  },

  getDeletedDocuments(): Document[] {
    const docs = getStoredData<Document>(STORAGE_KEYS.DOCUMENTS);
    return docs.filter(d => d.is_deleted);
  },

  // Auto increment sequence helper
  getNextSequence(classificationCode: string, year: string): string {
    const docs = getStoredData<Document>(STORAGE_KEYS.DOCUMENTS);
    
    // Filter all documents with matching classification and year
    const matchingDocs = docs.filter(d => {
      // Matches the code exactly and the year
      const docYear = d.document_date ? d.document_date.substring(0, 4) : year;
      return d.classification_code === classificationCode && docYear === year;
    });

    let maxSeq = 0;
    matchingDocs.forEach(d => {
      // archive_number format: [CODE]/[SEQ]/[YEAR]
      const parts = d.archive_number.split("/");
      if (parts.length >= 2) {
        const seqNum = parseInt(parts[1], 10);
        if (!isNaN(seqNum) && seqNum > maxSeq) {
          maxSeq = seqNum;
        }
      }
    });

    const nextSeq = maxSeq + 1;
    return String(nextSeq).padStart(3, "0");
  },

  createDocument(
    doc: Omit<Document, "id" | "archive_number" | "google_drive_file_id" | "qr_code_data" | "created_at" | "updated_at" | "is_deleted" | "deleted_at">,
    userId: string
  ): Document {
    const docs = this.getDocuments(true);
    const profiles = this.getProfiles();
    const user = profiles.find(p => p.id === userId);

    const docYear = doc.document_date ? doc.document_date.substring(0, 4) : new Date().getFullYear().toString();
    const seqStr = this.getNextSequence(doc.classification_code, docYear);
    const archiveNumber = `${doc.classification_code}/${seqStr}/${docYear}`;
    
    const docId = "doc-" + Math.random().toString(36).substr(2, 9);
    const qrCodeData = `No: ${archiveNumber} | Judul: ${doc.title} | Tanggal: ${doc.document_date} | Desa Sawohan`;
    const googleDriveFileId = "gdrive-" + Math.random().toString(36).substr(2, 12);

    const newDoc: Document = {
      ...doc,
      id: docId,
      archive_number: archiveNumber,
      google_drive_file_id: googleDriveFileId,
      qr_code_data: qrCodeData,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      is_deleted: false,
      deleted_at: null,
    };

    docs.push(newDoc);
    setStoredData(STORAGE_KEYS.DOCUMENTS, docs);

    this.writeLog(
      userId,
      user?.full_name || "Staff",
      user?.role || "staff_desa",
      "create",
      "document",
      docId,
      `Mengunggah dokumen arsip baru "${doc.title}" dengan No: ${archiveNumber} (Kategori: ${doc.category}).`
    );

    // Simulate Google Drive Sync
    this.writeLog(
      "system",
      "Sistem Sinkronisasi",
      "admin",
      "sync_drive",
      "document",
      docId,
      `Google Drive: Cadangan otomatis dibuat di Arsip Desa Sawohan/${docYear}/${doc.category}/${newDoc.file_name} (ID: ${googleDriveFileId}).`
    );

    return newDoc;
  },

  updateDocument(
    id: string,
    updatedFields: Partial<Omit<Document, "id" | "archive_number" | "qr_code_data" | "created_at" | "updated_at" | "is_deleted" | "deleted_at">>,
    userId: string
  ): Document | null {
    const docs = this.getDocuments(true);
    const docIndex = docs.findIndex(d => d.id === id);
    if (docIndex === -1) return null;

    const profiles = this.getProfiles();
    const user = profiles.find(p => p.id === userId);
    const oldDoc = docs[docIndex];

    // If classification code or document date changed, update archive number
    let archiveNumber = oldDoc.archive_number;
    const dateChanged = updatedFields.document_date && updatedFields.document_date !== oldDoc.document_date;
    const codeChanged = updatedFields.classification_code && updatedFields.classification_code !== oldDoc.classification_code;

    if (codeChanged || dateChanged) {
      const code = updatedFields.classification_code || oldDoc.classification_code;
      const date = updatedFields.document_date || oldDoc.document_date;
      const docYear = date ? date.substring(0, 4) : new Date().getFullYear().toString();
      const seqStr = this.getNextSequence(code, docYear);
      archiveNumber = `${code}/${seqStr}/${docYear}`;
    }

    const updatedDoc: Document = {
      ...oldDoc,
      ...updatedFields,
      archive_number: archiveNumber,
      qr_code_data: `No: ${archiveNumber} | Judul: ${updatedFields.title || oldDoc.title} | Tanggal: ${updatedFields.document_date || oldDoc.document_date} | Desa Sawohan`,
      updated_at: new Date().toISOString(),
    };

    docs[docIndex] = updatedDoc;
    setStoredData(STORAGE_KEYS.DOCUMENTS, docs);

    this.writeLog(
      userId,
      user?.full_name || "Staff",
      user?.role || "staff_desa",
      "update",
      "document",
      id,
      `Memperbarui metadata dokumen No: ${archiveNumber} ("${updatedDoc.title}").`
    );

    return updatedDoc;
  },

  deleteDocument(id: string, userId: string): boolean {
    const docs = this.getDocuments(true);
    const docIndex = docs.findIndex(d => d.id === id);
    if (docIndex === -1) return false;

    const profiles = this.getProfiles();
    const user = profiles.find(p => p.id === userId);
    const doc = docs[docIndex];

    docs[docIndex].is_deleted = true;
    docs[docIndex].deleted_at = new Date().toISOString();
    
    setStoredData(STORAGE_KEYS.DOCUMENTS, docs);

    this.writeLog(
      userId,
      user?.full_name || "User",
      user?.role || "staff_desa",
      "delete",
      "document",
      id,
      `Memindahkan dokumen No: ${doc.archive_number} ("${doc.title}") ke Tempat Sampah.`
    );

    return true;
  },

  restoreDocument(id: string, userId: string): boolean {
    const docs = this.getDocuments(true);
    const docIndex = docs.findIndex(d => d.id === id);
    if (docIndex === -1) return false;

    const profiles = this.getProfiles();
    const user = profiles.find(p => p.id === userId);
    const doc = docs[docIndex];

    docs[docIndex].is_deleted = false;
    docs[docIndex].deleted_at = null;
    
    setStoredData(STORAGE_KEYS.DOCUMENTS, docs);

    this.writeLog(
      userId,
      user?.full_name || "Admin",
      user?.role || "admin",
      "restore",
      "document",
      id,
      `Memulihkan dokumen No: ${doc.archive_number} ("${doc.title}") dari Tempat Sampah ke status aktif.`
    );

    return true;
  },

  permanentlyDeleteDocument(id: string, userId: string): boolean {
    const docs = this.getDocuments(true);
    const docIndex = docs.findIndex(d => d.id === id);
    if (docIndex === -1) return false;

    const profiles = this.getProfiles();
    const user = profiles.find(p => p.id === userId);
    const doc = docs[docIndex];

    docs.splice(docIndex, 1);
    setStoredData(STORAGE_KEYS.DOCUMENTS, docs);

    this.writeLog(
      userId,
      user?.full_name || "Admin",
      user?.role || "admin",
      "delete_permanent",
      "document",
      id,
      `Menghapus dokumen No: ${doc.archive_number} ("${doc.title}") secara permanen dari server.`
    );

    return true;
  },

  // Import mass upload support
  bulkImportDocuments(importedDocs: Array<Omit<Document, "id" | "archive_number" | "google_drive_file_id" | "qr_code_data" | "created_at" | "updated_at" | "is_deleted" | "deleted_at">>, userId: string): number {
    const profiles = this.getProfiles();
    const user = profiles.find(p => p.id === userId);
    let count = 0;

    importedDocs.forEach(doc => {
      this.createDocument(doc, userId);
      count++;
    });

    this.writeLog(
      userId,
      user?.full_name || "User",
      user?.role || "admin",
      "create",
      "system",
      null,
      `Melakukan impor massal ${count} berkas arsip dari dokumen Excel.`
    );

    return count;
  },

  // Logs
  getActivityLogs(): ActivityLog[] {
    const logs = getStoredData<ActivityLog>(STORAGE_KEYS.LOGS);
    return logs.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  writeLog(
    userId: string,
    userName: string,
    userRole: string,
    action: ActivityLog["action"],
    entityType: ActivityLog["entity_type"],
    entityId: string | null,
    details: string
  ): ActivityLog {
    const logs = this.getActivityLogs();
    const newLog: ActivityLog = {
      id: "log-" + Math.random().toString(36).substr(2, 9),
      user_id: userId,
      user_name: userName,
      user_role: userRole,
      action,
      entity_type: entityType,
      entity_id: entityId,
      details,
      created_at: new Date().toISOString(),
    };

    logs.unshift(newLog);
    setStoredData(STORAGE_KEYS.LOGS, logs);
    return newLog;
  },

  // Google Drive simulation status
  getGoogleDriveStatus() {
    const docs = this.getDocuments(true);
    const syncedDocs = docs.filter(d => d.google_drive_file_id);
    const totalDocs = docs.length;

    return {
      connected: true,
      rootFolder: "Arsip Desa Sawohan",
      totalSynced: syncedDocs.length,
      totalFiles: totalDocs,
      syncPercentage: totalDocs > 0 ? Math.round((syncedDocs.length / totalDocs) * 100) : 100,
    };
  }
};

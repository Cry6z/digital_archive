export interface ClassificationCode {
  code: string;
  name: string;
  category: string;
}

export const CLASSIFICATION_CODES: ClassificationCode[] = [
  // Pemerintahan
  { code: "100", name: "Pemerintahan Umum", category: "Pemerintahan" },
  { code: "110", name: "Hubungan Antar Lembaga / Organisasi", category: "Pemerintahan" },
  { code: "120", name: "Kepegawaian & Aparatur", category: "Pemerintahan" },
  { code: "130", name: "Peraturan Hukum, Perdes, & SK Kades", category: "Pemerintahan" },
  { code: "140", name: "Administrasi Pemerintahan Desa", category: "Pemerintahan" },
  { code: "141", name: "Pamong & Kepala Desa", category: "Pemerintahan" },
  { code: "142", name: "Musyawarah Desa (Musdes)", category: "Pemerintahan" },
  { code: "143", name: "Aset & Kekayaan Desa", category: "Pemerintahan" },
  { code: "144", name: "Lembaga Kemasyarakatan Desa (BPD, RT, RW, PKK)", category: "Pemerintahan" },
  
  // Perencanaan & Pembangunan
  { code: "050", name: "Perencanaan Pembangunan Desa", category: "Pembangunan" },
  { code: "050.12", name: "Surat Keputusan (SK) Perencanaan", category: "Pembangunan" },
  { code: "050.13", name: "Rencana Pembangunan Jangka Menengah Desa (RPJMDes)", category: "Pembangunan" },
  { code: "050.14", name: "Rencana Kerja Pemerintah Desa (RKPDes)", category: "Pembangunan" },
  { code: "600", name: "Pekerjaan Umum, Irigasi & Pembangunan Fisik", category: "Pembangunan" },
  { code: "620", name: "Pembangunan Jalan & Jembatan Desa", category: "Pembangunan" },
  { code: "640", name: "Tata Ruang & Perumahan Rakyat", category: "Pembangunan" },

  // Keuangan
  { code: "900", name: "Pengelolaan Keuangan Desa", category: "Keuangan" },
  { code: "910", name: "Anggaran Pendapatan dan Belanja Desa (APBDes)", category: "Keuangan" },
  { code: "920", name: "Perbendaharaan & Surat Pertanggungjawaban (SPJ)", category: "Keuangan" },
  { code: "930", name: "Kas Umum Desa & Pajak", category: "Keuangan" },
  { code: "940", name: "Pembukuan & Laporan Realisasi Keuangan", category: "Keuangan" },

  // Kesejahteraan Rakyat (Sosial & Kependudukan)
  { code: "400", name: "Kesejahteraan Rakyat", category: "Kesejahteraan" },
  { code: "410", name: "Pendidikan & Beasiswa", category: "Kesejahteraan" },
  { code: "420", name: "Kebudayaan, Pariwisata & Kesenian Daerah", category: "Kesejahteraan" },
  { code: "430", name: "Kesehatan Masyarakat, Posyandu, & KB", category: "Kesejahteraan" },
  { code: "440", name: "Bantuan Sosial & Bantuan Langsung Tunai (BLT)", category: "Kesejahteraan" },
  { code: "450", name: "Urusan Keagamaan, Masjid & Rumah Ibadah", category: "Kesejahteraan" },
  { code: "460", name: "Kependudukan & Pencatatan Sipil (KK/KTP/Akta)", category: "Kesejahteraan" },

  // Keamanan & Ketertiban
  { code: "300", name: "Keamanan, Ketertiban & Linmas", category: "Keamanan" },
  { code: "330", name: "Pertahanan Sipil / Ketahanan Desa", category: "Keamanan" },
  { code: "350", name: "Penanggulangan Kebencanaan & Tanggap Darurat", category: "Keamanan" },

  // Perekonomian & SDA
  { code: "500", name: "Perekonomian & Pemberdayaan Usaha Desa (BUMDes)", category: "Perekonomian" },
  { code: "510", name: "Koperasi, Pasar Desa & UMKM", category: "Perekonomian" },
  { code: "520", name: "Pertanian, Perikanan Tambak & Peternakan", category: "Perekonomian" }
];

export function getCategoryByCode(code: string): string {
  const found = CLASSIFICATION_CODES.find(c => c.code === code || code.startsWith(c.code + "."));
  return found ? found.category : "Umum";
}

export function getClassificationName(code: string): string {
  const found = CLASSIFICATION_CODES.find(c => c.code === code);
  return found ? found.name : "Klasifikasi Tidak Dikenal";
}

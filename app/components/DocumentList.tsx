"use client";

import React, { useEffect, useState, useRef } from "react";
import { db, Document } from "../lib/db";
import { CLASSIFICATION_CODES } from "../lib/classification";
import { useAuth } from "../context/AuthContext";
import DocumentForm from "./DocumentForm";
import ExcelWizard from "./ExcelWizard";
import { exportDocumentsToExcel } from "../lib/excel";
import { 
  Search, 
  Filter, 
  QrCode, 
  Download, 
  Edit3, 
  Trash2, 
  Plus, 
  FileSpreadsheet, 
  Calendar, 
  FileText,
  Printer,
  ChevronDown,
  Info,
  Layers,
  User,
  X
} from "lucide-react";

interface DocumentListProps {
  isUploadModalOpen: boolean;
  setIsUploadModalOpen: (open: boolean) => void;
}

export default function DocumentList({ isUploadModalOpen, setIsUploadModalOpen }: DocumentListProps) {
  const { currentUser } = useAuth();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<Document | null>(null);
  const [isEdit, setIsEdit] = useState(false);

  // Search & Filter state
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [codeFilter, setCodeFilter] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [onlyMine, setOnlyMine] = useState(false);

  // Modal states
  const [qrModalDoc, setQrModalDoc] = useState<Document | null>(null);
  const [isExcelWizardOpen, setIsExcelWizardOpen] = useState(false);
  const [metadataModalDoc, setMetadataModalDoc] = useState<Document | null>(null);

  // Print ref for QR code
  const printRef = useRef<HTMLDivElement>(null);

  const categories = ["Pemerintahan", "Keuangan", "Kesejahteraan", "Pembangunan", "Keamanan", "Perekonomian", "Umum"];

  useEffect(() => {
    loadDocuments();
  }, [onlyMine]);

  const loadDocuments = () => {
    let docs = db.getDocuments();
    
    if (onlyMine && currentUser) {
      docs = docs.filter(d => d.uploaded_by === currentUser.id);
    }
    
    setDocuments(docs);
  };

  const handleSaveSuccess = () => {
    loadDocuments();
    setSelectedDoc(null);
    setIsEdit(false);
  };

  const handleDelete = (id: string, title: string) => {
    if (!currentUser) return;
    if (confirm(`Apakah Anda yakin ingin menghapus dokumen "${title}"? Dokumen akan dipindahkan ke Tempat Sampah.`)) {
      db.deleteDocument(id, currentUser.id);
      loadDocuments();
    }
  };

  const handleExport = () => {
    exportDocumentsToExcel(filteredDocs, "Arsip_Desa_Sawohan_Filtered.xlsx");
  };

  const handlePrintQR = () => {
    const printContent = printRef.current?.innerHTML;
    const windowUrl = "about:blank";
    const uniqueName = new Date().getTime();
    const windowName = "PrintWindow_" + uniqueName;
    
    const printWindow = window.open(windowUrl, windowName, "left=50000,top=50000,width=0,height=0");
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Cetak QR Code - Desa Sawohan</title>
            <style>
              body {
                font-family: Arial, sans-serif;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                padding: 40px;
                text-align: center;
              }
              .qr-box {
                border: 2px solid #3E2723;
                padding: 20px;
                border-radius: 12px;
                background: #FAF8F5;
                max-width: 320px;
              }
              .title {
                font-size: 14px;
                font-weight: bold;
                color: #3E2723;
                margin-top: 10px;
              }
              .meta {
                font-size: 10px;
                color: #666;
                margin-top: 5px;
                font-family: monospace;
              }
              .badge {
                font-size: 9px;
                background: #8D6E63;
                color: white;
                padding: 3px 8px;
                border-radius: 4px;
                font-weight: bold;
                margin-top: 8px;
                display: inline-block;
              }
            </style>
          </head>
          <body>
            <div class="qr-box">
              <h2>ARSIP DIGITAL DESA SAWOHAN</h2>
              <p style="font-size: 11px; margin-top:-10px; color:#555;">Kec. Buduran, Sidoarjo</p>
              ${printContent}
              <div class="title">${qrModalDoc?.title}</div>
              <div class="meta">No: ${qrModalDoc?.archive_number}</div>
              <div class="meta">Tanggal: ${qrModalDoc?.document_date}</div>
              <div class="badge">DOKUMEN SAH DESA</div>
            </div>
            <script>
              window.onload = function() {
                window.print();
                window.close();
              }
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  // Filter logic
  const filteredDocs = documents.filter(doc => {
    // Search filter
    const matchesSearch = 
      doc.title.toLowerCase().includes(search.toLowerCase()) ||
      doc.archive_number.toLowerCase().includes(search.toLowerCase()) ||
      doc.creator_name.toLowerCase().includes(search.toLowerCase()) ||
      (doc.related_parties && doc.related_parties.toLowerCase().includes(search.toLowerCase())) ||
      doc.description.toLowerCase().includes(search.toLowerCase());

    // Category filter
    const matchesCategory = !categoryFilter || doc.category === categoryFilter;

    // Classification Code filter
    const matchesCode = !codeFilter || doc.classification_code === codeFilter;

    // Date range filters
    const matchesStartDate = !startDate || new Date(doc.document_date) >= new Date(startDate);
    const matchesEndDate = !endDate || new Date(doc.document_date) <= new Date(endDate);

    return matchesSearch && matchesCategory && matchesCode && matchesStartDate && matchesEndDate;
  });

  return (
    <div className="space-y-6">
      {/* Action Buttons Top Row */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-xl border border-stone-200 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          {currentUser?.role !== "kepala_desa" && (
            <button
              onClick={() => {
                setSelectedDoc(null);
                setIsEdit(false);
                setIsUploadModalOpen(true);
              }}
              className="flex items-center gap-1.5 rounded-lg bg-amber-800 hover:bg-amber-950 px-4 py-2 text-xs font-bold text-amber-50 shadow-md transition-colors"
            >
              <Plus className="h-4 w-4" />
              Unggah Dokumen
            </button>
          )}

          {currentUser?.role !== "kepala_desa" && (
            <button
              onClick={() => setIsExcelWizardOpen(true)}
              className="flex items-center gap-1.5 rounded-lg border border-stone-250 hover:bg-stone-50 px-3.5 py-2 text-xs font-bold text-stone-700 transition-colors bg-white"
            >
              <FileSpreadsheet className="h-4 w-4 text-emerald-700" />
              Impor Excel
            </button>
          )}

          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 rounded-lg border border-stone-250 hover:bg-stone-50 px-3.5 py-2 text-xs font-bold text-stone-700 transition-colors bg-white"
          >
            <Download className="h-4 w-4 text-stone-500" />
            Ekspor Filtered
          </button>
        </div>

        {/* Toggle my documents (For Staff) */}
        {currentUser?.role === "staff_desa" && (
          <label className="flex items-center gap-2 text-xs font-semibold text-stone-700 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyMine}
              onChange={e => setOnlyMine(e.target.checked)}
              className="rounded border-stone-300 text-amber-800 focus:ring-amber-800 h-4 w-4"
            />
            Hanya Tampilkan Dokumen Saya
          </label>
        )}
      </div>

      {/* Search and Filters Panel */}
      <div className="bg-white rounded-xl border border-stone-200 p-5 shadow-sm space-y-4">
        <h3 className="text-xs font-bold text-stone-500 uppercase tracking-wider flex items-center gap-1.5">
          <Filter className="h-4 w-4 text-amber-700" />
          Pencarian & Penyaringan
        </h3>
        
        {/* Row 1: Search input */}
        <div className="relative">
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Cari judul arsip, nomor, pembuat, deskripsi, atau pihak terkait..."
            className="w-full rounded-lg border border-stone-350 bg-stone-50/50 pl-10 pr-4 py-2.5 text-xs text-stone-800 placeholder-stone-400 focus:border-amber-700 focus:bg-white focus:outline-none"
          />
          <Search className="absolute left-3.5 top-3 h-4.5 w-4.5 text-stone-400" />
        </div>

        {/* Row 2: Category, Code, Date Filters */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Category Filter */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-stone-600">Kategori</label>
            <select
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs text-stone-850 bg-white focus:border-amber-700 focus:outline-none"
            >
              <option value="">Semua Kategori</option>
              {categories.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Classification Code Filter */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-stone-600">Kode Klasifikasi</label>
            <select
              value={codeFilter}
              onChange={e => setCodeFilter(e.target.value)}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs text-stone-850 bg-white focus:border-amber-700 focus:outline-none"
            >
              <option value="">Semua Kode</option>
              {CLASSIFICATION_CODES.map(c => (
                <option key={c.code} value={c.code}>
                  {c.code} - {c.name.substring(0, 30)}...
                </option>
              ))}
            </select>
          </div>

          {/* Date from */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-stone-600">Dari Tanggal</label>
            <div className="relative">
              <input
                type="date"
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
                className="w-full rounded-lg border border-stone-300 pl-3 pr-2 py-2 text-xs text-stone-800 focus:border-amber-700 focus:outline-none"
              />
            </div>
          </div>

          {/* Date to */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-stone-600">Sampai Tanggal</label>
            <div className="relative">
              <input
                type="date"
                value={endDate}
                onChange={e => setEndDate(e.target.value)}
                className="w-full rounded-lg border border-stone-300 pl-3 pr-2 py-2 text-xs text-stone-800 focus:border-amber-700 focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Archive Document Table */}
      <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-stone-50 border-b border-stone-200 text-stone-600 font-bold">
              <tr>
                <th className="px-6 py-3 w-40">Nomor Arsip</th>
                <th className="px-6 py-3">Judul / Kategori</th>
                <th className="px-6 py-3 w-28">Tanggal Dokumen</th>
                <th className="px-6 py-3 w-36">Pembuat / Penandatangan</th>
                <th className="px-6 py-3 w-36 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 bg-white">
              {filteredDocs.length > 0 ? (
                filteredDocs.map(doc => {
                  const canEdit = currentUser && (
                    currentUser.role === "admin" || 
                    (currentUser.role === "staff_desa" && doc.uploaded_by === currentUser.id)
                  );
                  
                  return (
                    <tr key={doc.id} className="hover:bg-amber-50/10 transition-colors">
                      {/* Archive Number */}
                      <td className="px-6 py-4 font-mono font-bold text-amber-950 whitespace-nowrap">
                        {doc.archive_number}
                      </td>

                      {/* Title & Category */}
                      <td className="px-6 py-4">
                        <button 
                          onClick={() => setMetadataModalDoc(doc)}
                          className="font-bold text-stone-900 hover:text-amber-800 text-left hover:underline text-xs"
                        >
                          {doc.title}
                        </button>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="bg-amber-900/10 text-amber-900 px-1.5 py-0.5 rounded text-[9px] font-bold tracking-wider uppercase">
                            {doc.category}
                          </span>
                          <span className="text-[10px] text-stone-400 font-medium font-mono">
                            Ref: {doc.classification_code}
                          </span>
                        </div>
                      </td>

                      {/* Date */}
                      <td className="px-6 py-4 text-stone-600 whitespace-nowrap font-medium">
                        {new Date(doc.document_date).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric"
                        })}
                      </td>

                      {/* Creator */}
                      <td className="px-6 py-4 text-stone-700 truncate max-w-[140px] font-medium">
                        {doc.creator_name}
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1.5">
                          {/* Metadata Info */}
                          <button
                            onClick={() => setMetadataModalDoc(doc)}
                            title="Detail Lengkap"
                            className="p-1.5 rounded text-stone-450 hover:bg-stone-100 hover:text-stone-700"
                          >
                            <Info className="h-4 w-4" />
                          </button>

                          {/* QR Code */}
                          <button
                            onClick={() => setQrModalDoc(doc)}
                            title="Tampilkan QR Code"
                            className="p-1.5 rounded text-amber-900 hover:bg-amber-50 hover:text-amber-950"
                          >
                            <QrCode className="h-4 w-4" />
                          </button>

                          {/* Simulated File Download */}
                          <a
                            href="#"
                            onClick={e => {
                              e.preventDefault();
                              alert(`[MOCK STORAGE SERVICE]\nMengunduh berkas: ${doc.file_name}\nUkuran: ${(doc.file_size / 1024 / 1024).toFixed(2)} MB`);
                            }}
                            title="Unduh Berkas"
                            className="p-1.5 rounded text-stone-450 hover:bg-stone-100 hover:text-stone-700"
                          >
                            <Download className="h-4 w-4" />
                          </a>

                          {/* Edit (RLS Enforced) */}
                          {canEdit ? (
                            <button
                              onClick={() => {
                                setSelectedDoc(doc);
                                setIsEdit(true);
                                setIsUploadModalOpen(true);
                              }}
                              title="Edit Metadata"
                              className="p-1.5 rounded text-indigo-600 hover:bg-indigo-50 hover:text-indigo-800"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                          ) : (
                            <button
                              disabled
                              title="Tidak memiliki akses edit"
                              className="p-1.5 rounded text-stone-300 cursor-not-allowed"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                          )}

                          {/* Delete (RLS Enforced, Soft Delete) */}
                          {canEdit ? (
                            <button
                              onClick={() => handleDelete(doc.id, doc.title)}
                              title="Hapus Arsip (Soft Delete)"
                              className="p-1.5 rounded text-red-650 hover:bg-red-50 hover:text-red-800"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          ) : (
                            <button
                              disabled
                              title="Tidak memiliki akses hapus"
                              className="p-1.5 rounded text-stone-300 cursor-not-allowed"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-stone-400">
                    <div className="flex flex-col items-center justify-center">
                      <FileText className="h-12 w-12 stroke-1 opacity-30 mb-2" />
                      <p className="text-xs">Tidak ada dokumen arsip yang memenuhi kriteria pencarian.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer info counts */}
        <div className="bg-stone-50 border-t border-stone-200 px-6 py-3 flex justify-between items-center text-[10px] text-stone-500 font-bold uppercase tracking-wider">
          <span>Menampilkan {filteredDocs.length} dari {documents.length} Dokumen Aktif</span>
          {currentUser && (
            <span>Peran: {currentUser.role.replace("_", " ")}</span>
          )}
        </div>
      </div>

      {/* Reusable upload/edit modal */}
      {isUploadModalOpen && currentUser && (
        <DocumentForm
          isOpen={isUploadModalOpen}
          onClose={() => {
            setIsUploadModalOpen(false);
            setSelectedDoc(null);
            setIsEdit(false);
          }}
          documentToEdit={isEdit ? selectedDoc : null}
          onSaveSuccess={handleSaveSuccess}
          userId={currentUser.id}
        />
      )}

      {/* Excel wizard modal */}
      {isExcelWizardOpen && currentUser && (
        <ExcelWizard
          isOpen={isExcelWizardOpen}
          onClose={() => setIsExcelWizardOpen(false)}
          onImportSuccess={handleSaveSuccess}
          userId={currentUser.id}
        />
      )}

      {/* QR Code Modal */}
      {qrModalDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-sm rounded-2xl border border-stone-200 bg-white p-6 shadow-xl animate-in scale-in duration-150">
            <button
              onClick={() => setQrModalDoc(null)}
              className="absolute right-4 top-4 rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
            >
              <X className="h-5 w-5" />
            </button>
            
            <div className="text-center pt-2 space-y-4">
              <div>
                <h3 className="text-sm font-bold text-amber-900 uppercase tracking-wider">QR Code Bukti Arsip</h3>
                <p className="text-[10px] text-stone-500 font-medium">Cetak QR Code untuk diletakkan pada dokumen fisik.</p>
              </div>

              {/* QR display box */}
              <div className="flex flex-col items-center justify-center border border-amber-900/10 bg-amber-50/20 p-4 rounded-xl">
                {/* Print target */}
                <div ref={printRef} className="bg-white p-3 rounded border border-stone-200">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(qrModalDoc.qr_code_data)}`}
                    alt="QR Code"
                    width={180}
                    height={180}
                    className="mx-auto"
                  />
                </div>
                <div className="text-left w-full mt-3 space-y-1 bg-white p-2.5 rounded-lg border border-stone-200 text-[10px] font-semibold text-stone-700">
                  <p className="truncate"><strong>Judul:</strong> {qrModalDoc.title}</p>
                  <p className="font-mono"><strong>No. Arsip:</strong> {qrModalDoc.archive_number}</p>
                  <p><strong>Tanggal:</strong> {qrModalDoc.document_date}</p>
                </div>
              </div>

              {/* Print action button */}
              <button
                onClick={handlePrintQR}
                className="w-full flex items-center justify-center gap-2 rounded-lg bg-amber-800 hover:bg-amber-950 py-2.5 text-xs font-bold text-amber-50 shadow transition-colors"
              >
                <Printer className="h-4 w-4" />
                Cetak QR Code
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Metadata Detail Modal */}
      {metadataModalDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-lg rounded-2xl border border-stone-200 bg-white p-6 shadow-xl max-h-[85vh] overflow-y-auto animate-in scale-in duration-150">
            <button
              onClick={() => setMetadataModalDoc(null)}
              className="absolute right-4 top-4 rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
            >
              <X className="h-5 w-5" />
            </button>
            
            <div className="space-y-4">
              <div>
                <span className="bg-amber-900/10 text-amber-900 px-2 py-0.5 rounded text-[9px] font-bold tracking-wider uppercase">
                  {metadataModalDoc.category}
                </span>
                <h3 className="text-sm font-bold text-stone-900 mt-2">{metadataModalDoc.title}</h3>
                <p className="text-[10px] text-stone-500 font-mono mt-0.5 font-bold">No. Arsip: {metadataModalDoc.archive_number}</p>
              </div>

              <div className="border border-stone-200 rounded-xl divide-y divide-stone-150 overflow-hidden text-xs">
                <div className="p-3 flex justify-between gap-4">
                  <span className="font-bold text-stone-500 w-32 shrink-0">Kode Klasifikasi</span>
                  <span className="font-semibold text-stone-800 text-right">
                    {metadataModalDoc.classification_code} (PERBUP 18/2023)
                  </span>
                </div>
                <div className="p-3 flex justify-between gap-4">
                  <span className="font-bold text-stone-500 w-32 shrink-0">Tanggal Dokumen</span>
                  <span className="font-semibold text-stone-850">
                    {new Date(metadataModalDoc.document_date).toLocaleDateString("id-ID", {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric"
                    })}
                  </span>
                </div>
                <div className="p-3 flex justify-between gap-4">
                  <span className="font-bold text-stone-500 w-32 shrink-0">Pembuat Dokumen</span>
                  <span className="font-semibold text-stone-850">{metadataModalDoc.creator_name}</span>
                </div>
                <div className="p-3 flex justify-between gap-4">
                  <span className="font-bold text-stone-500 w-32 shrink-0">Pihak Terkait</span>
                  <span className="font-semibold text-stone-850 text-right">
                    {metadataModalDoc.related_parties || "-"}
                  </span>
                </div>
                <div className="p-3 flex flex-col gap-1">
                  <span className="font-bold text-stone-500">Deskripsi / Ringkasan Uraian</span>
                  <p className="text-stone-750 font-medium text-justify leading-relaxed">
                    {metadataModalDoc.description || "Tidak ada deskripsi rinci disediakan."}
                  </p>
                </div>
                <div className="p-3 flex justify-between gap-4 bg-stone-50/50">
                  <span className="font-bold text-stone-500 w-32 shrink-0">Berkas Unduhan</span>
                  <span className="font-mono text-[10px] text-stone-600 truncate max-w-[200px]">
                    {metadataModalDoc.file_name} ({(metadataModalDoc.file_size / 1024 / 1024).toFixed(2)} MB)
                  </span>
                </div>
                <div className="p-3 flex justify-between gap-4 bg-stone-50/50">
                  <span className="font-bold text-stone-500 w-32 shrink-0">Google Drive ID</span>
                  <span className="font-mono text-[10px] text-stone-600 truncate max-w-[200px]">
                    {metadataModalDoc.google_drive_file_id || "Belum Tersinkronisasi"}
                  </span>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <a
                  href="#"
                  onClick={e => {
                    e.preventDefault();
                    alert(`[MOCK STORAGE SERVICE]\nMengunduh berkas: ${metadataModalDoc.file_name}\nUkuran: ${(metadataModalDoc.file_size / 1024 / 1024).toFixed(2)} MB`);
                  }}
                  className="flex items-center gap-1.5 rounded-lg bg-amber-800 hover:bg-amber-950 px-4 py-2 text-xs font-bold text-amber-50 shadow transition-colors"
                >
                  <Download className="h-4 w-4" />
                  Unduh Berkas
                </a>
                <button
                  type="button"
                  onClick={() => setMetadataModalDoc(null)}
                  className="rounded-lg border border-stone-300 bg-white hover:bg-stone-50 px-4 py-2 text-xs font-semibold text-stone-700 transition-colors"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

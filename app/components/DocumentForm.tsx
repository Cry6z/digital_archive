"use client";

import React, { useState, useEffect } from "react";
import { CLASSIFICATION_CODES, ClassificationCode } from "../lib/classification";
import { db, Document } from "../lib/db";
import { X, Search, FileUp, ShieldAlert, Check } from "lucide-react";

interface DocumentFormProps {
  isOpen: boolean;
  onClose: () => void;
  documentToEdit?: Document | null;
  onSaveSuccess: () => void;
  userId: string;
}

export default function DocumentForm({
  isOpen,
  onClose,
  documentToEdit,
  onSaveSuccess,
  userId
}: DocumentFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Pemerintahan");
  const [classificationCode, setClassificationCode] = useState("140");
  const [documentDate, setDocumentDate] = useState(new Date().toISOString().substring(0, 10));
  const [creatorName, setCreatorName] = useState("");
  const [relatedParties, setRelatedParties] = useState("");
  
  // File upload states
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState("");
  const [existingFileName, setExistingFileName] = useState("");
  const [existingFileSize, setExistingFileSize] = useState(0);

  // Classification lookup state
  const [searchTerm, setSearchTerm] = useState("");
  const [showCodeDropdown, setShowCodeDropdown] = useState(false);

  // Form states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const categories = ["Pemerintahan", "Keuangan", "Kesejahteraan", "Pembangunan", "Keamanan", "Perekonomian", "Umum"];

  useEffect(() => {
    if (documentToEdit) {
      setTitle(documentToEdit.title);
      setDescription(documentToEdit.description);
      setCategory(documentToEdit.category);
      setClassificationCode(documentToEdit.classification_code);
      setDocumentDate(documentToEdit.document_date);
      setCreatorName(documentToEdit.creator_name);
      setRelatedParties(documentToEdit.related_parties);
      setExistingFileName(documentToEdit.file_name);
      setExistingFileSize(documentToEdit.file_size);
      setFile(null);
    } else {
      // Clear fields for new
      setTitle("");
      setDescription("");
      setCategory("Pemerintahan");
      setClassificationCode("140");
      setDocumentDate(new Date().toISOString().substring(0, 10));
      setCreatorName("");
      setRelatedParties("");
      setExistingFileName("");
      setExistingFileSize(0);
      setFile(null);
    }
    setFileError("");
    setErrorMsg("");
  }, [documentToEdit, isOpen]);

  // Sync category if classification code changes
  const handleSelectCode = (code: string) => {
    setClassificationCode(code);
    const found = CLASSIFICATION_CODES.find(c => c.code === code);
    if (found) {
      setCategory(found.category);
    }
    setShowCodeDropdown(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    setFileError("");

    if (!selectedFile) return;

    // Check size (10MB limit)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (selectedFile.size > maxSize) {
      setFileError("Ukuran file tidak boleh melebihi 10MB.");
      return;
    }

    // Check type
    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "image/jpeg",
      "image/png",
      "image/gif"
    ];
    
    // Fallback checking by extension if type is empty
    const fileExt = selectedFile.name.split(".").pop()?.toLowerCase();
    const allowedExtensions = ["pdf", "doc", "docx", "xls", "xlsx", "jpg", "jpeg", "png", "gif"];

    if (!allowedTypes.includes(selectedFile.type) && (!fileExt || !allowedExtensions.includes(fileExt))) {
      setFileError("Tipe file tidak didukung. Gunakan PDF, Word, Excel, atau Gambar.");
      return;
    }

    setFile(selectedFile);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setFileError("");

    if (!title || !classificationCode || !documentDate || !creatorName) {
      setErrorMsg("Harap isi semua kolom wajib (*)");
      return;
    }

    if (!documentToEdit && !file) {
      setFileError("Harap pilih berkas arsip yang akan diunggah.");
      return;
    }

    setIsSubmitting(true);

    try {
      const docPayload = {
        title,
        description,
        category,
        classification_code: classificationCode,
        document_date: documentDate,
        creator_name: creatorName,
        related_parties: relatedParties,
        file_url: documentToEdit ? documentToEdit.file_url : "#",
        file_name: file ? file.name : existingFileName,
        file_size: file ? file.size : existingFileSize,
        uploaded_by: userId,
      };

      if (documentToEdit) {
        db.updateDocument(documentToEdit.id, docPayload, userId);
      } else {
        db.createDocument(docPayload, userId);
      }

      onSaveSuccess();
      onClose();
    } catch (e: any) {
      setErrorMsg(e.message || "Terjadi kesalahan saat menyimpan arsip.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filter classification codes for lookup
  const filteredCodes = CLASSIFICATION_CODES.filter(
    c =>
      c.code.includes(searchTerm) ||
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const selectedCodeName = CLASSIFICATION_CODES.find(c => c.code === classificationCode)?.name || "Klasifikasi";

  // Auto generated preview number
  const docYear = documentDate ? documentDate.substring(0, 4) : new Date().getFullYear().toString();
  const nextSeq = db.getNextSequence(classificationCode, docYear);
  const previewNumber = `${classificationCode}/${nextSeq}/${docYear}`;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 p-4 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl rounded-2xl border border-stone-250 bg-white shadow-xl max-h-[90vh] flex flex-col animate-in scale-in duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4 bg-stone-50 rounded-t-2xl">
          <div>
            <h3 className="text-sm font-bold text-stone-800 uppercase tracking-wider">
              {documentToEdit ? "Edit Arsip Dokumen" : "Unggah Arsip Baru"}
            </h3>
            <p className="text-[11px] text-stone-500 font-medium">
              Lengkapi metadata berkas berdasarkan klasifikasi resmi.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-stone-400 transition-colors hover:bg-stone-150 hover:text-stone-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
          {errorMsg && (
            <div className="rounded-lg bg-red-50 border border-red-200 p-3 flex items-start gap-2.5 text-xs text-red-800 font-semibold">
              <ShieldAlert className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Archive Number Preview Banner */}
          <div className="rounded-lg bg-amber-50 border border-amber-900/10 p-3 flex justify-between items-center text-xs">
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-amber-700 block">
                Pratinjau Nomor Arsip Otomatis
              </span>
              <strong className="text-sm font-mono text-amber-950 font-bold mt-0.5 block">
                {documentToEdit ? documentToEdit.archive_number : previewNumber}
              </strong>
            </div>
            <div className="rounded bg-amber-900/10 border border-amber-900/10 px-2 py-1 text-[10px] font-bold text-amber-900">
              {documentToEdit ? "Tetap/Diperbarui" : "No Urut Baru"}
            </div>
          </div>

          {/* Form Fields Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            
            {/* Title (Full width) */}
            <div className="sm:col-span-2 space-y-1">
              <label className="text-xs font-bold text-stone-700">Judul Dokumen *</label>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Contoh: SK Kader Posyandu Lansia Desa Sawohan Tahun 2026"
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs text-stone-800 placeholder-stone-400 focus:border-amber-700 focus:outline-none"
                required
              />
            </div>

            {/* Classification Code & Category */}
            <div className="space-y-1 relative">
              <label className="text-xs font-bold text-stone-700">Kode Klasifikasi (PERBUP 18/2023) *</label>
              <button
                type="button"
                onClick={() => setShowCodeDropdown(!showCodeDropdown)}
                className="w-full flex justify-between items-center rounded-lg border border-stone-300 px-3 py-2 text-xs text-left text-stone-800 bg-white hover:bg-stone-50 focus:border-amber-700 focus:outline-none"
              >
                <span className="truncate max-w-[200px]">
                  <strong>{classificationCode}</strong> - {selectedCodeName}
                </span>
                <Search className="h-4 w-4 text-stone-400 shrink-0" />
              </button>

              {showCodeDropdown && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setShowCodeDropdown(false)} />
                  <div className="absolute left-0 right-0 mt-1.5 z-20 rounded-lg border border-stone-250 bg-white p-2 shadow-lg max-h-56 overflow-y-auto">
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={e => setSearchTerm(e.target.value)}
                      placeholder="Cari kode atau nama..."
                      className="w-full rounded-md border border-stone-300 px-2 py-1.5 text-xs text-stone-800 placeholder-stone-400 mb-2 focus:border-amber-700 focus:outline-none"
                    />
                    <div className="space-y-1">
                      {filteredCodes.map(c => (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => handleSelectCode(c.code)}
                          className={`w-full text-left p-1.5 text-[11px] rounded transition-colors hover:bg-amber-50 ${
                            classificationCode === c.code ? "bg-amber-50 text-amber-900 font-bold" : "text-stone-700"
                          }`}
                        >
                          <strong className="text-amber-800 font-mono">{c.code}</strong> • {c.name}
                        </button>
                      ))}
                      {filteredCodes.length === 0 && (
                        <p className="text-[10px] text-center text-stone-400 py-2">
                          Tidak ditemukan.
                        </p>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Category (Locked to classification category generally) */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-700">Kategori Arsip *</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs text-stone-850 bg-white focus:border-amber-700 focus:outline-none"
              >
                {categories.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Document Date */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-700">Tanggal Dokumen *</label>
              <input
                type="date"
                value={documentDate}
                onChange={e => setDocumentDate(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs text-stone-800 focus:border-amber-700 focus:outline-none"
                required
              />
            </div>

            {/* Creator Name */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-700">Pembuat Dokumen / Penandatangan *</label>
              <input
                type="text"
                value={creatorName}
                onChange={e => setCreatorName(e.target.value)}
                placeholder="Contoh: Kepala Desa Sawohan"
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs text-stone-800 focus:border-amber-700 focus:outline-none"
                required
              />
            </div>

            {/* Related Parties (Full width) */}
            <div className="sm:col-span-2 space-y-1">
              <label className="text-xs font-bold text-stone-700">Pihak Terkait / Instansi Terlibat</label>
              <input
                type="text"
                value={relatedParties}
                onChange={e => setRelatedParties(e.target.value)}
                placeholder="Contoh: Kelompok Tani Tambak Makmur, Camat Buduran"
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs text-stone-800 focus:border-amber-700 focus:outline-none"
              />
            </div>

            {/* Description (Full width) */}
            <div className="sm:col-span-2 space-y-1">
              <label className="text-xs font-bold text-stone-700">Deskripsi / Uraian Ringkas</label>
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Tulis uraian isi pokok dokumen secara singkat..."
                rows={3}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs text-stone-800 placeholder-stone-400 focus:border-amber-700 focus:outline-none"
              />
            </div>

            {/* File Uploader (Full width) */}
            <div className="sm:col-span-2 space-y-1">
              <label className="text-xs font-bold text-stone-700">
                {documentToEdit ? "Ganti Berkas Dokumen (Opsional)" : "Pilih Berkas Dokumen *"}
              </label>
              
              <div className="flex flex-col items-center justify-center border-2 border-dashed border-stone-300 hover:border-amber-700/60 transition-colors rounded-xl p-4 bg-stone-50 cursor-pointer relative">
                <input
                  type="file"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />
                <FileUp className="h-8 w-8 text-stone-450 stroke-1 opacity-70 mb-2" />
                <p className="text-xs font-semibold text-stone-700">
                  {file ? file.name : "Seret & lepas berkas atau cari komputer"}
                </p>
                <p className="text-[10px] text-stone-400 mt-1">
                  Maks. 10MB • Format: PDF, Word (DOCX), Excel (XLSX), Gambar (JPEG/PNG)
                </p>
              </div>

              {/* Show error */}
              {fileError && (
                <p className="text-[10px] font-bold text-red-600 mt-1">
                  {fileError}
                </p>
              )}

              {/* Show current file status */}
              {documentToEdit && !file && (
                <p className="text-[10px] font-medium text-stone-500 mt-1">
                  Berkas aktif saat ini: <strong className="text-stone-700">{existingFileName}</strong> ({(existingFileSize / 1024 / 1024).toFixed(2)} MB)
                </p>
              )}
            </div>

          </div>

          {/* Footer Action Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t border-stone-100">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-stone-300 bg-white hover:bg-stone-50 px-4 py-2 text-xs font-semibold text-stone-700 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-amber-800 hover:bg-amber-900 disabled:bg-amber-800/65 px-5 py-2 text-xs font-bold text-amber-50 shadow-md transition-colors"
            >
              {isSubmitting ? "Menyimpan..." : documentToEdit ? "Simpan Perubahan" : "Unggah Arsip"}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}

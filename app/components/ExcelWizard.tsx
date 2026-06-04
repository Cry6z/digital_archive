"use client";

import React, { useState } from "react";
import { readExcelFile } from "../lib/excel";
import { CLASSIFICATION_CODES } from "../lib/classification";
import { db } from "../lib/db";
import { 
  FileSpreadsheet, 
  ArrowRight, 
  CheckCircle, 
  AlertTriangle, 
  ChevronRight, 
  Upload, 
  Map, 
  RefreshCw, 
  FileText,
  X
} from "lucide-react";

interface ExcelWizardProps {
  isOpen: boolean;
  onClose: () => void;
  onImportSuccess: () => void;
  userId: string;
}

export default function ExcelWizard({ isOpen, onClose, onImportSuccess, userId }: ExcelWizardProps) {
  const [step, setStep] = useState(1); // 1: Upload, 2: Map Columns, 3: Preview & Validate, 4: Success
  const [file, setFile] = useState<File | null>(null);
  const [rawRows, setRawRows] = useState<any[][]>([]); // Array of rows, where row is array of cells
  const [headers, setHeaders] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState("");
  
  // Mapping configuration: system_field -> excel_column_index
  const [mappings, setMappings] = useState<Record<string, number>>({
    title: -1,
    classification_code: -1,
    document_date: -1,
    creator_name: -1,
    description: -1,
    related_parties: -1,
    category: -1,
  });

  const [validatedData, setValidatedData] = useState<Array<{
    rowNum: number;
    isValid: boolean;
    errors: string[];
    warnings: string[];
    data: any;
  }>>([]);

  const systemFields = [
    { key: "title", label: "Judul Arsip", required: true },
    { key: "classification_code", label: "Kode Klasifikasi (e.g. 050.12)", required: true },
    { key: "document_date", label: "Tanggal Dokumen (YYYY-MM-DD)", required: true },
    { key: "creator_name", label: "Pembuat / Penandatangan", required: true },
    { key: "description", label: "Deskripsi", required: false },
    { key: "related_parties", label: "Pihak Terkait", required: false },
    { key: "category", label: "Kategori (e.g. Pemerintahan)", required: false },
  ];

  if (!isOpen) return null;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg("");
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    const fileExt = selectedFile.name.split(".").pop()?.toLowerCase();
    if (fileExt !== "xlsx" && fileExt !== "xls") {
      setErrorMsg("File harus berupa dokumen Excel (.xlsx atau .xls)");
      return;
    }

    try {
      setFile(selectedFile);
      const parsedData = await readExcelFile(selectedFile);
      
      if (parsedData.length === 0) {
        setErrorMsg("File Excel kosong.");
        return;
      }

      // First row contains headers
      const sheetHeaders = parsedData[0] as string[];
      setHeaders(sheetHeaders);
      setRawRows(parsedData.slice(1)); // Remove headers row

      // Auto map matching headers
      const initialMappings: Record<string, number> = {};
      systemFields.forEach(field => {
        const matchingIndex = sheetHeaders.findIndex(
          h => 
            h.toLowerCase().includes(field.label.toLowerCase()) || 
            h.toLowerCase().includes(field.key.toLowerCase()) ||
            (field.key === "classification_code" && h.toLowerCase().includes("klasifikasi")) ||
            (field.key === "document_date" && h.toLowerCase().includes("tanggal"))
        );
        initialMappings[field.key] = matchingIndex;
      });
      setMappings(initialMappings);

      setStep(2);
    } catch (err: any) {
      setErrorMsg("Gagal membaca file Excel. Pastikan file tidak rusak.");
    }
  };

  const handleMappingChange = (fieldKey: string, columnIndex: number) => {
    setMappings(prev => ({
      ...prev,
      [fieldKey]: columnIndex,
    }));
  };

  const validateRows = () => {
    // Check if required fields are mapped
    const unmappedRequired = systemFields.filter(f => f.required && mappings[f.key] === -1);
    if (unmappedRequired.length > 0) {
      setErrorMsg(`Harap petakan semua kolom wajib: ${unmappedRequired.map(f => f.label).join(", ")}`);
      return;
    }

    const results = rawRows.map((row, index) => {
      const rowNum = index + 2; // Row 1 is headers in Excel
      const errors: string[] = [];
      const warnings: string[] = [];
      const extractedData: any = {};

      systemFields.forEach(field => {
        const colIdx = mappings[field.key];
        let val = colIdx !== -1 ? row[colIdx] : undefined;

        // Strip string or format
        if (val !== undefined && val !== null) {
          val = String(val).trim();
        } else {
          val = "";
        }

        extractedData[field.key] = val;

        // Required check
        if (field.required && !val) {
          errors.push(`Kolom "${field.label}" kosong.`);
        }
      });

      // Specific validation: Classification Code
      if (extractedData.classification_code) {
        const codeFound = CLASSIFICATION_CODES.some(c => c.code === extractedData.classification_code);
        if (!codeFound) {
          warnings.push(`Kode Klasifikasi "${extractedData.classification_code}" tidak terdaftar di PERBUP 18/2023. Kategori akan diset otomatis ke 'Umum'.`);
        }
      }

      // Specific validation: Date (simple format check)
      if (extractedData.document_date) {
        // Try parsing date
        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        // Check if Excel serial date number
        const isExcelSerialDate = !isNaN(Number(extractedData.document_date)) && Number(extractedData.document_date) > 20000;
        
        if (isExcelSerialDate) {
          // Convert Excel serial date to YYYY-MM-DD
          const serial = Number(extractedData.document_date);
          const utc_days  = Math.floor(serial - 25569);
          const utc_value = utc_days * 86400;
          const date_info = new Date(utc_value * 1000);
          const yyyy = date_info.getFullYear();
          const mm = String(date_info.getMonth() + 1).padStart(2, "0");
          const dd = String(date_info.getDate()).padStart(2, "0");
          extractedData.document_date = `${yyyy}-${mm}-${dd}`;
        } else if (!dateRegex.test(extractedData.document_date)) {
          // Try parse via native Date
          const parsedDate = new Date(extractedData.document_date);
          if (isNaN(parsedDate.getTime())) {
            errors.push(`Tanggal "${extractedData.document_date}" tidak valid (Format harus YYYY-MM-DD).`);
          } else {
            extractedData.document_date = parsedDate.toISOString().substring(0, 10);
          }
        }
      }

      // Default category if not mapped/empty
      if (!extractedData.category) {
        const foundClass = CLASSIFICATION_CODES.find(c => c.code === extractedData.classification_code);
        extractedData.category = foundClass ? foundClass.category : "Umum";
      }

      // Set file_name as imported excel row reference
      extractedData.file_name = `Impor_Excel_Baris_${rowNum}.pdf`;
      extractedData.file_size = 50000; // Simulated size for import (50KB)

      return {
        rowNum,
        isValid: errors.length === 0,
        errors,
        warnings,
        data: extractedData,
      };
    });

    setValidatedData(results);
    setStep(3);
  };

  const handleImport = () => {
    const validDocs = validatedData
      .filter(r => r.isValid)
      .map(r => r.data);

    if (validDocs.length === 0) {
      setErrorMsg("Tidak ada baris valid yang dapat diimpor.");
      return;
    }

    try {
      db.bulkImportDocuments(validDocs, userId);
      onImportSuccess();
      setStep(4);
    } catch (e: any) {
      setErrorMsg("Terjadi kegagalan ketika menyimpan dokumen impor massal.");
    }
  };

  const totalValid = validatedData.filter(r => r.isValid).length;
  const totalErrors = validatedData.filter(r => !r.isValid).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 p-4 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-3xl rounded-2xl border border-stone-250 bg-white shadow-xl max-h-[90vh] flex flex-col animate-in scale-in duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4 bg-stone-50 rounded-t-2xl">
          <div>
            <h3 className="text-sm font-bold text-stone-800 uppercase tracking-wider flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5 text-emerald-700" />
              Wizard Impor Arsip Excel
            </h3>
            <p className="text-[11px] text-stone-500 font-medium">
              Panduan impor massal data arsip dokumen Desa Sawohan dari file spreadsheet.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-stone-400 transition-colors hover:bg-stone-150 hover:text-stone-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Steps Breadcrumb */}
        <div className="flex border-b border-stone-150 bg-stone-50/50 px-6 py-3 justify-center gap-4 text-xs font-semibold text-stone-400">
          <span className={`${step === 1 ? "text-amber-800 font-bold" : step > 1 ? "text-emerald-700" : ""}`}>
            1. Unggah Excel
          </span>
          <ChevronRight className="h-4 w-4" />
          <span className={`${step === 2 ? "text-amber-800 font-bold" : step > 2 ? "text-emerald-700" : ""}`}>
            2. Petakan Kolom
          </span>
          <ChevronRight className="h-4 w-4" />
          <span className={`${step === 3 ? "text-amber-800 font-bold" : step > 3 ? "text-emerald-700" : ""}`}>
            3. Validasi & Pratinjau
          </span>
          <ChevronRight className="h-4 w-4" />
          <span className={`${step === 4 ? "text-amber-800 font-bold" : ""}`}>
            4. Selesai
          </span>
        </div>

        {/* Body content */}
        <div className="flex-1 overflow-y-auto p-6">
          {errorMsg && (
            <div className="rounded-lg bg-red-50 border border-red-200 p-3 mb-4 flex items-start gap-2.5 text-xs text-red-800 font-semibold">
              <AlertTriangle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* STEP 1: Upload File */}
          {step === 1 && (
            <div className="flex flex-col items-center justify-center border-2 border-dashed border-stone-300 rounded-2xl py-12 px-6 hover:border-amber-700/60 transition-colors cursor-pointer bg-stone-50/30 relative">
              <input
                type="file"
                accept=".xlsx, .xls"
                onChange={handleFileUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              />
              <Upload className="h-12 w-12 text-stone-400 stroke-1 opacity-70 mb-3" />
              <p className="text-sm font-bold text-stone-700">Pilih Berkas Spreadsheet Excel</p>
              <p className="text-xs text-stone-400 mt-1">Hanya format file .xlsx atau .xls</p>
              
              <div className="mt-8 rounded-lg bg-amber-50/50 border border-amber-900/10 p-3.5 text-amber-900 max-w-lg text-left text-xs leading-relaxed">
                <span className="font-bold block mb-1">💡 Tips Struktur Spreadsheet:</span>
                Pastikan baris pertama Excel Anda berisi nama kolom (Header), misalnya: <strong>Judul Dokumen, Kode Klasifikasi, Tanggal Dokumen, Pembuat, Deskripsi</strong>. Format tanggal yang disarankan adalah <strong className="font-mono">YYYY-MM-DD</strong>.
              </div>
            </div>
          )}

          {/* STEP 2: Map Columns */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="rounded-lg bg-amber-50 border border-amber-900/10 p-3 text-xs text-amber-900">
                Hubungkan kolom dari file Excel Anda dengan nama field di database sistem arsip kami.
              </div>

              <div className="border border-stone-200 rounded-xl overflow-hidden divide-y divide-stone-150">
                {systemFields.map(field => {
                  const currentMappedIdx = mappings[field.key];
                  return (
                    <div key={field.key} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs bg-white">
                      <div>
                        <span className="font-bold text-stone-850">
                          {field.label} {field.required && <strong className="text-red-650">*</strong>}
                        </span>
                        <p className="text-[10px] text-stone-450 mt-0.5">
                          {field.required ? "Harus dipetakan ke kolom yang sesuai." : "Dapat dikosongkan (opsional)."}
                        </p>
                      </div>
                      <div className="w-full sm:w-64">
                        <select
                          value={currentMappedIdx}
                          onChange={e => handleMappingChange(field.key, Number(e.target.value))}
                          className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs bg-white text-stone-800 focus:border-amber-700 focus:outline-none"
                        >
                          <option value={-1}>-- Pilih Kolom Excel --</option>
                          {headers.map((h, idx) => (
                            <option key={idx} value={idx}>
                              Kolom {idx + 1}: {h}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="rounded-lg border border-stone-300 bg-white hover:bg-stone-50 px-4 py-2 text-xs font-semibold text-stone-700 transition-colors"
                >
                  Kembali
                </button>
                <button
                  type="button"
                  onClick={validateRows}
                  className="rounded-lg bg-amber-800 hover:bg-amber-900 px-5 py-2 text-xs font-bold text-amber-50 shadow-md transition-colors"
                >
                  Validasi Data
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Validate & Preview */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <div className="text-xs">
                  <span className="font-bold text-stone-800">
                    Hasil Analisis: {validatedData.length} baris dibaca.
                  </span>
                  <div className="flex gap-4 mt-1">
                    <span className="text-emerald-700 font-semibold flex items-center gap-1">
                      <CheckCircle className="h-3.5 w-3.5" />
                      {totalValid} Baris Siap Diimpor
                    </span>
                    {totalErrors > 0 && (
                      <span className="text-red-700 font-semibold flex items-center gap-1">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        {totalErrors} Baris Error (Dilewati)
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="flex items-center gap-1.5 rounded-lg border border-stone-250 hover:bg-stone-50 px-3 py-1.5 text-xs text-stone-700"
                >
                  <RefreshCw className="h-3.5 w-3.5 text-stone-500" />
                  Ubah Pemetaan
                </button>
              </div>

              {/* Table Preview */}
              <div className="border border-stone-200 rounded-xl overflow-hidden max-h-72 overflow-y-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-stone-50 text-stone-600 border-b border-stone-200 font-bold sticky top-0">
                    <tr>
                      <th className="px-4 py-2 text-center w-12">Baris</th>
                      <th className="px-4 py-2 w-28">Nomor/Kode</th>
                      <th className="px-4 py-2">Judul Arsip</th>
                      <th className="px-4 py-2 w-32">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 bg-white">
                    {validatedData.map(row => (
                      <React.Fragment key={row.rowNum}>
                        <tr className={`hover:bg-stone-50 ${!row.isValid ? "bg-red-50/20" : ""}`}>
                          <td className="px-4 py-3 text-center font-semibold text-stone-500">{row.rowNum}</td>
                          <td className="px-4 py-3 font-mono font-bold text-amber-900">{row.data.classification_code || "-"}</td>
                          <td className="px-4 py-3">
                            <p className="font-bold text-stone-850">{row.data.title}</p>
                            <p className="text-[10px] text-stone-500 mt-0.5">Pembuat: {row.data.creator_name} • Tanggal: {row.data.document_date}</p>
                          </td>
                          <td className="px-4 py-3 font-semibold">
                            {row.isValid ? (
                              <span className="text-emerald-700 flex items-center gap-1 text-[11px]">
                                <CheckCircle className="h-3.5 w-3.5 shrink-0" />
                                Valid
                              </span>
                            ) : (
                              <span className="text-red-700 flex items-center gap-1 text-[11px]">
                                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                                Error
                              </span>
                            )}
                          </td>
                        </tr>
                        {/* Error and Warning details row */}
                        {(row.errors.length > 0 || row.warnings.length > 0) && (
                          <tr className="bg-stone-50/50">
                            <td />
                            <td colSpan={3} className="px-4 py-2 text-[10px] space-y-1">
                              {row.errors.map((e, idx) => (
                                <p key={idx} className="text-red-650 font-medium flex items-center gap-1">
                                  • Error: {e}
                                </p>
                              ))}
                              {row.warnings.map((w, idx) => (
                                <p key={idx} className="text-amber-800 font-medium flex items-center gap-1">
                                  • Peringatan: {w}
                                </p>
                              ))}
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="rounded-lg border border-stone-300 bg-white hover:bg-stone-50 px-4 py-2 text-xs font-semibold text-stone-700 transition-colors"
                >
                  Kembali
                </button>
                <button
                  type="button"
                  onClick={handleImport}
                  disabled={totalValid === 0}
                  className="rounded-lg bg-amber-800 hover:bg-amber-900 disabled:bg-stone-200 disabled:text-stone-400 disabled:shadow-none px-5 py-2 text-xs font-bold text-amber-50 shadow-md transition-all"
                >
                  Impor {totalValid} Dokumen Valid
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: Success */}
          {step === 4 && (
            <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
              <CheckCircle className="h-16 w-16 text-emerald-600 stroke-1 mb-4" />
              <h4 className="text-lg font-bold text-stone-900">Impor Massal Sukses!</h4>
              <p className="text-xs text-stone-500 mt-2 max-w-sm">
                Data arsip dari file Excel telah berhasil diimpor, divalidasi, dan ditambahkan ke database lokal. Log audit sistem telah dibuat.
              </p>
              
              <button
                type="button"
                onClick={() => {
                  onClose();
                  setStep(1);
                  setFile(null);
                  setRawRows([]);
                  setValidatedData([]);
                }}
                className="mt-8 rounded-lg bg-amber-800 hover:bg-amber-900 px-6 py-2.5 text-xs font-bold text-amber-50 shadow-md transition-colors"
              >
                Selesai & Tutup Wizard
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

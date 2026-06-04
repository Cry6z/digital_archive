import * as XLSX from "xlsx";

export function exportDocumentsToExcel(documents: any[], filename = "Arsip_Desa_Sawohan.xlsx") {
  // Format the data for user-friendly columns
  const formattedData = documents.map((doc, idx) => ({
    "No.": idx + 1,
    "Nomor Arsip": doc.archive_number,
    "Kode Klasifikasi": doc.classification_code,
    "Judul Arsip": doc.title,
    "Deskripsi": doc.description,
    "Kategori": doc.category,
    "Tanggal Dokumen": doc.document_date,
    "Pembuat Dokumen": doc.creator_name,
    "Pihak Terkait": doc.related_parties,
    "ID File Google Drive": doc.google_drive_file_id || "Belum Terhubung",
    "Status": doc.is_deleted ? "Dihapus (Tempat Sampah)" : "Aktif",
    "Tanggal Diunggah": new Date(doc.created_at).toLocaleDateString("id-ID"),
  }));

  const worksheet = XLSX.utils.json_to_sheet(formattedData);
  const workbook = XLSX.utils.book_new();
  
  // Set column widths
  const colWidths = [
    { wch: 5 },   // No.
    { wch: 18 },  // Nomor Arsip
    { wch: 15 },  // Kode Klasifikasi
    { wch: 40 },  // Judul
    { wch: 50 },  // Deskripsi
    { wch: 15 },  // Kategori
    { wch: 15 },  // Tanggal Dokumen
    { wch: 20 },  // Pembuat
    { wch: 25 },  // Pihak Terkait
    { wch: 25 },  // Google Drive
    { wch: 12 },  // Status
    { wch: 18 },  // Diunggah
  ];
  worksheet["!cols"] = colWidths;

  XLSX.utils.book_append_sheet(workbook, worksheet, "Data Arsip");
  XLSX.writeFile(workbook, filename);
}

export function readExcelFile(file: File): Promise<any[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        if (!data) {
          reject(new Error("Gagal membaca file Excel (Data kosong)."));
          return;
        }

        const arrayBuffer = data as ArrayBuffer;
        const workbook = XLSX.read(new Uint8Array(arrayBuffer), { type: "array" });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        
        // Convert to JSON
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
        resolve(jsonData);
      } catch (err) {
        reject(err);
      }
    };

    reader.onerror = (err) => {
      reject(err);
    };

    reader.readAsArrayBuffer(file);
  });
}

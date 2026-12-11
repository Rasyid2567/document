import { Knex } from "knex";
import crypto from "crypto";
import be from "@/externals/utils/be";
import { db } from "@/externals/utils/db";

function buildMinimalPdfBuffer(title: string, subtitle: string): Buffer {
  const safeText = (s: string) => s.replace(/[()\\]/g, "\\$&").slice(0, 80);
  const streamContent = [
    "BT",
    "/F1 14 Tf",
    "50 740 Td",
    `(${safeText(title)}) Tj`,
    "/F1 10 Tf",
    "0 -24 Td",
    `(${safeText(subtitle)}) Tj`,
    "ET",
  ].join("\n");

  const objects = [
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n",
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n",
    `4 0 obj << /Length ${Buffer.byteLength(streamContent, "utf8")} >> stream\n${streamContent}\nendstream endobj\n`,
    "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, "utf8"));
    pdf += obj;
  }
  const xrefStart = Buffer.byteLength(pdf, "utf8");
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets) {
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
  return Buffer.from(pdf, "utf8");
}

const seedFiles = [
  {
    uuid: "seed-fl-1",
    name: "Template_Sertifikat_Kelulusan_2026_Blanko.pdf",
    extension: "pdf",
    mime_type: "application/pdf",
    size_bytes: 1420000,
    folder_code: "f-kelulusan",
    category: "certificate",
    is_starred: true,
    tags: ["Master Template", "Kelulusan", "A4 Landscape"],
    uploadedBy: "Kurikulum Staff",
  },
  {
    uuid: "seed-fl-2",
    name: "Piagam_Penghargaan_Juara_Kelas_Semester_Genap.pdf",
    extension: "pdf",
    mime_type: "application/pdf",
    size_bytes: 980000,
    folder_code: "f-sertifikat-lomba",
    category: "certificate",
    is_starred: true,
    tags: ["Master Template", "Prestasi", "A4 Landscape"],
    uploadedBy: "Kesiswaan",
  },
  {
    uuid: "seed-fl-3",
    name: "Surat_Keterangan_Siswa_Aktif_Format_Resmi.pdf",
    extension: "pdf",
    mime_type: "application/pdf",
    size_bytes: 520000,
    folder_code: "f-administrasi",
    category: "document",
    is_starred: false,
    tags: ["Surat Resmi", "Kesiswaan", "A4 Portrait"],
    uploadedBy: "Tata Usaha",
  },
  {
    uuid: "seed-fl-4",
    name: "Silabus_Informatika_Fase_E_Kelas_X.pdf",
    extension: "pdf",
    mime_type: "application/pdf",
    size_bytes: 3400000,
    folder_code: "f-silabus",
    category: "curriculum",
    is_starred: false,
    tags: ["Kurikulum Merdeka", "Fase E", "Silabus"],
    uploadedBy: "Budi Santoso, M.Kom",
  },
  {
    uuid: "seed-fl-5",
    name: "Modul_Ajar_Rekayasa_Perangkat_Lunak_Semester_1.docx",
    extension: "docx",
    mime_type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    size_bytes: 2850000,
    folder_code: "f-silabus",
    category: "curriculum",
    is_starred: false,
    tags: ["RPL", "Modul Ajar", "Dokumen"],
    uploadedBy: "Siti Rahmawati, S.Pd",
  },
  {
    uuid: "seed-fl-6",
    name: "Kalender_Akademik_Tahun_Ajaran_2026_2027.pdf",
    extension: "pdf",
    mime_type: "application/pdf",
    size_bytes: 2100000,
    folder_code: "f-kalender",
    category: "curriculum",
    is_starred: true,
    tags: ["Agenda Sekolah", "Kalender", "Resmi"],
    uploadedBy: "Wakasek Kurikulum",
  },
  {
    uuid: "seed-fl-7",
    name: "SK_Pembagian_Tugas_Mengajar_Guru_Tahun_2026.pdf",
    extension: "pdf",
    mime_type: "application/pdf",
    size_bytes: 1950000,
    folder_code: "f-administrasi",
    category: "administration",
    is_starred: false,
    tags: ["SK Kepala Sekolah", "Penugasan", "SK"],
    uploadedBy: "Kepala Tata Usaha",
  },
  {
    uuid: "seed-fl-8",
    name: "Rekapitulasi_Nilai_Akhir_Semester_Genap_X_RPL.xlsx",
    extension: "xlsx",
    mime_type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    size_bytes: 1800000,
    folder_code: "f-arsip-nilai",
    category: "archive",
    is_starred: false,
    tags: ["Arsip Nilai", "Ledger", "X RPL"],
    uploadedBy: "Operator Nilai",
  },
  {
    uuid: "seed-fl-9",
    name: "Sertifikat_Lomba_Koding_Tingkat_Provinsi_2026.pdf",
    extension: "pdf",
    mime_type: "application/pdf",
    size_bytes: 1650000,
    folder_code: "f-sertifikat-lomba",
    category: "certificate",
    is_starred: false,
    tags: ["LKS", "Prestasi", "Sertifikat"],
    uploadedBy: "Kesiswaan",
  },
];

export async function seed(_knex: Knex): Promise<void> {
  const existing = await db.document.table("document_files").count("* as count").first();
  if (existing && Number(existing.count) > 0) {
    return;
  }

  const folders = await db.document.table("document_folders").select("id", "code").whereNull("deleted_at");
  const folderByCode = new Map<string, number>(
    folders.filter((f: any) => f.code).map((f: any) => [String(f.code), Number(f.id)])
  );

  for (const item of seedFiles) {
    const storagePath = `document/files/seed/${item.name}`;
    const content =
      item.extension === "pdf"
        ? buildMinimalPdfBuffer(
            item.name.replace(/\.pdf$/i, "").replace(/_/g, " "),
            `Kategori: ${item.category} | Pengunggah: ${item.uploadedBy}`
          )
        : Buffer.from(`Flourish E-Dokumen Sample: ${item.name} (${item.uploadedBy})`, "utf8");

    be.writeFile(content, storagePath);
    const checksum = crypto.createHash("sha256").update(content).digest("hex");

    await db.document.table("document_files").create({
      uuid: item.uuid,
      folder_id: folderByCode.get(item.folder_code) ?? null,
      owner_id: 1,
      name: item.name,
      original_name: item.name,
      extension: item.extension,
      mime_type: item.mime_type,
      size_bytes: item.size_bytes,
      storage_path: storagePath,
      checksum_sha256: checksum,
      category: item.category,
      source_app: "document",
      tags: JSON.stringify(item.tags),
      meta: JSON.stringify({ uploadedByName: item.uploadedBy }),
      is_starred: item.is_starred,
      visibility: "entity",
    });
  }
}

import { Knex } from "knex";
import { db } from "@/externals/utils/db";

export async function seed(_knex: Knex): Promise<void> {
  const existing = await db.document.table("document_folders").count("* as count").first();
  if (existing && Number(existing.count) > 0) {
    return;
  }

  const root = await db.document.table("document_folders").create({
    code: "f-root",
    name: "Semua Berkas",
    parent_id: null,
    color: "#0284c7",
    visibility: "entity",
    is_system: true,
  });

  const kurikulum = await db.document.table("document_folders").create({
    code: "f-kurikulum",
    name: "Dokumen Kurikulum",
    parent_id: root.id,
    color: "#4f46e5",
    visibility: "entity",
    is_system: true,
  });

  await db.document.table("document_folders").create([
    {
      code: "f-silabus",
      name: "Silabus & Capaian Belajar",
      parent_id: kurikulum.id,
      color: "#6366f1",
      visibility: "entity",
      is_system: false,
    },
    {
      code: "f-kalender",
      name: "Kalender Pendidikan & Jadwal",
      parent_id: kurikulum.id,
      color: "#818cf8",
      visibility: "entity",
      is_system: false,
    },
  ]);

  const kesiswaan = await db.document.table("document_folders").create({
    code: "f-kesiswaan",
    name: "Kesiswaan & Sertifikat",
    parent_id: root.id,
    color: "#059669",
    visibility: "entity",
    is_system: true,
  });

  await db.document.table("document_folders").create([
    {
      code: "f-sertifikat-lomba",
      name: "Sertifikat Prestasi & Lomba",
      parent_id: kesiswaan.id,
      color: "#10b981",
      visibility: "entity",
      is_system: false,
    },
    {
      code: "f-kelulusan",
      name: "Berkas Kelulusan & Ijazah",
      parent_id: kesiswaan.id,
      color: "#34d399",
      visibility: "entity",
      is_system: false,
    },
  ]);

  await db.document.table("document_folders").create([
    {
      code: "f-administrasi",
      name: "Administrasi & SK Sekolah",
      parent_id: root.id,
      color: "#d97706",
      visibility: "entity",
      is_system: false,
    },
    {
      code: "f-arsip-nilai",
      name: "Arsip Nilai & Transkrip",
      parent_id: root.id,
      color: "#e11d48",
      visibility: "entity",
      is_system: false,
    },
  ]);
}

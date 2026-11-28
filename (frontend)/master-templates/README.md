# Dokumentasi Menu: Master Dokumen (Master Templates)

## 1. Overview & Tujuan
Menu **Master Dokumen** (`/document/master-templates`) adalah antarmuka manajemen cetak dan konfigurasi dokumen dinamis di sub-aplikasi Dokumen Flourish. Modul ini memungkinkan administrator dan staf kurikulum untuk:
- Mengelola daftar template blanko/dokumen institusi (ijazah, sertifikat, surat keputusan kelas, SK tugas mengajar guru, dll).
- Melakukan konfigurasi koordinat dan penempatan tag variabel dinamis melalui visual editor canvas.
- Membuka modal pratinjau live injection dan mencetak atau mengekspor batch dokumen ke dalam bentuk Single PDF Gabungan ataupun arsip ZIP terpisah.

---

## 2. Fitur & User Flow
1. **Daftar & Pencarian Template**:
   - Menampilkan kartu pratinjau mini lembar dokumen sesuai orientasi (portrait / landscape).
   - Pencarian real-time berdasarkan judul, kategori, atau deskripsi template.
2. **Pratinjau & Cetak Dokumen (`DocumentPrintPreviewModal`)**:
   - Membuka modal dengan mengklik kartu preview atau tombol "Preview & Cetak" di menu titik tiga.
   - Filter adaptif berdasarkan sumber data utama (`siswa`, `kelas`, atau `guru`).
   - Seleksi spesifik vs *Select All* lintas halaman (`is_all: true` / `false`).
   - Pratinjau kanvas presisi tinggi terpusat yang bersih tanpa elemen kontrol berlebih.
   - Ekspor batch ke format Single PDF gabungan atau arsip ZIP.
3. **Studio Visual Marking (`/document/master-templates/editor`)**:
   - Membuat template baru atau menyunting posisi tag dinamis pada blanko PDF/SVG.
4. **Hapus Template**:
   - Menghapus template dari penyimpanan lokal / mock storage dengan modal konfirmasi `Confirm`.

---

## 3. Struktur Komponen & Berkas
- [`page.tsx`](file:///Users/kurikulum/Documents/code/wrapper-dev/app/document/(frontend)/master-templates/page.tsx): Entry point halaman master template, memanggil `DocumentExplorerShell` dengan initial view `master-templates`.
- [`_partials/MasterTemplateGrid.tsx`](file:///Users/kurikulum/Documents/code/wrapper-dev/app/document/(frontend)/master-templates/_partials/MasterTemplateGrid.tsx): Grid kartu template dokumen dengan tombol aksi cepat (ShortAction) dan pemicu modal.
- [`_components/DocumentPrintPreviewModal.tsx`](file:///Users/kurikulum/Documents/code/wrapper-dev/app/document/(frontend)/_components/DocumentPrintPreviewModal.tsx): Modal preview injection dan dialog cetak/ekspor dokumen batch.
- [`_components/DocumentExplorerShell.tsx`](file:///Users/kurikulum/Documents/code/wrapper-dev/app/document/(frontend)/_components/DocumentExplorerShell.tsx): Shell utama yang menaungi navigasi Finder sidebar, mode berkas, dan mode master template.
- [`_components/types.ts`](file:///Users/kurikulum/Documents/code/wrapper-dev/app/document/(frontend)/_components/types.ts): Definisi antarmuka TypeScript untuk template dokumen, marking tags, dan payload ekspor.

---

## 4. Integrasi Backend & Database (Roadmap)
- **Endpoint Target**:
  - `GET /api/document/templates`: Mengambil daftar template master aktif.
  - `POST /api/document/templates`: Menyimpan template dan konfigurasi tagging baru.
  - `PUT /api/document/templates/:id`: Memperbarui konfigurasi template.
  - `DELETE /api/document/templates/:id`: Menghapus template.
  - `POST /api/document/export`: Mengirim payload `DocumentExportPayload` untuk generate PDF/ZIP di sisi server.
- **Skema Payload Ekspor**:
  ```json
  {
    "template_id": "tpl-001",
    "dataset_type": "siswa",
    "is_all": false,
    "item_ids": [1, 2, 3],
    "format": "merged_pdf",
    "filter_params": {
      "dataset": "siswa",
      "kelas": "X RPL 1"
    },
    "total_selected": 3
  }
  ```

## 5. State Management & Styling
- **Modal Dialog Margin Y & Height**: Menggunakan CSS selector khusus (`.document-print-modal` dan Tailwind arbitrary selector `[&]:!my-3 [&]:!h-[calc(100vh-1.5rem)]`) untuk mengatur tinggi modal menjadi `calc(100vh - 1.5rem)` (layar penuh dikurangi 2x margin 0.75rem) dengan sudut `border-radius: 0.75rem` (`rounded-xl`), sehingga layout modal memenuhi layar secara proporsional dan tanpa backdrop scrollbar.
- **Hook Lifecycle**: Komponen dipanggil secara aman tanpa conditional return di atas hook untuk mematuhi Rules of Hooks React.

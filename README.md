# Sub-Aplikasi "Document" (E-Dokumen & Template Marking Engine)

Sub-aplikasi **Document** (`app/document/`) adalah modul pusat repositori berkas terintegrasi dan generator dokumen otomatis (*Document Template & Injection Engine*) untuk ekosistem sekolah digital **SIPAS**.

### 🎯 Tujuan & Filosofi Fungsional
1. **Bukan Personal Cloud Storage**: Sub-aplikasi ini **tidak ditujukan** sebagai cloud drive manual untuk unggah file/buat folder secara bebas oleh user.
2. **Pusat Pengelolaan Berkas Terintegrasi**: Berfungsi sebagai repositori sentral untuk mengorganisir, memantau, mempratinjau, dan mengunduh berkas-berkas yang **sudah diunggah otomatis dari berbagai sub-aplikasi SIPAS** (seperti modul Kurikulum, Presensi, Jurnal, Tatib, Konseling, dll).
3. **Limitasi Kapasitas Penyimpanan**: Menampilkan kuota kapasitas drive per user/sekolah dengan tampilan ringkas dan elegan bergaya **Google Drive** (icon cloud, meter bar, dan informasi kuota terpakai).
4. **Master Dokumen & Export Engine**: Menyediakan konfigurasi template dokumen (sertifikat, piagam, surat resmi) dengan visual PDF marking studio dan flow ekspor data dinamis.

---

## 1. Arsitektur Layout & Navigasi Finder

### A. Konsep Full-Canvas Split View
- **Header Selaras (`h-14` / 56px)**: Tinggi header sidebar dan header konten sebelah kanan dibuat sama persis (`h-14` / 56px) untuk menghasilkan transisi border horizontal yang rapi dan konsisten.
- **Header Sidebar Berimbang (Grid)**: Menggunakan layout grid 3 kolom (`auto - 1fr - auto`) dengan tombol *Back* ke Dashboard SIPAS di sisi kiri dan nama sub-aplikasi **"E-Dokumen"** tepat di tengah.
- **Left Panel (Sidebar Tree Navigation)**:
  1. **Home** (`/document`): Pintu masuk utama dengan ikon *House*.
  2. **Master Dokumen**: Pinned item khusus tepat di bawah Home dengan ikon *upload* berwarna biru.
  3. **Semua Berkas**: Folder utama yang **dapat di-collapse/expand**, dilengkapi tombol *caret toggle* di sisi kanan.
  4. **Pohon Direktori Folder**: Hierarki direktori dengan jarak antar-item yang seragam, indentasi anak sedalam setengah ikon (8px), tombol toggle di sebelah kanan, dan tanpa badge hitungan berkas.
  5. **Tempat Sampah**: Lokasi penampungan berkas sementara dengan pemisah jarak vertikal (`pt-4 border-t`).
  6. **Kapasitas Penyimpanan (Google Drive Style)**: Tampilan non-card minimalis di bawah Tempat Sampah, dilengkapi ikon *cloud* berbobot reguler, indikator persentase penggunaan (*progress bar*), dan teks kapasitas terpakai (non-clickable).
- **Header Content Workspace**:
  - **Navigasi Finder (Back & Next)**:
    - Tombol `<` dan `>` disembunyikan saat berada di **Home**.
    - Tombol muncul saat masuk ke sub-folder atau Master Dokumen dengan dukungan riwayat navigasi internal (*history stack*).
    - Bergaya *flat* (tanpa border/background default; efek hover muncul saat disentuh).
    - Saat tidak ada aksi lanjutan (misal tombol *forward* di awal kunjungan), tombol dibuat transparan (`opacity-25` dan `pointer-events-none`) tanpa kotak latar belakang abu-abu.
  - **Nama Folder / Lokasi**: Teks judul minimalis dan tegas tanpa ikon folder redundan.
  - **Aksi Kanan**: Kolom pencarian berkas (*Search*) dan pengubah tampilan (*Grid* vs *List Table*).

### B. Desain Kartu & Tabel Berkas
- **Kartu Berkas (Grid Card)**:
  - **Kanan Atas**: Badge tipe ekstensi monospace (`PDF`, `DOCX`, `XLSX`).
  - **Tengah**: Judul berkas yang tegas dengan pembatasan 2 baris (*line clamp*). Tidak menampilkan badge tag kategori.
  - **Kiri Bawah**: Ukuran berkas mengalir langsung di bawah nama berkas **tanpa garis border pembatas**.
  - **Kanan Bawah**: Tombol aksi *Pratinjau* (ikon mata) dan *Unduh* (ikon download).
  - Tombol hapus (*Trash*) ditiadakan pada kartu berkas.
- **Tabel Berkas (List View)**:
  - Kolom tabel disederhanakan hanya untuk informasi esensial: **Nama Berkas**, **Ukuran**, **Waktu Diperbarui**, dan **Aksi**.
  - Kolom *Kategori/Tag* dan *Pengunggah* telah ditiadakan.

### C. Standarisasi Penggunaan Komponen `Modal`
Komponen `Modal` (`@/externals/components/popups/Modal`) di sub-aplikasi ini wajib mematuhi interface `typeModalProps`:
- Menggunakan prop **`toHide`** (bukan `setShow`) untuk menutup modal.
- Mengontrol ukuran dan lebar modal melalui utility class **`className`** (misal `className="max-w-4xl"` atau `max-w-md`), bukan dengan prop `size`.
- Menempatkan aksi kontrol tambahan pada **`rightElement`** (header) atau bagian bawah `children`, bukan `footerElement`.
- Menggunakan `variant="plain"` saat menginginkan kontrol penuh pada latar belakang kartu/lembar isi modal.

---

## 2. Struktur Direktori & Komponen

Mengikuti standar arsitektur modular project (`_components/` untuk komponen bersama, `_partials/` untuk komponen single-use):

```text
app/document/
├── README.md                                 # Dokumentasi arsitektur & panduan modul
└── (frontend)/
    ├── layout.tsx                            # Root desktop shell tanpa navbar (Auth + Toast)
    ├── page.tsx                              # Route default: File Explorer View
    ├── _components/                          # Reusable components
    │   ├── types.ts                          # Definisi TypeScript typesafe
    │   ├── documentMockData.ts               # Dataset realistis folder, file, master, & siswa
    │   ├── DocumentExplorerShell.tsx         # Layout controller 2-panel Finder & Nav History
    │   ├── FolderTreeSidebar.tsx             # Panel navigasi pohon direktori & pinned item
    │   ├── VisualMarkingEditorModal.tsx      # Studio visual PDF marking canvas
    │   └── DocumentExportDrawer.tsx          # Drawer wizard ekspor dokumen
    ├── _partials/                            # Komponen single-use File Explorer
    │   ├── FileExplorerToolbar.tsx           # Toolbar Finder nav, search, & view toggle
    │   ├── FileGridView.tsx                  # Tampilan berkas model kartu (grid view)
    │   ├── FileListView.tsx                  # Tampilan berkas model tabel desktop (list view)
    │   ├── UploadFileModal.tsx               # Modal unggah berkas (toHide & max-w-lg)
    │   ├── NewFolderModal.tsx                # Modal buat folder baru (toHide & max-w-md)
    │   └── FilePreviewModal.tsx              # Modal pratinjau dokumen (toHide & max-w-4xl)
    └── master-templates/
        ├── page.tsx                          # Route langsung Master Dokumen
        └── _partials/
            └── MasterTemplateGrid.tsx        # Grid kartu katalog master dokumen (layout kompak tanpa ruang kosong berlebih, border kartu tegas, tanpa animasi hover, tanggal pembaruan di samping ukuran kertas, tombol Preview berikon mata di kiri, ShortAction dropdown 3-titik di kanan, jarak bawah layout luas)
```

---

## 3. Fitur Master Dokumen & Engine Marking Visual

Fitur **Master Dokumen** dirancang untuk kebutuhan pembuatan dokumen cetak massal secara otomatis (seperti Ijazah, Sertifikat Lomba, Piagam Penghargaan, Surat Keterangan Aktif, dan Rapor) menggunakan sistem injeksi data dinamis.

### A. Konsep Kerja Marking Studio
1. **Blanko Dokumen Digital**: File PDF dasar yang sudah memiliki desain/kop sekolah namun belum memiliki data isian siswa.
2. **Tag / Variabel Dinamis**: Token sintaks seperti `{{nama}}`, `{{nisn}}`, `{{kelas}}`, `{{jurusan}}`, `{{predikat}}`, `{{nomor_surat}}`, `{{tanggal}}`.
3. **Sistem Koordinat Relatif Persentase**:
   - Nilai `x` dan `y` disimpan dalam rentang `0 - 100%` terhadap dimensi halaman dokumen.
   - Hal ini memastikan posisi teks injeksi tetap presisi di segala ukuran layar maupun resolusi render PDF server-side.
4. **Anchor Alignment**:
   - `textAlign === 'center'`: Anchor titik berada di tengah teks (`transform: translate(-50%, -50%)`), sangat ideal untuk Nama Siswa dan Juara/Predikat.
   - `textAlign === 'left'`: Anchor titik di kiri (`transform: translate(0, -50%)`), cocok untuk baris formulir atau data isian tabular.
   - `textAlign === 'right'`: Anchor titik di kanan (`transform: translate(-100%, -50%)`), cocok untuk tanggal dan tanda tangan.

### B. Flow Ekspor Dokumen (`DocumentExportDrawer`)
```text
[Katalog Master Dokumen] 
       │ (Klik tombol "Gunakan")
       ▼
[DocumentExportDrawer] 
       ├─ Step 1: Filter Data Sumber (Pilih Tingkat/Kelas, Jurusan, Pencarian Nama/NISN)
       ├─ Step 2: Seleksi Entitas (Pilih siswa individual atau Select-All)
       ├─ Step 3: Live Injected Preview (Data siswa terpilih disubstitusikan ke lembar blanko)
       └─ Step 4: Generate & Download (Output Single Merged PDF atau ZIP File)
```

---

## 4. Roadmap & Rencana Pengembangan Fitur Master Dokumen

Berikut fokus pengembangan lanjutan untuk modul Master Dokumen:

1. **Penyempurnaan Studio Visual Marking (`VisualMarkingEditorModal.tsx`)**:
   - Fitur unggah file blanko PDF / gambar kustom sendiri oleh operator sekolah.
   - Dukungan multi-halaman dokumen (*multi-page PDF marking*).
   - Pengaturan tipografi yang lebih kaya (pilihan *font family*, *letter spacing*, *line height*, warna kustom).
   - *Snap-to-grid* dan garis pemandu perataan (*alignment guides*) horizontal & vertikal pada kanvas.
   - Dukungan *QR Code / Barcode Marking* dinamis untuk verifikasi keaslian dokumen digital.
2. **Katalog & Manajemen Template**:
   - CRUD Master Dokumen (Tambah template baru, duplikasi template, arsipkan template).
   - Pengelompokan kategori template (*Sertifikat*, *Surat Resmi*, *Transkrip Nilai*, *Administrasi Guru*).
3. **Data Source Integration**:
   - Menghubungkan sumber data siswa / guru dari modul Kurikulum & Kesiswaan (bukan sekadar mock data).
   - Fitur pemetaan kolom fleksibel (*custom field mapping*).
4. **Engine Render & Download**:
   - Client-side PDF generation menggunakan `pdf-lib` untuk instan export.
   - Opsi *merge into one PDF* atau *bulk download as ZIP*.

---

## 5. Panduan Transisi ke Backend (Strict FE-First)

Saat user memberikan instruksi untuk integrasi backend:
1. **Migrasi Database (`knex`)**:
   - Tabel `document_folders` (id, parent_id, name, color, entity_id).
   - Tabel `document_files` (id, folder_id, file_name, file_path, file_size, mime_type).
   - Tabel `document_master_templates` (id, title, category, paper_size, orientation, blank_pdf_path, markings_json, entity_id).
2. **Elysia Backend Controllers**:
   - `DocumentFolderController.ts` & `DocumentFileController.ts`.
   - `MasterTemplateController.ts` (CRUD skema marking).
   - `DocumentExportController.ts` (batch injection & ZIP generator).

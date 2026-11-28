# Sub-Aplikasi "Document" (E-Dokumen & Template Marking Engine)

Sub-aplikasi **Document** (`app/document/`) adalah modul pusat repositori berkas terintegrasi dan generator dokumen otomatis (*Document Template & Injection Engine*) untuk ekosistem sekolah digital **Flourish**.

### 🎯 Tujuan & Filosofi Fungsional
1. **Bukan Personal Cloud Storage**: Sub-aplikasi ini **tidak ditujukan** sebagai cloud drive manual untuk unggah file/buat folder secara bebas oleh user.
2. **Pusat Pengelolaan Berkas Terintegrasi**: Berfungsi sebagai repositori sentral untuk mengorganisir, memantau, mempratinjau, dan mengunduh berkas-berkas yang **sudah diunggah otomatis dari berbagai sub-aplikasi Flourish** (seperti modul Kurikulum, Presensi, Jurnal, Tatib, Konseling, dll).
3. **Limitasi Kapasitas Penyimpanan**: Menampilkan kuota kapasitas drive per user/sekolah dengan tampilan ringkas dan elegan bergaya **Google Drive** (icon cloud, meter bar, dan informasi kuota terpakai).
4. **Master Dokumen & Export Engine**: Menyediakan konfigurasi template dokumen (sertifikat, piagam, surat resmi) dengan visual PDF marking studio dan flow ekspor data dinamis.

---

## 1. Arsitektur Layout & Navigasi Finder

### A. Konsep Full-Canvas Split View
- **Header Selaras (`h-14` / 56px)**: Tinggi header sidebar dan header konten sebelah kanan dibuat sama persis (`h-14` / 56px) untuk menghasilkan transisi border horizontal yang rapi dan konsisten.
- **Header Sidebar Berimbang (Grid)**: Menggunakan layout grid 3 kolom (`auto - 1fr - auto`) dengan tombol *Back* ke Dashboard Flourish di sisi kiri dan nama sub-aplikasi **"E-Dokumen"** tepat di tengah.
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
    │   ├── documentTagFields.ts              # Definisi kamus kolom-kolom DB sekolah untuk tag template
    │   ├── documentMockData.ts               # Dataset realistis folder, file, master, & siswa
    │   ├── DocumentExplorerShell.tsx         # Layout controller 2-panel Finder & Nav History
    │   ├── FolderTreeSidebar.tsx             # Panel navigasi pohon direktori dengan garis pandu hierarki (tree guide lines) & icon selektif (Home, Master Dokumen, Semua Berkas, Tempat Sampah, Penyimpanan)
    │   ├── DocumentPrintPreviewModal.tsx     # Modal preview & cetak dokumen (variant plain, filter adaptif, infinite scroll manual, & is_all select)
    │   └── DocumentExportDrawer.tsx          # Re-export alias backward compatibility
    ├── _partials/                            # Komponen single-use File Explorer
    │   ├── FileExplorerToolbar.tsx           # Toolbar Finder nav, search, & view toggle
    │   ├── FileGridView.tsx                  # Tampilan berkas model kartu (grid view)
    │   ├── FileListView.tsx                  # Tampilan berkas model tabel desktop (list view)
    │   ├── UploadFileModal.tsx               # Modal unggah berkas (toHide & max-w-lg)
    │   ├── NewFolderModal.tsx                # Modal buat folder baru (toHide & max-w-md)
    │   └── FilePreviewModal.tsx              # Modal pratinjau dokumen (toHide & max-w-4xl)
    └── master-templates/
        ├── README.md                         # Dokumentasi katalog master template dokumen
        ├── page.tsx                          # Route langsung Master Dokumen
        ├── _partials/
        │   └── MasterTemplateGrid.tsx        # Grid kartu katalog master dokumen bersih (tanpa tanggal & badge, judul & edit berbasis Link)
        └── editor/                           # Halaman Mandiri Studio Marking Master Dokumen
            ├── README.md                     # Dokumentasi studio visual editor
            ├── page.tsx                      # Route entry point /document/master-templates/editor
            └── _partials/
                ├── MasterTemplateEditor.tsx  # Kontainer studio 3-kolom & sinkronisasi data
                ├── StudioHeader.tsx          # App bar studio: navigasi back ArrowLeft standar berbasis Link (open in new tab), label "Form Template Dokumen", zoom slider/scroll flat, pemilih ukuran kertas, tombol Putar 90°, & tombol Simpan
                ├── TagListPanel.tsx          # Panel kiri: background soft-gray (bg-slate-50), judul template inline, upload blanko, Sumber Data Utama, & daftar tag
                ├── CanvasWorkspace.tsx       # Kanvas lembar dokumen bersih dengan bounding box & drag-resize handles
                └── TagInspectorPanel.tsx     # Inspektor tag: nama tag, pemilih kolom DB (optgroup), slider lebar/tinggi, & kode HEX
```

---

## 3. Fitur Master Dokumen & Engine Marking Visual

Fitur **Master Dokumen** dirancang untuk kebutuhan pembuatan dokumen cetak massal secara otomatis (seperti Ijazah, Sertifikat Lomba, Piagam Penghargaan, Surat Keterangan Aktif, dan Rapor) menggunakan sistem injeksi data dinamis.

### A. Konsep Kerja Marking Studio (Halaman Mandiri)
1. **Dukungan Blanko Opsional (PDF / Gambar Background)**:
   - Pengguna dapat mengunggah blanko dokumen fisik/desain asli dalam format PDF atau Gambar (PNG, JPG, SVG, WebP) sebagai latar belakang lembar kerja, ataupun membuat template langsung di atas lembar kertas putih bersih tanpa blanko (**Blanko Bersifat Opsional**).
   - Opsi unggah blanko tersedia di Sidebar Kiri dan kanvas mendukung *drag-and-drop* file. Lembar dokumen kanvas dibuat bersih (*clean sheet*) tanpa placeholder kosong yang mengganggu pandangan isi dokumen.
2. **Halaman Khusus (Bukan Modal)**: Studio visual marking menggunakan layout layar penuh terdedikasi (`/document/master-templates/editor`) dengan app bar atas, daftar tag & blanko di kiri, lembar dokumen di tengah, dan inspektor di kanan. Seleksi tag di kanvas terlindungi dari event bubbling sehingga klik tag di kanvas langsung memfokuskan elemen secara instan dan membuka propertinya di panel inspektor.
3. **Penempatan Tombol Simpan (Top-Right Sticky)**: Tombol *Simpan Template* diletakkan di sudut kanan atas header studio (`.btn-flat` dengan warna `primary`, teks kontras putih, dan ikon disket) dengan status *disabled* saat tidak ada perubahan data (`!isDirty`).
4. **Dimensi Kotak Pembatas (Width & Height)**:
   - Setiap tag memiliki kontrol `width` (lebar persentase 10% - 95%) dan `height` (tinggi persentase 3% - 30%).
   - Terdapat gagang pengubah ukuran (*resize handles*) di sisi kanan, bawah, dan sudut kotak untuk penyesuaian langsung di kanvas.
   - Perataan teks (*text-align* kiri, tengah, kanan) dan perataan vertikal (*top*, *middle*, *bottom*) bekerja presisi di dalam kotak pembatas tersebut.
5. **Warna Teks Kustom & Kode HEX**:
   - Operator dapat mengetikkan kode HEX langsung (misal `#1e293b`, `#2563EB`, `#b45309`) dengan validasi real-time.
   - Dilengkapi swatch pemilih warna sistem (*native color picker*) dan palet preset resmi sertifikat digital.
6. **Tag / Variabel Dinamis**: Kolom database sekolah dinamis dipetakan ke token sintaks seperti `{{nama}}`, `{{nisn}}`, `{{kelas}}`, `{{jurusan}}`, `{{predikat}}`, `{{nomor_surat}}`, `{{tanggal}}`. Kolom yang sama dapat dipakai berulang kali.
7. **Sistem Koordinat Relatif Persentase**:
   - Titik tengah kotak disimpan dalam rentang koordinat `0 - 100%` terhadap dimensi halaman dokumen (`translate(-50%, -50%)`).
   - Hal ini memastikan posisi teks injeksi tetap presisi di segala resolusi layar maupun engine render PDF server-side.

### B. Sistem Tipe Kolom Sumber Data (`field` vs `table`)
Tipe elemen dokumen **melekat langsung secara inheren (*attached*) pada kolom database (`sourceColumn`)** yang dipilih, bukan berupa sakelar manual yang terpisah:
1. **Tipe `field` (Teks Tunggal)**:
   - Melekat pada kolom variabel baris tunggal seperti Nama Siswa (`students.nama`), NISN, Kelas, Jurusan, Nomor Surat, Tanggal, dll.
   - Otomatis menampilkan kontrol teks presisi (perataan horizontal/vertikal, bounding box teks, warna HEX, dan opacity).
2. **Tipe `table` (Tabular Dinamis / Rapor Nilai Siswa)**:
   - Melekat pada kolom berulang (*tabular/iterable*), terutama **Tabel Nilai Rapor Siswa** (`grades.rapor_nilai_table`), Prestasi/Ekstrakurikuler, dan Presensi.
   - Otomatis memicu tampilan kontrol tabular (tinggi tabel, batas overflow, warna header, ukuran font sel, dan daftar kolom rapor).
   - Pada dropdown kamus kolom database, setiap optgroup dan pilihan kolom ditandai dengan ikon serta prefiks tegas (`📊 [Tabel]` vs `📝 [Field]`).

### C. Konfigurasi Tinggi Tabel & Pembuatan Halaman Baru Otomatis (*Auto-Page Overflow*)
1. **Penentuan Tinggi Tabel (`tag.height`)**:
   - Tinggi tabel dapat ditentukan secara presisi melalui slider (15% hingga 75% tinggi halaman) atau dengan menarik gagang *resize-bottom* langsung pada kanvas.
   - Sistem secara otomatis menghitung daya tampung baris (*row capacity*) yang pas di dalam area tinggi tersebut.
2. **Pembuatan Halaman Baru Otomatis (*Auto-Page Creation on Overflow*)**:
   - Jika jumlah data baris nilai siswa melampaui kapasitas tinggi yang ditentukan (*content over*), sistem **secara otomatis membuat halaman baru (Halaman 2, 3, dst.)**.
   - Baris yang tidak muat di Halaman 1 akan dialirkan secara mulus ke halaman berikutnya.
   - **Header Tabel Diulang Otomatis (*Repeated Table Headers*)**: Di halaman lanjutan, header tabel otomatis dicetak ulang di bagian atas tabel agar mematuhi standar format rapor resmi pendidikan.
   - Lembar dokumen ditampilkan secara bersusun (*stacked sheets*) di kanvas studio dengan indikator status halaman dan tombol navigasi cepat.

### D. Konfigurasi Muncul di Seluruh Halaman (`showOnAllPages`)
Fitur ini mengatasi kebutuhan elemen dokumen yang harus selalu tercetak di setiap lembar:
1. **Kop Surat / Header**: Kepala surat resmi sekolah yang harus muncul di halaman pertama maupun halaman lanjutan.
2. **Watermark / Cap Air**: Teks instansi transparan (misal *"RAHASIA"*, *"SALINAN RESMI"*, *"SMK TI NUSANTARA"*) dengan slider *opacity* (5% - 100%) yang otomatis tercetak di semua halaman.
3. **Footer & Titimangsa**: Catatan kaki, nomor halaman, atau pengesahan dokumen yang harus hadir konsisten di setiap lembar.
4. **Perilaku Seleksi & Sinkronisasi**: Mengedit atau memindahkan tag dengan `showOnAllPages: true` di salah satu halaman akan otomatis menyinkronkan posisinya di seluruh halaman secara global.

### E. Flow Preview & Cetak Dokumen (`DocumentPrintPreviewModal`)
```text
[Katalog Master Dokumen] 
       │ (Klik pada gambar pratinjau lembar kartu atau opsi "Preview & Cetak")
       ▼
[DocumentPrintPreviewModal (variant="plain")] 
       ├─ Step 1: Filter Adaptif Sumber Data Utama
       │    ├─ Siswa: Kelas/Rombel, Jurusan, Tingkat, & Pencarian Nama/NISN
       │    ├─ Kelas: Tingkat, Jurusan, Gedung, & Pencarian Rombel/Ruang/Wali
       │    └─ Guru / GTK: Status Kepegawaian (PNS/PPPK/Honorer), Mapel, & NIP/Nama
       ├─ Step 2: Paginasi Manual Infinite Scroll ("Tampilkan Selebihnya")
       │    └─ Data ditampilkan per batch (6 data), tombol klik manual untuk memuat batch selanjutnya
       ├─ Step 3: Checkbox "Pilih Semua" Menjangkau Seluruh Data (Antisipasi API)
       │    ├─ Memilih seluruh hasil filter (bukan hanya lembar saat ini)
       │    └─ Menyiapkan kontrak state API: is_all: true / is_all: false (dengan item_ids)
       ├─ Step 4: Live Injected Preview & Navigasi Multi-Halaman
       │    ├─ Injeksi real-time nilai dari record yang aktif diklik
       │    ├─ Navigasi lembar tabel dinamis (Halaman 1, 2, dst. untuk rapor)
       │    └─ Render blanko background & penempatan posisi tag presisi
       └─ Step 5: Format Output & Eksekusi (Single Merged PDF, ZIP File, atau Cetak Langsung)
```

### F. Tampilan Kartu Bersih & Navigasi Berbasis Link (Open in New Tab)
1. **Desain Kartu Katalog Bersih**:
   - Kartu template dokumen pada `MasterTemplateGrid` disederhanakan: informasi tanggal dan badge dataset dihilangkan agar fokus pada pratinjau lembar dan judul dokumen.
   - Hanya menampilkan spesifikasi esensial ukuran dan orientasi kertas (`A4 • Landscape` / `A4 • Portrait`).
2. **Dukungan Klik Kanan "Open in New Tab"**:
   - Seluruh elemen navigasi di sub-aplikasi E-Dokumen (tombol *Tambah Master*, judul kartu template, menu *Edit* pada dropdown 3-titik, tombol kembali di header studio, serta item sidebar *Home*, *Master Dokumen*, dan pohon folder) menggunakan komponen Next.js **`<Link>`** dengan atribut `href` native.
   - Operator sekolah dapat mengklik kanan untuk membuka di tab baru (*Open link in new tab*), klik tengah (*middle-click*), atau Ctrl/Cmd + klik tanpa kehilangan konteks kerja saat ini.

---

## 4. Roadmap & Rencana Pengembangan Fitur Master Dokumen

Berikut fokus pengembangan lanjutan untuk modul Master Dokumen:

1. **Penyempurnaan Studio Visual Marking (`editor/page.tsx`)**:
   - Fitur unggah file blanko PDF / gambar kustom sendiri oleh operator sekolah.
   - Dukungan multi-halaman dokumen (*multi-page PDF marking*).
   - Pengaturan tipografi lanjutan (*letter spacing*, *line height*, *font upload*).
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

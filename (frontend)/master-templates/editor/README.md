# Studio Editor Master Template Dokumen

Dokumentasi arsitektur, panduan desain, dan spesifikasi fungsional untuk editor visual master template dokumen (`/document/master-templates/editor`).

---

## 1. Overview & Tujuan

Halaman **Studio Editor Master Template** dirancang sebagai antarmuka visual terpadu (*3-Panel Marking Studio*) untuk menyusun dan mengonfigurasi penempatan data dinamis (seperti data siswa, nomor induk, nilai, tanggal, predikat, dan tabel rapor) pada template dokumen cetak resmi (Sertifikat, Piagam, Ijazah, Surat Resmi, Kartu Siswa, Rapor).

### Sasaran & Preferensi Desain
- **Header Berstandar**: Tinggi `h-14`, label "Form Template Dokumen", dan tombol kembali menggunakan **`ArrowLeftIcon`** (`←`) berbasis Next.js **`<Link href="/document/master-templates">`** yang mendukung klik kanan *"Open link in new tab"*.
- **Keseimbangan Simetri 3-Panel**: Header atas yang ramping (`h-14`), mengapit kanvas dokumen gelap (*dark dotted grid*) dengan dua panel sisi samping (kiri: daftar tag & blanko; kanan: inspektor properti tag) yang memiliki skema latar belakang *soft slate* (`bg-slate-50`), header rata horizontal setinggi `min-h-[40px]`, divider *inset non-edge*, dan kartu-kartu pengaturan putih bersih (`bg-white border border-slate-200/80 shadow-2xs`).
- **Zero-Clutter & Micro-Interactions**: Kontrol yang intuitif dengan slider + steppers tombol `[-]` dan `[+]`, *quick chip presets*, tombol duplikasi cepat, dan tombol pemusatan posisi horizontal 1-klik (*Center X 50%*).

---

## 2. Fitur & User Flow

1. **Pengaturan Identitas, Blanko & Dataset (Panel Kiri)**:
   - **Nama Template**: Teks judul yang dapat diklik langsung untuk mengedit secara inline (*click-to-edit*).
   - **Unggah Blanko (Opsional)**: Dropzone bergaris putus-putus (*dashed border*) untuk file blanko PDF atau Gambar (PNG, JPG, SVG, WebP) sebagai latar belakang cetak.
   - **Sumber Data Utama**: Tepat di sisi kiri bawah bagian unggah blanko (tanpa tanda kurung). Pengguna dapat memilih entitas data utama dokumen:
     - **Siswa / Peserta Didik**: Contoh: Rapor, sertifikat, kartu pelajar, atau biodata siswa.
     - **Rombel / Kelas & Ruangan**: Contoh: Stiker pintu kelas, plang ruangan, denah, atau jadwal rombel.
     - **Guru & Tenaga Kependidikan**: Contoh: Kartu pegawai, SK penugasan, atau sertifikat workshop.
   - **Daftar Tag**: Menampilkan semua tag yang telah ditempatkan pada dokumen dengan penomoran inline (`1. Tag Nama`), kode kolom data flat, dan tombol hapus. Tombol `+ Tambah Tag` selalu siap di header. Tag baru otomatis mengambil kolom default yang sesuai dengan jenis dataset aktif.

2. **Kanvas Interaktif Dokumen (Panel Tengah)**:
   - Kanvas berlatar belakang grid dot gelap dengan orientasi Portrait / Landscape.
   - Pilihan ukuran kertas: **A4**, **F4 / Folio**, **Letter**, **Legal**, dan **A3**.
   - Rotasi 90° incremental (`0°`, `90°`, `180°`, `270°`).
   - Fitur zoom kanvas interaktif via slider, tombol stepper (+/- 5%), gesture pinch trackpad, atau shortcut Ctrl/Cmd + Wheel.
   - **Focal Point Zoom**: Zoom kini otomatis berpusat pada posisi kursor mouse (atau titik tengah viewport jika menggunakan tombol header) sehingga dokumen tidak terdorong/fokus ke sudut kiri atas saat diperbesar.
   - **Full Reach Scroll**: Kanvas dapat digeser/di-scroll penuh ke segala arah tanpa ada area dokumen yang terpotong saat diperbesar >120%.
   - Drag-and-drop tag langsung pada kanvas, dilengkapi resize-handle di sisi kanan dan bawah untuk menentukan kotak pembatas (*bounding box*).

3. **Inspektor Properti Tag (Panel Kanan)**:
   - **Header Sejajar**: Tinggi `min-h-[40px]`, label "Properti Tag", tombol `Duplikat` (menyalin tag dengan posisi bergeser), dan tombol `Hapus`.
   - **State Kosong Bersih & Minimalis**: Ketika belum ada tag terpilih, hanya menampilkan ikon dan teks sederhana "Tidak Ada Tag Terpilih" tanpa kartu atau informasi berlebih.
   - **Bebas Badge Redundan**: Tampilan bersih tanpa badge tipe teks, dimensi, atau kolom DB.
   - **Kartu Sumber Data & Label**: Nama tag, dropdown pemilihan kolom database Flourish berkategori, kode token tag (`{{nama}}`), pratinjau teks (*sample value*), dan toggle *Muncul di Semua Halaman* (multi-page repeating).
   - **Kartu Format Tipografi**: Pilihan font (Helvetica, Times-Roman, Courier), ukuran font dengan slider + stepper `[-] / [+]` + preset chips (`10`, `12`, `14`, `16`, `20`, `28`, `36`), tombol *Tebal* & *Miring*, serta perataan horizontal (Kiri, Tengah, Kanan) dan vertikal (Atas, Tengah, Bawah).
   - **Kartu Warna & Transparansi**: Pemilih warna sistem (*native color picker*) + input kode HEX + 8 preset swatch warna resmi + slider transparansi/opacity bersih tanpa icon.
   - **Kartu Kotak Pembatas (Bounding Box)**: Pengatur lebar & tinggi kotak pembatas teks dengan slider dan tombol preset cepat (`30%`, `50%`, `70%`, `90%`, `Auto`).
   - **Kartu Posisi Presisi (%)**: Koordinat X dan Y dengan stepper geser 1% per klik, serta tombol 1-klik *Pusatkan X (50%)* untuk meletakkan nama/judul tepat di tengah dokumen.
   - **Mode Khusus Tabel Rapor**: Jika tag bertipe tabel, otomatis beralih ke konfigurasi tinggi tabel, estimasi kapasitas baris per lembar (*auto-overflow multi-page*), lebar tabel, warna header kolom, dan ringkasan kolom rapor.

---

## 3. Struktur Komponen & Berkas

```text
app/document/(frontend)/master-templates/editor/
├── README.md                           # Dokumentasi spesifikasi halaman editor
├── page.tsx                            # Route entry point (/document/master-templates/editor)
└── _partials/
    ├── MasterTemplateEditor.tsx        # State container utama, navigasi back, & sync data
    ├── StudioHeader.tsx                # App bar atas: Form Template Dokumen, tombol back ArrowLeft berbasis Link (open in new tab), zoom, kertas, rotasi, & simpan
    ├── TagListPanel.tsx                # Panel sisi kiri: edit judul, blanko upload, Sumber Data Utama, & daftar tag
    ├── CanvasWorkspace.tsx             # Panel tengah: lembar dokumen kanvas interaktif, focal zoom, & drag-resize
    └── TagInspectorPanel.tsx           # Panel sisi kanan: inspektor properti tag, format tipografi, warna, dimensi, koordinat, & ringkasan dokumen
```

---

## 4. Integrasi Backend & Database (Persiapan Tahap Lanjut)

- **Frontend-First**: Saat ini state dikelola menggunakan React state dengan penyimpanan lokal sementara via `documentMockData.ts` (`saveMasterTemplateToStorage`).
- **Skema Payload Template**:
  ```typescript
  interface MasterDocumentTemplate {
    id: string;
    title: string;
    category: string;
    datasetType?: 'siswa' | 'kelas' | 'guru'; // Data primer cetak per lembar
    paperSize: 'A4' | 'F4' | 'Letter' | 'Legal' | 'A3';
    orientation: 'landscape' | 'portrait';
    rotation?: number;
    blankPdfUrl?: string;
    blankFileName?: string;
    markings: MarkingTag[];
    updatedAt: string;
  }
  ```
- **Kamus Kolom Database**: Didefinisikan dalam `documentTagFields.ts` (`AVAILABLE_DB_TAG_COLUMNS`) yang mencakup kolom data siswa (`students.*`), data ruang & kelas (`classes.*`, `rooms.*`), data guru (`teachers.*`), nilai rapor, dan profil sekolah.

---

## 5. State Management & Business Rules

1. **Indikator Perubahan (*isDirty*)**:
   - Tombol "Simpan Template" di header dinonaktifkan (`opacity-40` & `pointer-events-none`) saat `isDirty: false`.
   - Menambahkan tag baru, mengubah posisi/dimensi, mengubah font/warna, atau mengganti blanko langsung mengubah `isDirty: true` dan mengaktifkan tombol simpan.
2. **Duplikasi Tag Cerdas**:
   - Fungsi `handleDuplicateTag` menyalin seluruh atribut tag aktif (font, ukuran, warna, perataan, kotak pembatas) dan menempatkannya dengan sedikit offset `+3%` pada koordinat X dan Y agar langsung terlihat di kanvas.
3. **Penyaringan Kolom Database Dinamis**:
   - Berdasarkan `datasetType` aktif, dropdown kolom database Flourish pada panel kanan otomatis hanya menampilkan kategori dan kolom yang relevan (misal kolom ruang/gedung/wali kelas saat mode `kelas`, atau kolom NISN/nama orang tua/nilai rapor saat mode `siswa`).
4. **Penyelarasan Desain Kiri-Kanan**:
   - Latar belakang: `bg-slate-50` dengan border pembatas `border-slate-200/80`.
   - Header bar internal: tinggi seragam `min-h-[40px] px-3.5 pt-2 pb-2.5`, divider inset horizontal `mx-3.5 border-b border-slate-200/90`.
   - Kartu pengaturan: `bg-white rounded border border-slate-200/80 shadow-2xs p-3 space-y-2.5`.

---

## 6. Roadmap & Catatan Pengembangan

- [x] Sinkronisasi styling panel kanan agar identik dengan preferensi panel kiri & header.
- [x] Penambahan fitur duplikasi tag cepat (*quick duplicate*).
- [x] Penambahan field Sumber Data Utama di sisi kiri bawah unggah blanko (tanpa tanda kurung).
- [x] Kolom database Flourish dinamis per jenis dataset (Siswa, Kelas/Ruang, Guru/GTK).
- [x] Integrasi ekspor multi-entitas (Siswa vs Rombel/Kelas) pada DocumentExportDrawer.
- [x] Penambahan stepper ukuran font & tombol preset ukuran huruf standar.
- [x] Penambahan tombol 1-klik *Pusatkan X (50%)* untuk sertifikat/piagam.
- [x] Tampilan empty state minimalis & bersih tanpa kartu ekstra.
- [x] Focal point zoom (zoom berpusat pada posisi kursor mouse atau tengah viewport).
- [x] Dukungan text selection di seluruh modul dokumen.
- [x] Standardisasi tombol back header menggunakan ikon panah `ArrowLeftIcon` (`←`) menggantikan `CaretLeftIcon`.
- [x] Migrasi seluruh navigasi ke Next.js `<Link>` agar pengguna dapat melakukan klik kanan *"Open link in new tab"*.
- [ ] Dukungan shortcut keyboard (misal: `Del`/`Backspace` untuk hapus tag aktif, tombol panah untuk fine-tune posisi).
- [ ] Integrasi endpoint API penyimpanan template ke backend database saat instruksi backend diberikan.

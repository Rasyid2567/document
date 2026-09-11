export type ViewMode = 'grid' | 'list';
export type ExplorerActiveTab = 'files' | 'master-templates';

export interface FolderNode {
  id: string;
  name: string;
  parentId: string | null;
  color?: string;
  children?: FolderNode[];
  itemCount: number;
  sizeFormatted: string;
  updatedAt: string;
}

export type FileCategory = 'certificate' | 'document' | 'curriculum' | 'administration' | 'archive' | 'general';

export interface FileItem {
  id: string;
  name: string;
  extension: 'pdf' | 'docx' | 'xlsx' | 'pptx' | 'jpg' | 'png' | 'zip';
  mimeType: string;
  sizeBytes: number;
  sizeFormatted: string;
  folderId: string;
  category: FileCategory;
  isStarred?: boolean;
  tags: string[];
  uploadedBy: string;
  updatedAt: string;
  url?: string;
}

export type TagColumnType = 'field' | 'table';

export interface TableColumnDef {
  key: string;
  label: string;
  widthPercent?: number;
  align?: 'left' | 'center' | 'right';
}

export interface TableTagConfig {
  columns: TableColumnDef[];
  maxHeightPercent?: number; // % of page height (e.g. 35 - 70%)
  headerBg?: string;
  borderColor?: string;
  fontSize?: number;
  rowHeight?: number; // approx row height in px
  sampleRows?: Record<string, any>[];
}

export interface MarkingTag {
  id: string;
  name?: string; // Human label, e.g. 'Nama Lengkap Siswa'
  sourceColumn?: string; // Database column, e.g. 'students.nama' or 'grades.rapor_nilai_table'
  tagKey: string; // Token placeholder, e.g. '{{nama}}'
  label?: string; // Backwards compatibility fallback
  type?: TagColumnType; // 'field' (default) or 'table'
  showOnAllPages?: boolean; // Repeat on every page (Header, Footer, Watermark)
  pageNumber?: number; // Page target if not repeating (1-indexed, default 1)
  sampleValue: string;
  x: number; // percentage 0 - 100
  y: number; // percentage 0 - 100
  width?: number; // percentage 5 - 100
  height?: number; // percentage 2 - 80
  fontSize: number; // pt
  fontFamily: 'Helvetica' | 'Times-Roman' | 'Courier';
  textAlign: 'left' | 'center' | 'right';
  verticalAlign?: 'top' | 'middle' | 'bottom';
  fontWeight: 'normal' | 'bold';
  fontStyle: 'normal' | 'italic';
  color: string;
  opacity?: number; // 0.0 - 1.0 (ideal for watermarks)
  tableConfig?: TableTagConfig;
}

export type TemplateDatasetType = 'siswa' | 'kelas' | 'guru';

export interface MasterDocumentTemplate {
  id: string;
  title: string;
  description: string;
  category: 'Sertifikat' | 'Piagam' | 'Surat Resmi' | 'Kelulusan' | 'Kartu Siswa' | 'Rapor' | 'Label & Stiker';
  datasetType?: TemplateDatasetType; // 'siswa' (default) | 'kelas' | 'guru'
  paperSize: 'A4' | 'F4' | 'Letter' | 'Legal' | 'A3';
  orientation: 'landscape' | 'portrait';
  rotation?: number; // 0 | 90 | 180 | 270
  blankPdfUrl?: string;
  blankFileType?: 'pdf' | 'image';
  blankFileName?: string;
  blankFileSize?: string;
  markings: MarkingTag[];
  updatedAt: string;
  usageCount: number;
  author: string;
}

export interface StudentGradeItem {
  no: number;
  mapel: string;
  kkm?: number;
  nilai: number;
  predikat: string;
  capaian: string;
}

export interface StudentDataSource {
  id: number;
  nama: string;
  nisn: string;
  kelas: string;
  jurusan: string;
  predikat: string;
  nomorSurat: string;
  tanggal: string;
  tempatLahir: string;
  tanggalLahir: string;
  gradesTable?: StudentGradeItem[];
  attendance?: { sakit: number; izin: number; alpa: number };
}

export interface ClassDataSource {
  id: number;
  name: string;
  shortName: string;
  level: string;
  major: string;
  majorCode: string;
  roomName: string;
  roomCode: string;
  building: string;
  capacity: string;
  studentCount: number;
  homeroomTeacher: string;
  homeroomNip: string;
  homeroomPhone: string;
  classLeader: string;
  academicYear: string;
  semester: string;
}

export interface ExportFilterParams {
  tingkat: string;
  kelas: string;
  jurusan: string;
  searchQuery: string;
  format: 'merged_pdf' | 'zip_pdf';
}

export interface TeacherDataSource {
  id: number;
  nama: string;
  nip: string;
  nuptk: string;
  jabatan: string;
  mapel: string;
  pangkat: string;
  pendidikan: string;
  statusKepegawaian: 'PNS' | 'PPPK' | 'Honorer / GTT';
  nomorSk: string;
  tanggalSk: string;
  kontak: string;
  email: string;
}

export interface DocumentExportPayload {
  template_id: string;
  dataset_type: TemplateDatasetType;
  is_all: boolean;
  item_ids: number[];
  format: 'merged_pdf' | 'zip_pdf' | 'print';
  filter_params?: Record<string, any>;
  total_selected: number;
}


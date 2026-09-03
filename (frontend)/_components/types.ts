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

export interface MarkingTag {
  id: string;
  tagKey: string; // e.g. '{{nama}}', '{{nisn}}'
  label: string;
  sampleValue: string;
  x: number; // percentage 0 - 100
  y: number; // percentage 0 - 100
  width?: number; // percentage 0 - 100 or auto
  fontSize: number; // pt
  fontFamily: 'Helvetica' | 'Times-Roman' | 'Courier';
  textAlign: 'left' | 'center' | 'right';
  fontWeight: 'normal' | 'bold';
  fontStyle: 'normal' | 'italic';
  color: string;
}

export interface MasterDocumentTemplate {
  id: string;
  title: string;
  description: string;
  category: 'Sertifikat' | 'Piagam' | 'Surat Resmi' | 'Kelulusan' | 'Kartu Siswa';
  paperSize: 'A4' | 'F4';
  orientation: 'landscape' | 'portrait';
  blankPdfUrl: string;
  markings: MarkingTag[];
  updatedAt: string;
  usageCount: number;
  author: string;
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
}

export interface ExportFilterParams {
  tingkat: string;
  kelas: string;
  jurusan: string;
  searchQuery: string;
  format: 'merged_pdf' | 'zip_pdf';
}

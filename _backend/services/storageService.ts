import crypto from 'crypto';
import * as fs from 'fs';
import { join, resolve, extname } from 'path';
import be from '@/externals/utils/be';
import { db } from '@/externals/utils/db';

export const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB
export const DEFAULT_QUOTA_BYTES = Number(process.env.DOCUMENT_STORAGE_QUOTA_BYTES || 1024 * 1024 * 1024); // 1 GB

const ALLOWED_EXTENSIONS = new Set([
  'pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx',
  'jpg', 'jpeg', 'png', 'webp', 'svg', 'gif', 'zip', 'txt', 'csv',
]);

const EXTENSION_MIME_MAP: Record<string, string> = {
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ppt: 'application/vnd.ms-powerpoint',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  svg: 'image/svg+xml',
  gif: 'image/gif',
  zip: 'application/zip',
  txt: 'text/plain',
  csv: 'text/csv',
};

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const idx = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, idx);
  return `${idx === 0 ? value : value.toFixed(2)} ${units[idx]}`;
}

export function sanitizeFilename(filename: string): string {
  const base = filename.split(/[/\\]/).pop() || 'file';
  return base.replace(/[^\w.\-\s()]/g, '_').trim() || 'file';
}

export function resolveStorageAbsolutePath(storagePath: string): string {
  const storageRoot = resolve(process.cwd(), 'storage');
  const cleanRel = storagePath.replace(/^\/+/, '').replace(/^storage\//, '');
  const fullPath = resolve(storageRoot, cleanRel);
  if (!fullPath.startsWith(storageRoot)) {
    be.abort(400, 'Path penyimpanan tidak valid.');
  }
  return fullPath;
}

export interface StoredFileResult {
  uuid: string;
  originalName: string;
  extension: string;
  mimeType: string;
  sizeBytes: number;
  sizeFormatted: string;
  storagePath: string;
  checksumSha256: string;
}

export async function storeUploadedFile(file: File): Promise<StoredFileResult> {
  if (!(file instanceof File) || file.size === 0) {
    be.abort(422, 'Berkas tidak boleh kosong.');
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    be.abort(422, `Ukuran berkas melebihi batas maksimal (${formatBytes(MAX_FILE_SIZE_BYTES)}).`);
  }

  const originalName = sanitizeFilename(file.name || 'document');
  const rawExt = extname(originalName).replace('.', '').toLowerCase();
  const extension = rawExt || 'bin';

  if (!ALLOWED_EXTENSIONS.has(extension)) {
    be.abort(422, `Ekstensi berkas ".${extension}" tidak diizinkan.`);
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const checksumSha256 = crypto.createHash('sha256').update(buffer).digest('hex');
  const uuid = crypto.randomUUID();

  const now = new Date();
  const year = String(now.getFullYear());
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const relativePath = `document/files/${year}/${month}/${uuid}.${extension}`;

  be.writeFile(buffer, relativePath);

  const mimeType = file.type && file.type !== 'application/octet-stream'
    ? file.type
    : (EXTENSION_MIME_MAP[extension] || 'application/octet-stream');

  return {
    uuid,
    originalName,
    extension,
    mimeType,
    sizeBytes: buffer.length,
    sizeFormatted: formatBytes(buffer.length),
    storagePath: relativePath,
    checksumSha256,
  };
}

export function readStoredFile(storagePath: string): Buffer | null {
  const fullPath = resolveStorageAbsolutePath(storagePath);
  if (!fs.existsSync(fullPath)) return null;
  return fs.readFileSync(fullPath);
}

export function deleteStoredFile(storagePath: string): void {
  const fullPath = resolveStorageAbsolutePath(storagePath);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
}

export async function getStorageQuota(ownerId?: number, entityId?: number) {
  const qb = db.document.table('document_files').whereNull('deleted_at');
  if (entityId) qb.where('entity_id', entityId);
  if (ownerId) qb.where('owner_id', ownerId);

  const stats = await qb
    .select(
      db.document.raw('COALESCE(SUM(size_bytes), 0) as total_bytes'),
      db.document.raw('COUNT(*) as file_count')
    )
    .first();

  const usedBytes = Number((stats as any)?.total_bytes ?? 0);
  const fileCount = Number((stats as any)?.file_count ?? 0);
  const limitBytes = DEFAULT_QUOTA_BYTES;
  const percentage = limitBytes > 0 ? Math.min(100, Number(((usedBytes / limitBytes) * 100).toFixed(2))) : 0;

  return {
    usedBytes,
    usedFormatted: formatBytes(usedBytes),
    limitBytes,
    limitFormatted: formatBytes(limitBytes),
    percentage,
    fileCount,
  };
}

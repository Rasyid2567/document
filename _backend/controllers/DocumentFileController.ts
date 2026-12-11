import { Elysia } from "elysia";
import be from "@/externals/utils/be";
import { db } from "@/externals/utils/db";
import { LoadAuth } from "@/internals/utils/elysia";
import { guardedAuth } from "@/externals/utils/elysia";
import { logActivityAfterHandle, logActivityBeforeHandle } from "@/internals/utils/activityLog";
import {
  deleteStoredFile,
  formatBytes,
  getStorageQuota,
  readStoredFile,
  storeUploadedFile,
} from "../services/storageService";
import {
  applyFileAccessScope,
  canAccessResource,
  requireResourceAccess,
} from "../services/accessService";

function formatFileRecord(row: any) {
  return {
    ...row,
    sizeBytes: Number(row.size_bytes ?? 0),
    sizeFormatted: formatBytes(Number(row.size_bytes ?? 0)),
    previewUrl: `/document/api/files/${row.id}/preview`,
    downloadUrl: `/document/api/files/${row.id}/download`,
  };
}

function parseJsonOrCsvArray(value: any): string[] {
  if (!value) return [];
  if (Array.isArray(value)) return value.map(String).filter(Boolean);
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        return Array.isArray(parsed) ? parsed.map(String).filter(Boolean) : [];
      } catch {
        // fallback to comma-separated
      }
    }
    return trimmed.split(',').map((s) => s.trim()).filter(Boolean);
  }
  return [];
}

function parseJsonObject(value: any): Record<string, any> {
  if (!value) return {};
  if (typeof value === 'object' && !Array.isArray(value)) return value;
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  }
  return {};
}

const DocumentFileController = new Elysia()
  .use(LoadAuth)
  .group('/files', (group) => group.guard({ beforeHandle: guardedAuth }, (app) => {

    app.get('/', async ({ auth, ca, query }) => {
      const qb = db.document.table('document_files as df')
        .leftJoin('document_folders as dfo', 'df.folder_id', 'dfo.id')
        .whereNull('df.deleted_at')
        .select(
          'df.*',
          'dfo.name as folder_name',
          'dfo.code as folder_code'
        )
        .appendOrderBy('df.updated_at', 'desc');

      applyFileAccessScope(qb, auth.user, ca, 'df');

      if (String(query?.trashed) === 'true') {
        qb.whereNotNull('df.trashed_at');
      } else {
        qb.whereNull('df.trashed_at');
      }

      if (query?.folder_id) {
        qb.where('df.folder_id', Number(query.folder_id));
      } else if (query?.folder_code) {
        qb.where('dfo.code', String(query.folder_code));
      }

      if (query?.category) {
        qb.where('df.category', String(query.category));
      }
      if (query?.source_app) {
        qb.where('df.source_app', String(query.source_app));
      }
      if (String(query?.starred) === 'true') {
        qb.where('df.is_starred', true);
      }

      const result = await qb.paginate(query, {
        searchableCols: ['df.name', 'df.original_name', 'df.category', 'df.source_app'],
        dateCols: ['df.created_at', 'df.updated_at'],
      });

      return {
        ...result,
        data: result.data.map(formatFileRecord),
      };
    }, {
      beforeHandle: ({ ca }) => {
        if (!ca({ 'document@berkas': ['read'] })) return be.abort(403);
      }
    });

    app.get('/quota', async ({ auth, query }) => {
      const scope = String(query?.scope || 'user');
      const ownerId = scope === 'all' ? undefined : auth.user?.id;
      const quota = await getStorageQuota(ownerId);
      return { data: quota };
    }, {
      beforeHandle: ({ ca }) => {
        if (!ca({ 'document@berkas': ['read'] })) return be.abort(403);
      }
    });

    app.get('/:id', async ({ params, auth, ca }) => {
      const fileId = Number(params.id);
      const file = await requireResourceAccess(auth.user, ca, 'file', fileId, 'read');
      return { data: formatFileRecord(file) };
    }, {
      beforeHandle: ({ ca }) => {
        if (!ca({ 'document@berkas': ['read'] })) return be.abort(403);
      }
    });

    app.post('/upload', async ({ body, auth, ca }) => {
      const payload = body as Record<string, any>;
      const uploadedFile = payload?.file;

      if (!(uploadedFile instanceof File)) {
        be.abort(422, 'Field "file" wajib berupa berkas yang valid.');
      }

      // Resolve target folder if provided
      let folderId: number | null = null;
      if (payload?.folder_id) {
        folderId = Number(payload.folder_id);
        const access = await canAccessResource(auth.user, ca, 'folder', folderId, 'read');
        if (!access.allowed) be.abort(403, 'Anda tidak memiliki akses ke folder tujuan.');
      } else if (payload?.folder_code) {
        const folder = await db.document.table('document_folders')
          .where('code', String(payload.folder_code))
          .whereNull('deleted_at')
          .first();
        if (!folder) be.abort(422, `Folder "${payload.folder_code}" tidak ditemukan.`);
        folderId = folder.id;
      }

      const stored = await storeUploadedFile(uploadedFile);

      const allowedVisibility = ['private', 'role', 'entity', 'public'];
      const visibility = allowedVisibility.includes(payload?.visibility) ? payload.visibility : 'private';
      const displayName = payload?.name && String(payload.name).trim()
        ? String(payload.name).trim()
        : stored.originalName;

      const tags = parseJsonOrCsvArray(payload?.tags);
      const meta = parseJsonObject(payload?.meta);

      const created = await db.document.table('document_files').create({
        uuid: stored.uuid,
        folder_id: folderId,
        entity_id: payload?.entity_id ? Number(payload.entity_id) : null,
        owner_id: auth.user?.id ?? null,
        name: displayName,
        original_name: stored.originalName,
        extension: stored.extension,
        mime_type: stored.mimeType,
        size_bytes: stored.sizeBytes,
        storage_path: stored.storagePath,
        checksum_sha256: stored.checksumSha256,
        category: payload?.category ? String(payload.category) : 'general',
        source_app: payload?.source_app ? String(payload.source_app) : 'document',
        tags: JSON.stringify(tags),
        meta: JSON.stringify({
          ...meta,
          uploadedByName: auth.user?.name || auth.user?.username || 'System',
        }),
        visibility,
      });

      return {
        data: formatFileRecord(created),
        message: 'Berkas berhasil diunggah dan disimpan!',
      };
    }, {
      beforeHandle: ({ ca }) => {
        if (!ca({ 'document@berkas': ['create'] })) return be.abort(403);
      },
      afterHandle: logActivityAfterHandle(async ({ response }) => {
        const file = (response as any)?.data;
        if (!file) return;
        return {
          title: `Mengunggah berkas "${file.name}"`,
          jenisData: 'document_file',
          detailUrl: file.folder_id ? `/document?folder=${file.folder_id}` : '/document',
        };
      })
    });

    app.patch('/:id', async ({ params, body, auth, ca }) => {
      const fileId = Number(params.id);
      await requireResourceAccess(auth.user, ca, 'file', fileId, 'write');

      const payload = body as Record<string, any>;
      const updateData: Record<string, any> = { updated_at: new Date() };

      if (payload?.name && String(payload.name).trim()) {
        updateData.name = String(payload.name).trim();
      }
      if (payload?.folder_id !== undefined) {
        updateData.folder_id = payload.folder_id ? Number(payload.folder_id) : null;
      }
      if (payload?.category) {
        updateData.category = String(payload.category);
      }
      if (payload?.tags !== undefined) {
        updateData.tags = JSON.stringify(parseJsonOrCsvArray(payload.tags));
      }
      if (payload?.meta !== undefined) {
        updateData.meta = JSON.stringify(parseJsonObject(payload.meta));
      }
      if (payload?.is_starred !== undefined) {
        updateData.is_starred = Boolean(payload.is_starred);
      }
      if (['private', 'role', 'entity', 'public'].includes(payload?.visibility)) {
        updateData.visibility = payload.visibility;
      }

      await db.document.table('document_files')
        .where('id', fileId)
        .whereNull('deleted_at')
        .update(updateData);

      const updated = await db.document.table('document_files').where('id', fileId).first();
      return { data: formatFileRecord(updated), message: 'Metadata berkas berhasil diperbarui!' };
    }, {
      beforeHandle: ({ ca }) => {
        if (!ca({ 'document@berkas': ['update'] })) return be.abort(403);
      }
    });

    app.get('/:id/preview', async ({ params, auth, ca }) => {
      const fileId = Number(params.id);
      const file = await requireResourceAccess(auth.user, ca, 'file', fileId, 'read');
      const buffer = readStoredFile(file.storage_path);
      if (!buffer) return be.abort(404, 'Berkas fisik tidak ditemukan di penyimpanan.') as never;

      return new Response(new Uint8Array(buffer), {
        headers: {
          'Content-Type': file.mime_type || 'application/octet-stream',
          'Content-Disposition': `inline; filename="${encodeURIComponent(file.name)}"`,
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }, {
      beforeHandle: ({ ca }) => {
        if (!ca({ 'document@berkas': ['read'] })) return be.abort(403);
      }
    });

    app.get('/:id/download', async ({ params, auth, ca }) => {
      const fileId = Number(params.id);
      const file = await requireResourceAccess(auth.user, ca, 'file', fileId, 'download');
      const buffer = readStoredFile(file.storage_path);
      if (!buffer) return be.abort(404, 'Berkas fisik tidak ditemukan di penyimpanan.') as never;

      return new Response(new Uint8Array(buffer), {
        headers: {
          'Content-Type': file.mime_type || 'application/octet-stream',
          'Content-Disposition': `attachment; filename="${encodeURIComponent(file.name)}"`,
          'Content-Length': String(buffer.length),
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }, {
      beforeHandle: ({ ca }) => {
        if (!ca({ 'document@berkas': ['read'] })) return be.abort(403);
      }
    });

    app.post('/:id/restore', async ({ params, auth, ca }) => {
      const fileId = Number(params.id);
      await requireResourceAccess(auth.user, ca, 'file', fileId, 'write');

      await db.document.table('document_files')
        .where('id', fileId)
        .whereNull('deleted_at')
        .update({ trashed_at: null, updated_at: new Date() });

      return { message: 'Berkas berhasil dipulihkan dari tempat sampah!' };
    }, {
      beforeHandle: ({ ca }) => {
        if (!ca({ 'document@berkas': ['update'] })) return be.abort(403);
      }
    });

    app.delete('/:id', async ({ params, query, auth, ca }) => {
      const fileId = Number(params.id);
      const file = await requireResourceAccess(auth.user, ca, 'file', fileId, 'delete');
      const isPermanent = String(query?.permanent) === 'true';

      if (isPermanent) {
        await db.document.table('document_files')
          .where('id', fileId)
          .update({ deleted_at: new Date(), updated_at: new Date() });

        const otherRefs = await db.document.table('document_files')
          .where('storage_path', file.storage_path)
          .whereNull('deleted_at')
          .count('* as count')
          .first();

        if (Number((otherRefs as any)?.count ?? 0) === 0) {
          deleteStoredFile(file.storage_path);
        }
        return { message: 'Berkas berhasil dihapus secara permanen!' };
      }

      await db.document.table('document_files')
        .where('id', fileId)
        .update({ trashed_at: new Date(), updated_at: new Date() });

      return { message: 'Berkas berhasil dipindahkan ke tempat sampah!' };
    }, {
      beforeHandle: [
        ({ ca }) => {
          if (!ca({ 'document@berkas': ['delete'] })) return be.abort(403);
        },
        logActivityBeforeHandle(async ({ params }) => {
          const file = await db.document.table('document_files')
            .where('id', Number(params.id))
            .whereNull('deleted_at')
            .select('name')
            .first();
          if (!file) return;
          return {
            title: `Menghapus berkas "${file.name}"`,
            jenisData: 'document_file',
            detailUrl: '/document',
          };
        })
      ]
    });

    return app;
  }));

export default DocumentFileController;

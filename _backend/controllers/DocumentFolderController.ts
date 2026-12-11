import { Elysia } from "elysia";
import be from "@/externals/utils/be";
import { db } from "@/externals/utils/db";
import { LoadAuth } from "@/internals/utils/elysia";
import { guardedAuth } from "@/externals/utils/elysia";
import { logActivityAfterHandle, logActivityBeforeHandle } from "@/internals/utils/activityLog";
import { applyFolderAccessScope, requireResourceAccess } from "../services/accessService";
import { formatBytes } from "../services/storageService";

function buildFolderTree(flatFolders: any[]) {
  const map = new Map<number, any>();
  const roots: any[] = [];

  for (const f of flatFolders) {
    map.set(f.id, { ...f, children: [] });
  }

  for (const node of map.values()) {
    if (node.parent_id && map.has(node.parent_id)) {
      map.get(node.parent_id).children.push(node);
    } else {
      roots.push(node);
    }
  }

  return roots;
}

const DocumentFolderController = new Elysia()
  .use(LoadAuth)
  .group('/folders', (group) => group.guard({ beforeHandle: guardedAuth }, (app) => {

    app.get('/', async ({ auth, ca, query }) => {
      const qb = db.document.table('document_folders as dfo')
        .whereNull('dfo.deleted_at')
        .select(
          'dfo.*',
          db.document.raw(
            '(SELECT COUNT(*) FROM document_files df WHERE df.folder_id = dfo.id AND df.deleted_at IS NULL AND df.trashed_at IS NULL) as item_count'
          ),
          db.document.raw(
            '(SELECT COALESCE(SUM(df.size_bytes), 0) FROM document_files df WHERE df.folder_id = dfo.id AND df.deleted_at IS NULL AND df.trashed_at IS NULL) as total_bytes'
          )
        )
        .orderBy('dfo.is_system', 'desc')
        .orderBy('dfo.id', 'asc');

      applyFolderAccessScope(qb, auth.user, ca, 'dfo');

      if (query?.parent_id) {
        qb.where('dfo.parent_id', Number(query.parent_id));
      }
      if (query?.code) {
        qb.where('dfo.code', String(query.code));
      }

      const rows = await qb;
      const mapped = rows.map((row: any) => ({
        ...row,
        itemCount: Number(row.item_count ?? 0),
        sizeBytes: Number(row.total_bytes ?? 0),
        sizeFormatted: formatBytes(Number(row.total_bytes ?? 0)),
      }));

      return {
        data: mapped,
        tree: buildFolderTree(mapped),
      };
    }, {
      beforeHandle: ({ ca }) => {
        if (!ca({ 'document@folder': ['read'], 'document@berkas': ['read'] })) return be.abort(403);
      }
    });

    app.get('/:id', async ({ params, auth, ca }) => {
      const folderId = Number(params.id);
      const folder = await requireResourceAccess(auth.user, ca, 'folder', folderId, 'read');
      return { data: folder };
    }, {
      beforeHandle: ({ ca }) => {
        if (!ca({ 'document@folder': ['read'], 'document@berkas': ['read'] })) return be.abort(403);
      }
    });

    app.post('/', async ({ body, auth }) => {
      const validated = be.validateRequest(body as any, {
        name: { required: true },
        parent_id: {},
        color: {},
        visibility: {},
        entity_id: {},
      });

      let parentId: number | null = validated.parent_id ? Number(validated.parent_id) : null;
      if (parentId) {
        const parent = await db.document.table('document_folders')
          .where('id', parentId)
          .whereNull('deleted_at')
          .first();
        if (!parent) be.abort(422, 'Folder induk tidak ditemukan.');
      }

      const allowedVisibility = ['private', 'role', 'entity', 'public'];
      const visibility = allowedVisibility.includes(validated.visibility) ? validated.visibility : 'entity';

      const created = await db.document.table('document_folders').create({
        name: String(validated.name).trim(),
        parent_id: parentId,
        color: validated.color || '#0284c7',
        visibility,
        entity_id: validated.entity_id ? Number(validated.entity_id) : null,
        owner_id: auth.user?.id ?? null,
        is_system: false,
      });

      return { data: created, message: 'Folder berhasil dibuat!' };
    }, {
      beforeHandle: ({ ca }) => {
        if (!ca({ 'document@folder': ['create'] })) return be.abort(403);
      },
      afterHandle: logActivityAfterHandle(async ({ response }) => {
        const folder = (response as any)?.data;
        if (!folder) return;
        return {
          title: `Membuat folder "${folder.name}"`,
          jenisData: 'document_folder',
          detailUrl: `/document?folder=${folder.id}`,
        };
      })
    });

    app.put('/:id', async ({ params, body, auth, ca }) => {
      const folderId = Number(params.id);
      await requireResourceAccess(auth.user, ca, 'folder', folderId, 'write');

      const validated = be.validateRequest(body as any, {
        name: {},
        parent_id: {},
        color: {},
        visibility: {},
      });

      const updateData: Record<string, any> = { updated_at: new Date() };
      if (validated.name) updateData.name = String(validated.name).trim();
      if (validated.color) updateData.color = validated.color;
      if (validated.parent_id !== undefined) {
        const nextParentId = validated.parent_id ? Number(validated.parent_id) : null;
        if (nextParentId === folderId) be.abort(422, 'Folder tidak dapat menjadi induk dirinya sendiri.');
        updateData.parent_id = nextParentId;
      }
      if (['private', 'role', 'entity', 'public'].includes(validated.visibility)) {
        updateData.visibility = validated.visibility;
      }

      await db.document.table('document_folders')
        .where('id', folderId)
        .whereNull('deleted_at')
        .update(updateData);

      const updated = await db.document.table('document_folders').where('id', folderId).first();
      return { data: updated, message: 'Folder berhasil diperbarui!' };
    }, {
      beforeHandle: ({ ca }) => {
        if (!ca({ 'document@folder': ['update'] })) return be.abort(403);
      }
    });

    app.delete('/:id', async ({ params, auth, ca }) => {
      const folderId = Number(params.id);
      const folder = await requireResourceAccess(auth.user, ca, 'folder', folderId, 'delete');

      if (folder.is_system) {
        be.abort(422, 'Folder sistem tidak dapat dihapus.');
      }

      await db.document.table('document_folders')
        .where('id', folderId)
        .update({ deleted_at: new Date(), updated_at: new Date() });

      return { message: 'Folder berhasil dihapus!' };
    }, {
      beforeHandle: [
        ({ ca }) => {
          if (!ca({ 'document@folder': ['delete'] })) return be.abort(403);
        },
        logActivityBeforeHandle(async ({ params }) => {
          const folder = await db.document.table('document_folders')
            .where('id', Number(params.id))
            .whereNull('deleted_at')
            .select('name')
            .first();
          if (!folder) return;
          return {
            title: `Menghapus folder "${folder.name}"`,
            jenisData: 'document_folder',
            detailUrl: '/document',
          };
        })
      ]
    });

    return app;
  }));

export default DocumentFolderController;

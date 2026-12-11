import { Elysia } from "elysia";
import be from "@/externals/utils/be";
import { db } from "@/externals/utils/db";
import { LoadAuth } from "@/internals/utils/elysia";
import { guardedAuth } from "@/externals/utils/elysia";
import { logActivityAfterHandle } from "@/internals/utils/activityLog";
import {
  AccessPermission,
  isDocumentAdmin,
  requireResourceAccess,
  ResourceType,
  SubjectType,
} from "../services/accessService";
import { getStorageQuota } from "../services/storageService";

const VALID_RESOURCE_TYPES = new Set<ResourceType>(['file', 'folder']);
const VALID_SUBJECT_TYPES = new Set<SubjectType>(['user', 'role', 'user_type']);
const VALID_PERMISSIONS = new Set<AccessPermission>(['read', 'download', 'write', 'delete', 'share']);

const DocumentAccessController = new Elysia()
  .use(LoadAuth)
  .group('/access', (group) => group.guard({ beforeHandle: guardedAuth }, (app) => {

    app.get('/my-permissions', async ({ auth, ca }) => {
      const quota = await getStorageQuota(auth.user?.id);
      return {
        data: {
          userId: auth.user?.id ?? null,
          username: auth.user?.username ?? null,
          userType: auth.user?.user_type ?? null,
          isAdmin: isDocumentAdmin(auth.user, ca),
          documentRole: auth.user?.roles?.document ?? null,
          permissions: auth.user?.roles?.document?.permissions ?? {},
          quota,
        },
      };
    });

    app.get('/:resourceType/:resourceId', async ({ params, auth, ca }) => {
      const resourceType = params.resourceType as ResourceType;
      const resourceId = Number(params.resourceId);

      if (!VALID_RESOURCE_TYPES.has(resourceType) || !resourceId) {
        be.abort(422, 'Parameter resource tidak valid.');
      }

      const resource = await requireResourceAccess(auth.user, ca, resourceType, resourceId, 'read');
      const canManage = isDocumentAdmin(auth.user, ca) || Number(resource.owner_id) === Number(auth.user?.id);
      if (!canManage) {
        await requireResourceAccess(auth.user, ca, resourceType, resourceId, 'share');
      }

      const grants = await db.document.table('document_access_controls')
        .where('resource_type', resourceType)
        .where('resource_id', resourceId)
        .whereNull('deleted_at')
        .orderBy('id', 'desc');

      return { data: grants };
    }, {
      beforeHandle: ({ ca }) => {
        if (!ca({ 'document@hak-akses': ['read', 'manage'], 'document@berkas': ['read'] })) {
          return be.abort(403);
        }
      }
    });

    app.post('/', async ({ body, auth, ca }) => {
      const validated = be.validateRequest(body as any, {
        resource_type: { required: true },
        resource_id: { required: true },
        subject_type: { required: true },
        subject_id: { required: true },
        permissions: {},
        expires_at: {},
      });

      const resourceType = validated.resource_type as ResourceType;
      const resourceId = Number(validated.resource_id);
      const subjectType = validated.subject_type as SubjectType;
      const subjectId = String(validated.subject_id).trim();

      if (!VALID_RESOURCE_TYPES.has(resourceType) || !resourceId) {
        be.abort(422, 'resource_type harus "file" atau "folder" dengan resource_id valid.');
      }
      if (!VALID_SUBJECT_TYPES.has(subjectType) || !subjectId) {
        be.abort(422, 'subject_type harus "user", "role", atau "user_type" dengan subject_id valid.');
      }

      const resource = await requireResourceAccess(auth.user, ca, resourceType, resourceId, 'read');
      const isOwnerOrAdmin = isDocumentAdmin(auth.user, ca) || Number(resource.owner_id) === Number(auth.user?.id);
      if (!isOwnerOrAdmin) {
        await requireResourceAccess(auth.user, ca, resourceType, resourceId, 'share');
      }

      const rawPerms = Array.isArray(validated.permissions) ? validated.permissions : ['read'];
      const permissions = rawPerms.filter((p: any) => VALID_PERMISSIONS.has(p));
      if (!permissions.length) {
        be.abort(422, 'Minimal satu permission valid (read, download, write, delete, share) harus diberikan.');
      }

      const existing = await db.document.table('document_access_controls')
        .where({
          resource_type: resourceType,
          resource_id: resourceId,
          subject_type: subjectType,
          subject_id: subjectId,
        })
        .whereNull('deleted_at')
        .first();

      let grant;
      if (existing) {
        await db.document.table('document_access_controls')
          .where('id', existing.id)
          .update({
            permissions: JSON.stringify(permissions),
            granted_by: auth.user?.id ?? null,
            expires_at: validated.expires_at ? new Date(validated.expires_at) : null,
            updated_at: new Date(),
          });
        grant = await db.document.table('document_access_controls').where('id', existing.id).first();
      } else {
        grant = await db.document.table('document_access_controls').create({
          resource_type: resourceType,
          resource_id: resourceId,
          subject_type: subjectType,
          subject_id: subjectId,
          permissions: JSON.stringify(permissions),
          granted_by: auth.user?.id ?? null,
          expires_at: validated.expires_at ? new Date(validated.expires_at) : null,
        });
      }

      return { data: grant, message: 'Hak akses berhasil diberikan!' };
    }, {
      beforeHandle: ({ ca }) => {
        if (!ca({ 'document@hak-akses': ['manage'], 'document@berkas': ['update'] })) {
          return be.abort(403);
        }
      },
      afterHandle: logActivityAfterHandle(async ({ response }) => {
        const grant = (response as any)?.data;
        if (!grant) return;
        return {
          title: `Mengatur hak akses ${grant.resource_type} #${grant.resource_id} untuk ${grant.subject_type}:${grant.subject_id}`,
          jenisData: 'document_access',
          detailUrl: '/document',
        };
      })
    });

    app.delete('/:id', async ({ params, auth, ca }) => {
      const grantId = Number(params.id);
      const grant = await db.document.table('document_access_controls')
        .where('id', grantId)
        .whereNull('deleted_at')
        .first();

      if (!grant) be.abort(404, 'Data hak akses tidak ditemukan.');

      const resource = await requireResourceAccess(
        auth.user,
        ca,
        grant.resource_type as ResourceType,
        Number(grant.resource_id),
        'read'
      );

      const isOwnerOrAdmin = isDocumentAdmin(auth.user, ca) || Number(resource.owner_id) === Number(auth.user?.id);
      if (!isOwnerOrAdmin) {
        await requireResourceAccess(
          auth.user,
          ca,
          grant.resource_type as ResourceType,
          Number(grant.resource_id),
          'share'
        );
      }

      await db.document.table('document_access_controls')
        .where('id', grantId)
        .update({ deleted_at: new Date(), updated_at: new Date() });

      return { message: 'Hak akses berhasil dicabut!' };
    }, {
      beforeHandle: ({ ca }) => {
        if (!ca({ 'document@hak-akses': ['manage'], 'document@berkas': ['update'] })) {
          return be.abort(403);
        }
      }
    });

    return app;
  }));

export default DocumentAccessController;

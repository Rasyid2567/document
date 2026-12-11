import be from '@/externals/utils/be';
import { db } from '@/externals/utils/db';

export type ResourceType = 'file' | 'folder';
export type AccessPermission = 'read' | 'download' | 'write' | 'delete' | 'share';
export type SubjectType = 'user' | 'role' | 'user_type';

export type CaFn = (rules: Record<string, string[]>) => boolean;

const PERMISSION_IMPLIES: Record<AccessPermission, AccessPermission[]> = {
  read: ['read', 'download', 'write', 'delete', 'share'],
  download: ['download', 'write', 'delete', 'share'],
  write: ['write', 'delete'],
  delete: ['delete'],
  share: ['share'],
};

export function isDocumentAdmin(user: any, ca: CaFn): boolean {
  if (!user) return false;
  if (user.is_initiator) return true;
  if (user.roles?.document?.code === 'document|admin') return true;
  if (ca({ 'document@hak-akses': ['manage'] })) return true;
  return false;
}

export function getUserAccessSubjects(user: any) {
  const userId = user?.id ? String(user.id) : '';
  const roleIds = Object.values(user?.roles ?? {})
    .map((r: any) => (r?.role_id ? String(r.role_id) : null))
    .filter(Boolean) as string[];
  const userType = user?.user_type ? String(user.user_type) : '';
  return { userId, roleIds, userType };
}

function buildAclMatchClause(subQb: any, user: any, resourceTypeCol: string, resourceIdCol: string) {
  const { userId, roleIds, userType } = getUserAccessSubjects(user);

  subQb.whereExists(function (this: any) {
    this.select(db.document.raw('1'))
      .from('document_access_controls as acl')
      .whereRaw(`acl.resource_type = ?`, [resourceTypeCol])
      .whereRaw(`acl.resource_id = ${resourceIdCol}`)
      .whereNull('acl.deleted_at')
      .andWhere(function (this: any) {
        this.whereNull('acl.expires_at').orWhere('acl.expires_at', '>', db.document.fn.now());
      })
      .andWhere(function (this: any) {
        let hasCondition = false;
        if (userId) {
          this.where(function (this: any) {
            this.where('acl.subject_type', 'user').andWhere('acl.subject_id', userId);
          });
          hasCondition = true;
        }
        if (roleIds.length > 0) {
          this[hasCondition ? 'orWhere' : 'where'](function (this: any) {
            this.where('acl.subject_type', 'role').whereIn('acl.subject_id', roleIds);
          });
          hasCondition = true;
        }
        if (userType) {
          this[hasCondition ? 'orWhere' : 'where'](function (this: any) {
            this.where('acl.subject_type', 'user_type').andWhere('acl.subject_id', userType);
          });
          hasCondition = true;
        }
        if (!hasCondition) {
          this.whereRaw('1 = 0');
        }
      });
  });
}

export function applyFileAccessScope(qb: any, user: any, ca: CaFn, alias = 'df') {
  if (isDocumentAdmin(user, ca)) return qb;

  return qb.andWhere(function (this: any) {
    if (user?.id) {
      this.where(`${alias}.owner_id`, user.id);
    }
    this.orWhereIn(`${alias}.visibility`, ['public', 'entity']);
    this.orWhere(function (this: any) {
      buildAclMatchClause(this, user, 'file', `${alias}.id`);
    });
    this.orWhere(function (this: any) {
      this.whereNotNull(`${alias}.folder_id`);
      buildAclMatchClause(this, user, 'folder', `${alias}.folder_id`);
    });
  });
}

export function applyFolderAccessScope(qb: any, user: any, ca: CaFn, alias = 'dfo') {
  if (isDocumentAdmin(user, ca)) return qb;

  return qb.andWhere(function (this: any) {
    if (user?.id) {
      this.where(`${alias}.owner_id`, user.id);
    }
    this.orWhereIn(`${alias}.visibility`, ['public', 'entity']);
    this.orWhere(function (this: any) {
      buildAclMatchClause(this, user, 'folder', `${alias}.id`);
    });
  });
}

async function checkAclEntries(
  user: any,
  resourceType: ResourceType,
  resourceId: number,
  requiredPermission: AccessPermission
): Promise<boolean> {
  const { userId, roleIds, userType } = getUserAccessSubjects(user);
  const allowedGrants = PERMISSION_IMPLIES[requiredPermission] || [requiredPermission];

  const rows = await db.document
    .table('document_access_controls')
    .where('resource_type', resourceType)
    .where('resource_id', resourceId)
    .whereNull('deleted_at')
    .andWhere((qb: any) => {
      qb.whereNull('expires_at').orWhere('expires_at', '>', db.document.fn.now());
    })
    .andWhere((qb: any) => {
      let hasCond = false;
      if (userId) {
        qb.where((s: any) => s.where('subject_type', 'user').andWhere('subject_id', userId));
        hasCond = true;
      }
      if (roleIds.length > 0) {
        qb[hasCond ? 'orWhere' : 'where']((s: any) =>
          s.where('subject_type', 'role').whereIn('subject_id', roleIds)
        );
        hasCond = true;
      }
      if (userType) {
        qb[hasCond ? 'orWhere' : 'where']((s: any) =>
          s.where('subject_type', 'user_type').andWhere('subject_id', userType)
        );
        hasCond = true;
      }
      if (!hasCond) qb.whereRaw('1 = 0');
    });

  for (const row of rows) {
    const perms: string[] = Array.isArray(row.permissions) ? row.permissions : [];
    if (perms.some((p) => allowedGrants.includes(p as AccessPermission))) {
      return true;
    }
  }
  return false;
}

export async function canAccessResource(
  user: any,
  ca: CaFn,
  resourceType: ResourceType,
  resourceId: number,
  requiredPermission: AccessPermission
): Promise<{ allowed: boolean; resource: any }> {
  const table = resourceType === 'file' ? 'document_files' : 'document_folders';
  const resource = await db.document
    .table(table)
    .where('id', resourceId)
    .whereNull('deleted_at')
    .first();

  if (!resource) {
    be.abort(404, resourceType === 'file' ? 'Berkas tidak ditemukan.' : 'Folder tidak ditemukan.');
  }

  if (isDocumentAdmin(user, ca)) {
    return { allowed: true, resource };
  }

  if (user?.id && Number(resource.owner_id) === Number(user.id)) {
    return { allowed: true, resource };
  }

  if (
    (requiredPermission === 'read' || requiredPermission === 'download') &&
    ['public', 'entity'].includes(resource.visibility)
  ) {
    return { allowed: true, resource };
  }

  if (await checkAclEntries(user, resourceType, resourceId, requiredPermission)) {
    return { allowed: true, resource };
  }

  if (resourceType === 'file' && resource.folder_id) {
    if (await checkAclEntries(user, 'folder', Number(resource.folder_id), requiredPermission)) {
      return { allowed: true, resource };
    }
  }

  return { allowed: false, resource };
}

export async function requireResourceAccess(
  user: any,
  ca: CaFn,
  resourceType: ResourceType,
  resourceId: number,
  requiredPermission: AccessPermission
) {
  const { allowed, resource } = await canAccessResource(
    user,
    ca,
    resourceType,
    resourceId,
    requiredPermission
  );
  if (!allowed) {
    be.abort(403, 'Anda tidak memiliki hak akses untuk tindakan ini.');
  }
  return resource;
}

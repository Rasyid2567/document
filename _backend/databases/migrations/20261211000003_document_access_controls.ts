import type { Knex } from "knex";

const tableName = 'document_access_controls';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable(tableName, (table) => {
    table.increments('id').primary();
    table.string('resource_type', 20).notNullable(); // 'file' | 'folder'
    table.integer('resource_id').unsigned().notNullable();
    table.string('subject_type', 20).notNullable(); // 'user' | 'role' | 'user_type'
    table.string('subject_id', 100).notNullable(); // user.id, role.id, or user_type string
    table.jsonb('permissions').notNullable().defaultTo('["read"]'); // ['read', 'download', 'write', 'delete', 'share']
    table.integer('granted_by').unsigned().nullable();
    table.timestamp('expires_at').nullable();
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.timestamp('deleted_at').nullable();

    table.index(['resource_type', 'resource_id'], 'idx_doc_acl_resource');
    table.index(['subject_type', 'subject_id'], 'idx_doc_acl_subject');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.raw(`DROP TABLE IF EXISTS "${tableName}" CASCADE`);
}

import type { Knex } from "knex";

const tableName = 'document_files';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable(tableName, (table) => {
    table.increments('id').primary();
    table.string('uuid').notNullable().unique();
    table.integer('folder_id').unsigned().nullable().index()
      .references('id').inTable('document_folders').onUpdate('CASCADE').onDelete('SET NULL');
    table.integer('entity_id').unsigned().nullable().index();
    table.integer('owner_id').unsigned().nullable().index();
    table.string('name').notNullable();
    table.string('original_name').notNullable();
    table.string('extension', 20).notNullable();
    table.string('mime_type').notNullable();
    table.bigInteger('size_bytes').notNullable().defaultTo(0);
    table.string('storage_path').notNullable();
    table.string('checksum_sha256', 64).nullable().index();
    table.string('category', 50).defaultTo('general'); // 'certificate' | 'document' | 'curriculum' | 'administration' | 'archive' | 'general'
    table.string('source_app', 50).defaultTo('document'); // 'document' | 'kurikulum' | 'presensi' | ...
    table.jsonb('tags').defaultTo('[]');
    table.jsonb('meta').defaultTo('{}');
    table.boolean('is_starred').defaultTo(false);
    table.string('visibility', 20).defaultTo('private'); // 'private' | 'role' | 'entity' | 'public'
    table.timestamp('trashed_at').nullable().index();
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.timestamp('deleted_at').nullable().index();
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.raw(`DROP TABLE IF EXISTS "${tableName}" CASCADE`);
}

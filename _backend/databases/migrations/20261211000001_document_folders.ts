import type { Knex } from "knex";

const tableName = 'document_folders';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable(tableName, (table) => {
    table.increments('id').primary();
    table.string('code').nullable().unique(); // Optional stable slug e.g. 'f-root', 'f-kurikulum'
    table.integer('parent_id').unsigned().nullable().index()
      .references('id').inTable(tableName).onUpdate('CASCADE').onDelete('SET NULL');
    table.integer('entity_id').unsigned().nullable().index();
    table.integer('owner_id').unsigned().nullable().index();
    table.string('name').notNullable();
    table.string('color').defaultTo('#0284c7');
    table.string('visibility').defaultTo('entity'); // 'private' | 'role' | 'entity' | 'public'
    table.boolean('is_system').defaultTo(false);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.timestamp('deleted_at').nullable();
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.raw(`DROP TABLE IF EXISTS "${tableName}" CASCADE`);
}

import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateChampions1798420000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE champions (
        id text CONSTRAINT champions_pkey PRIMARY KEY,
        riot_key integer NOT NULL CONSTRAINT champions_riot_key_key UNIQUE,
        name text NOT NULL,
        title text NOT NULL,
        lore text NOT NULL,
        resource text NOT NULL,
        difficulty smallint NOT NULL,
        tags text[] NOT NULL CONSTRAINT champions_tags_check CHECK (cardinality(tags) > 0),
        ally_tips text[] NOT NULL,
        enemy_tips text[] NOT NULL,
        stats jsonb NOT NULL
      )
    `);
    await queryRunner.query(`
      CREATE TABLE champion_skins (
        champion_id text NOT NULL REFERENCES champions (id) ON DELETE CASCADE,
        num integer NOT NULL,
        name text NOT NULL,
        CONSTRAINT champion_skins_pkey PRIMARY KEY (champion_id, num)
      )
    `);
    await queryRunner.query(`
      CREATE TABLE items (
        id integer CONSTRAINT items_pkey PRIMARY KEY,
        name text NOT NULL,
        gold integer NOT NULL,
        kind varchar(9) NOT NULL CONSTRAINT items_kind_check CHECK (kind IN ('BOOTS', 'LEGENDARY')),
        available boolean NOT NULL
      )
    `);
    // The check on the primary key allows a single row.
    await queryRunner.query(`
      CREATE TABLE catalog_sync (
        id boolean CONSTRAINT catalog_sync_pkey PRIMARY KEY DEFAULT true
          CONSTRAINT catalog_sync_single_row_check CHECK (id),
        version text NOT NULL,
        synced_at timestamptz NOT NULL
      )
    `);
    await queryRunner.query(`
      CREATE TABLE favourite_champions (
        user_id uuid NOT NULL
          CONSTRAINT favourite_champions_user_id_fkey REFERENCES users (id) ON DELETE CASCADE,
        champion_id text NOT NULL
          CONSTRAINT favourite_champions_champion_id_fkey REFERENCES champions (id),
        created_at timestamptz NOT NULL,
        CONSTRAINT favourite_champions_pkey PRIMARY KEY (user_id, champion_id)
      )
    `);
    await queryRunner.query(
      `CREATE INDEX favourite_champions_champion_id_idx ON favourite_champions (champion_id)`,
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE favourite_champions`);
    await queryRunner.query(`DROP TABLE catalog_sync`);
    await queryRunner.query(`DROP TABLE items`);
    await queryRunner.query(`DROP TABLE champion_skins`);
    await queryRunner.query(`DROP TABLE champions`);
  }
}

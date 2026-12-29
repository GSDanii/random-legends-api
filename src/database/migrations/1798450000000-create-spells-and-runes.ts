import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateSpellsAndRunes1798450000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE summoner_spells (
        id integer CONSTRAINT summoner_spells_pkey PRIMARY KEY,
        name text NOT NULL,
        image text NOT NULL
      )
    `);
    await queryRunner.query(`
      CREATE TABLE runes (
        id integer CONSTRAINT runes_pkey PRIMARY KEY,
        name text NOT NULL,
        icon text NOT NULL
      )
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE runes`);
    await queryRunner.query(`DROP TABLE summoner_spells`);
  }
}

import type { MigrationInterface, QueryRunner } from 'typeorm';

export class DropPlayerMatches1798460000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE player_matches`);
    // Only the key of that table needed it.
    await queryRunner.query(
      `ALTER TABLE riot_accounts DROP CONSTRAINT riot_accounts_user_id_puuid_key`,
    );
  }

  // It comes back empty: the matches can be asked to Riot again.
  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE riot_accounts
        ADD CONSTRAINT riot_accounts_user_id_puuid_key UNIQUE (user_id, puuid)
    `);
    await queryRunner.query(`
      CREATE TABLE player_matches (
        user_id uuid NOT NULL
          CONSTRAINT player_matches_user_id_fkey REFERENCES users (id) ON DELETE CASCADE,
        match_id text NOT NULL,
        puuid text NOT NULL,
        champion_key integer NOT NULL,
        queue_id integer NOT NULL,
        position text,
        win boolean NOT NULL,
        remake boolean NOT NULL,
        kills integer NOT NULL,
        deaths integer NOT NULL,
        assists integer NOT NULL,
        minions integer NOT NULL,
        item_ids integer[] NOT NULL,
        duration_seconds integer NOT NULL,
        started_at timestamptz(3) NOT NULL,
        CONSTRAINT player_matches_pkey PRIMARY KEY (user_id, match_id),
        CONSTRAINT player_matches_user_id_puuid_fkey FOREIGN KEY (user_id, puuid)
          REFERENCES riot_accounts (user_id, puuid) ON DELETE CASCADE
      )
    `);
  }
}

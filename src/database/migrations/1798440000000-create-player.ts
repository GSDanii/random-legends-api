import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreatePlayer1798440000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE riot_accounts (
        user_id uuid CONSTRAINT riot_accounts_pkey PRIMARY KEY
          CONSTRAINT riot_accounts_user_id_fkey REFERENCES users (id) ON DELETE CASCADE,
        puuid text NOT NULL,
        game_name text NOT NULL,
        tag_line text NOT NULL,
        platform text NOT NULL,
        linked_at timestamptz(3) NOT NULL,
        CONSTRAINT riot_accounts_user_id_puuid_key UNIQUE (user_id, puuid)
      )
    `);
    // The key to the account includes the player, so matches cannot end up under another one. The
    // key to the user comes first: when the user is gone, that is the one reported as broken.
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

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE player_matches`);
    await queryRunner.query(`DROP TABLE riot_accounts`);
  }
}

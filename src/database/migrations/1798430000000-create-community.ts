import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateCommunity1798430000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    // Milliseconds, the precision of a JavaScript date, so a cursor matches its row exactly.
    // Users with something written cannot be deleted: nothing is lost in silence.
    await queryRunner.query(`
      CREATE TABLE posts (
        id uuid CONSTRAINT posts_pkey PRIMARY KEY,
        author_id uuid NOT NULL CONSTRAINT posts_author_id_fkey REFERENCES users (id),
        title text NOT NULL,
        body text NOT NULL,
        champion_id text CONSTRAINT posts_champion_id_fkey REFERENCES champions (id),
        created_at timestamptz(3) NOT NULL,
        updated_at timestamptz(3) NOT NULL
      )
    `);
    await queryRunner.query(
      `CREATE INDEX posts_created_at_id_idx ON posts (created_at DESC, id DESC)`,
    );
    await queryRunner.query(`
      CREATE INDEX posts_champion_id_created_at_id_idx
      ON posts (champion_id, created_at DESC, id DESC)
    `);
    await queryRunner.query(`
      CREATE TABLE post_items (
        post_id uuid NOT NULL
          CONSTRAINT post_items_post_id_fkey REFERENCES posts (id) ON DELETE CASCADE,
        position smallint NOT NULL,
        item_id integer NOT NULL CONSTRAINT post_items_item_id_fkey REFERENCES items (id),
        CONSTRAINT post_items_pkey PRIMARY KEY (post_id, position),
        CONSTRAINT post_items_post_id_item_id_key UNIQUE (post_id, item_id)
      )
    `);
    await queryRunner.query(`
      CREATE TABLE comments (
        id uuid CONSTRAINT comments_pkey PRIMARY KEY,
        post_id uuid NOT NULL
          CONSTRAINT comments_post_id_fkey REFERENCES posts (id) ON DELETE CASCADE,
        author_id uuid NOT NULL CONSTRAINT comments_author_id_fkey REFERENCES users (id),
        body text NOT NULL,
        created_at timestamptz(3) NOT NULL
      )
    `);
    await queryRunner.query(
      `CREATE INDEX comments_post_id_created_at_id_idx ON comments (post_id, created_at, id)`,
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE comments`);
    await queryRunner.query(`DROP TABLE post_items`);
    await queryRunner.query(`DROP TABLE posts`);
  }
}

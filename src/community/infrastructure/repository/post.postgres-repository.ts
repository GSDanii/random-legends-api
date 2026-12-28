import type { DataSource } from 'typeorm';
import {
  type PostCriteria,
  type PostRecord,
  PostRepository,
} from '#community/domain/repository/post.repository';

type PostRow = Omit<PostRecord, 'build'> & { championId: string | null; itemIds: number[] };

const SELECT = `SELECT p.id, p.author_id AS "authorId", p.title, p.body,
  p.champion_id AS "championId",
  ARRAY(SELECT i.item_id FROM post_items i WHERE i.post_id = p.id ORDER BY i.position) AS "itemIds",
  p.created_at AS "createdAt", p.updated_at AS "updatedAt",
  (SELECT count(*)::int FROM comments c WHERE c.post_id = p.id) AS "commentCount"
  FROM posts p`;

export class PostPostgresRepository extends PostRepository {
  constructor(private readonly dataSource: DataSource) {
    super();
  }

  matching({ championId, after, limit }: PostCriteria): Promise<PostRecord[]> {
    const conditions: string[] = [];
    const parameters: unknown[] = [];
    if (championId) conditions.push(`p.champion_id = $${parameters.push(championId)}`);
    if (after) {
      // Compared as a pair, which the index on both columns can seek.
      conditions.push(
        `(p.created_at, p.id) < ($${parameters.push(after.createdAt)}, $${parameters.push(after.id)})`,
      );
    }
    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    return this.select(
      `${where} ORDER BY p.created_at DESC, p.id DESC LIMIT $${parameters.push(limit)}`,
      parameters,
    );
  }

  async get(id: string): Promise<PostRecord | null> {
    const [record] = await this.select('WHERE p.id = $1', [id]);
    return record ?? null;
  }

  async existsById(id: string): Promise<boolean> {
    const rows = await this.dataSource.manager.query<unknown[]>(
      `SELECT 1 FROM posts WHERE id = $1`,
      [id],
    );
    return rows.length > 0;
  }

  async delete(id: string): Promise<boolean> {
    // For an UPDATE or a DELETE, TypeORM answers with the rows and how many were affected.
    const [, affected] = await this.dataSource.manager.query<[unknown[], number]>(
      `DELETE FROM posts WHERE id = $1`,
      [id],
    );
    return affected === 1;
  }

  private async select(clauses: string, parameters: unknown[]): Promise<PostRecord[]> {
    const rows = await this.dataSource.manager.query<PostRow[]>(`${SELECT} ${clauses}`, parameters);
    return rows.map(({ championId, itemIds, ...post }) => ({
      ...post,
      build: championId === null ? null : { championId, itemIds },
    }));
  }
}

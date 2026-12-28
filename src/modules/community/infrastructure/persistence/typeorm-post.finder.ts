import type { TypeOrmUnitOfWork } from '#/building-blocks/infrastructure/typeorm-unit-of-work';
import type {
  PostFinder,
  PostListFilter,
  PostRecord,
} from '#/modules/community/application/ports/post.finder';
import { POST_COLUMNS, type PostRow, toState } from './post-row';

type RecordRow = PostRow & { commentCount: number };

const SELECT = `SELECT ${POST_COLUMNS},
  (SELECT count(*)::int FROM comments c WHERE c.post_id = p.id) AS "commentCount"
  FROM posts p`;

export class TypeOrmPostFinder implements PostFinder {
  constructor(private readonly unitOfWork: TypeOrmUnitOfWork) {}

  list({ championId, after, limit }: PostListFilter): Promise<PostRecord[]> {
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

  async findById(id: string): Promise<PostRecord | undefined> {
    const [record] = await this.select('WHERE p.id = $1', [id]);
    return record;
  }

  private async select(clauses: string, parameters: unknown[]): Promise<PostRecord[]> {
    const rows = await this.unitOfWork.manager.query<RecordRow[]>(
      `${SELECT} ${clauses}`,
      parameters,
    );
    return rows.map(({ commentCount, ...row }) => ({ ...toState(row), commentCount }));
  }
}

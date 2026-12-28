import type { PostState } from '#/modules/community/domain/post';

export type PostRow = Omit<PostState, 'build'> & {
  championId: string | null;
  itemIds: number[];
};

/** Selected from `posts p`. */
export const POST_COLUMNS = `p.id, p.author_id AS "authorId", p.title, p.body,
  p.champion_id AS "championId",
  ARRAY(SELECT i.item_id FROM post_items i WHERE i.post_id = p.id ORDER BY i.position) AS "itemIds",
  p.created_at AS "createdAt", p.updated_at AS "updatedAt"`;

export const toState = ({ championId, itemIds, ...post }: PostRow): PostState => ({
  ...post,
  build: championId === null ? null : { championId, itemIds },
});

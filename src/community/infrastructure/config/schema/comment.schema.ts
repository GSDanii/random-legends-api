import { EntitySchema } from 'typeorm';
import { Comment } from '#community/domain/entity/comment.entity';

export const commentSchema = new EntitySchema<Comment>({
  name: 'Comment',
  target: Comment,
  tableName: 'comments',
  columns: {
    id: {
      type: 'uuid',
      primary: true,
    },
    postId: {
      name: 'post_id',
      type: 'uuid',
    },
    authorId: {
      name: 'author_id',
      type: 'uuid',
    },
    body: {
      type: 'text',
    },
    createdAt: {
      name: 'created_at',
      type: 'timestamptz',
    },
  },
});

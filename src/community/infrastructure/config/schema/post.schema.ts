import { EntitySchema } from 'typeorm';

export interface PostRow {
  id: string;
  authorId: string;
  title: string;
  body: string;
  championId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export const postSchema = new EntitySchema<PostRow>({
  name: 'Post',
  tableName: 'posts',
  columns: {
    id: {
      type: 'uuid',
      primary: true,
    },
    authorId: {
      name: 'author_id',
      type: 'uuid',
    },
    title: {
      type: 'text',
    },
    body: {
      type: 'text',
    },
    championId: {
      name: 'champion_id',
      type: 'text',
      nullable: true,
    },
    createdAt: {
      name: 'created_at',
      type: 'timestamptz',
    },
    updatedAt: {
      name: 'updated_at',
      type: 'timestamptz',
    },
  },
});

import { EntitySchema } from 'typeorm';

export interface PostItemRow {
  postId: string;
  position: number;
  itemId: number;
}

export const postItemSchema = new EntitySchema<PostItemRow>({
  name: 'PostItem',
  tableName: 'post_items',
  columns: {
    postId: {
      name: 'post_id',
      type: 'uuid',
      primary: true,
    },
    position: {
      type: 'smallint',
      primary: true,
    },
    itemId: {
      name: 'item_id',
      type: 'integer',
    },
  },
});

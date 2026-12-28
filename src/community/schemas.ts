import { commentSchema } from '#community/infrastructure/config/schema/comment.schema';
import { postItemSchema } from '#community/infrastructure/config/schema/post-item.schema';
import { postSchema } from '#community/infrastructure/config/schema/post.schema';

export const schemas = [commentSchema, postSchema, postItemSchema];

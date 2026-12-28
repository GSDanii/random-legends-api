import { CreateCommentController } from '#community/infrastructure/controller/comment/create-comment/create-comment.controller';
import { DeleteCommentController } from '#community/infrastructure/controller/comment/delete-comment/delete-comment.controller';
import { SearchCommentsController } from '#community/infrastructure/controller/comment/search-comments/search-comments.controller';
import { CreatePostController } from '#community/infrastructure/controller/post/create-post/create-post.controller';
import { DeletePostController } from '#community/infrastructure/controller/post/delete-post/delete-post.controller';
import { GetPostController } from '#community/infrastructure/controller/post/get-post/get-post.controller';
import { SearchPostsController } from '#community/infrastructure/controller/post/search-posts/search-posts.controller';
import { UpdatePostController } from '#community/infrastructure/controller/post/update-post/update-post.controller';

export const controllers = [
  SearchPostsController,
  GetPostController,
  CreatePostController,
  UpdatePostController,
  DeletePostController,
  SearchCommentsController,
  CreateCommentController,
  DeleteCommentController,
];

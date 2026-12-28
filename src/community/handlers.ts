import type { FactoryProvider } from '@nestjs/common';
import { CreateCommentHandler } from '#community/application/comment/create-comment/create-comment.handler';
import { DeleteCommentHandler } from '#community/application/comment/delete-comment/delete-comment.handler';
import { SearchCommentsHandler } from '#community/application/comment/search-comments/search-comments.handler';
import { CreatePostHandler } from '#community/application/post/create-post/create-post.handler';
import { DeletePostHandler } from '#community/application/post/delete-post/delete-post.handler';
import { GetPostHandler } from '#community/application/post/get-post/get-post.handler';
import { PostViewBuilder } from '#community/application/post/post-view-builder.service';
import { SearchPostsHandler } from '#community/application/post/search-posts/search-posts.handler';
import { UpdatePostHandler } from '#community/application/post/update-post/update-post.handler';
import { CommentRepository } from '#community/domain/repository/comment.repository';
import { PostRepository } from '#community/domain/repository/post.repository';
import { CommentGetter } from '#community/domain/service/comment-getter.service';
import { CreatePostTransactionalService } from '#community/domain/service/create-post.transactional-service';
import { PostBuildChecker } from '#community/domain/service/post-build-checker.service';
import { PostGetter } from '#community/domain/service/post-getter.service';
import { UpdatePostTransactionalService } from '#community/domain/service/update-post.transactional-service';
import { UserGetter } from '#user/domain/service/user-getter.service';

export const handlers: FactoryProvider[] = [
  {
    provide: SearchPostsHandler,
    inject: [PostRepository, PostViewBuilder],
    useFactory: (...deps: ConstructorParameters<typeof SearchPostsHandler>) =>
      new SearchPostsHandler(...deps),
  },
  {
    provide: GetPostHandler,
    inject: [PostGetter, PostViewBuilder],
    useFactory: (...deps: ConstructorParameters<typeof GetPostHandler>) =>
      new GetPostHandler(...deps),
  },
  {
    provide: CreatePostHandler,
    inject: [PostBuildChecker, CreatePostTransactionalService],
    useFactory: (...deps: ConstructorParameters<typeof CreatePostHandler>) =>
      new CreatePostHandler(...deps),
  },
  {
    provide: UpdatePostHandler,
    inject: [PostGetter, PostBuildChecker, UpdatePostTransactionalService],
    useFactory: (...deps: ConstructorParameters<typeof UpdatePostHandler>) =>
      new UpdatePostHandler(...deps),
  },
  {
    provide: DeletePostHandler,
    inject: [PostGetter, PostRepository],
    useFactory: (...deps: ConstructorParameters<typeof DeletePostHandler>) =>
      new DeletePostHandler(...deps),
  },
  {
    provide: SearchCommentsHandler,
    inject: [CommentRepository, PostRepository, UserGetter],
    useFactory: (...deps: ConstructorParameters<typeof SearchCommentsHandler>) =>
      new SearchCommentsHandler(...deps),
  },
  {
    provide: CreateCommentHandler,
    inject: [CommentRepository, PostRepository],
    useFactory: (...deps: ConstructorParameters<typeof CreateCommentHandler>) =>
      new CreateCommentHandler(...deps),
  },
  {
    provide: DeleteCommentHandler,
    inject: [CommentGetter, CommentRepository],
    useFactory: (...deps: ConstructorParameters<typeof DeleteCommentHandler>) =>
      new DeleteCommentHandler(...deps),
  },
];

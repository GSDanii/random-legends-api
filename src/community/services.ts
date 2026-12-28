import type { FactoryProvider } from '@nestjs/common';
import { getDataSourceToken } from '@nestjs/typeorm';
import { CatalogGetter } from '#champion/domain/service/catalog-getter.service';
import { PostViewBuilder } from '#community/application/post/post-view-builder.service';
import { CommentRepository } from '#community/domain/repository/comment.repository';
import { PostRepository } from '#community/domain/repository/post.repository';
import { CommentGetter } from '#community/domain/service/comment-getter.service';
import { CreatePostTransactionalService } from '#community/domain/service/create-post.transactional-service';
import { PostBuildChecker } from '#community/domain/service/post-build-checker.service';
import { PostGetter } from '#community/domain/service/post-getter.service';
import { UpdatePostTransactionalService } from '#community/domain/service/update-post.transactional-service';
import { CreatePostTypeOrmTransactionalService } from '#community/infrastructure/service/create-post.typeorm-transactional-service';
import { UpdatePostTypeOrmTransactionalService } from '#community/infrastructure/service/update-post.typeorm-transactional-service';
import { UserGetter } from '#user/domain/service/user-getter.service';

export const services: FactoryProvider[] = [
  {
    provide: PostGetter,
    inject: [PostRepository],
    useFactory: (...deps: ConstructorParameters<typeof PostGetter>) => new PostGetter(...deps),
  },
  {
    provide: CommentGetter,
    inject: [CommentRepository],
    useFactory: (...deps: ConstructorParameters<typeof CommentGetter>) =>
      new CommentGetter(...deps),
  },
  {
    provide: PostBuildChecker,
    inject: [CatalogGetter],
    useFactory: (...deps: ConstructorParameters<typeof PostBuildChecker>) =>
      new PostBuildChecker(...deps),
  },
  {
    provide: PostViewBuilder,
    inject: [UserGetter, CatalogGetter],
    useFactory: (...deps: ConstructorParameters<typeof PostViewBuilder>) =>
      new PostViewBuilder(...deps),
  },
  {
    provide: CreatePostTransactionalService,
    inject: [getDataSourceToken()],
    useFactory: (...deps: ConstructorParameters<typeof CreatePostTypeOrmTransactionalService>) =>
      new CreatePostTypeOrmTransactionalService(...deps),
  },
  {
    provide: UpdatePostTransactionalService,
    inject: [getDataSourceToken()],
    useFactory: (...deps: ConstructorParameters<typeof UpdatePostTypeOrmTransactionalService>) =>
      new UpdatePostTypeOrmTransactionalService(...deps),
  },
];

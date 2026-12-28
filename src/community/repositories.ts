import type { FactoryProvider } from '@nestjs/common';
import { getDataSourceToken } from '@nestjs/typeorm';
import { CommentRepository } from '#community/domain/repository/comment.repository';
import { PostRepository } from '#community/domain/repository/post.repository';
import { CommentPostgresRepository } from '#community/infrastructure/repository/comment.postgres-repository';
import { PostPostgresRepository } from '#community/infrastructure/repository/post.postgres-repository';

export const repositories: FactoryProvider[] = [
  {
    provide: PostRepository,
    inject: [getDataSourceToken()],
    useFactory: (...deps: ConstructorParameters<typeof PostPostgresRepository>) =>
      new PostPostgresRepository(...deps),
  },
  {
    provide: CommentRepository,
    inject: [getDataSourceToken()],
    useFactory: (...deps: ConstructorParameters<typeof CommentPostgresRepository>) =>
      new CommentPostgresRepository(...deps),
  },
];

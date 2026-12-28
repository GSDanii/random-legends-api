import { type DynamicModule, Module } from '@nestjs/common';
import { PersistenceModule } from '#/building-blocks/infrastructure/persistence.module';
import { SystemClock } from '#/building-blocks/infrastructure/system-clock';
import { TypeOrmUnitOfWork } from '#/building-blocks/infrastructure/typeorm-unit-of-work';
import { CreateCommentHandler } from './application/commands/create-comment.handler';
import { DeleteCommentHandler } from './application/commands/delete-comment.handler';
import { CreatePostHandler } from './application/commands/create-post.handler';
import { DeletePostHandler } from './application/commands/delete-post.handler';
import { UpdatePostHandler } from './application/commands/update-post.handler';
import { GetPostHandler } from './application/queries/get-post.handler';
import { ListCommentsHandler } from './application/queries/list-comments.handler';
import { ListPostsHandler } from './application/queries/list-posts.handler';
import { CreateCommentController } from './http/controllers/create-comment.controller';
import { DeleteCommentController } from './http/controllers/delete-comment.controller';
import { ListCommentsController } from './http/controllers/list-comments.controller';
import { CreatePostController } from './http/controllers/create-post.controller';
import { DeletePostController } from './http/controllers/delete-post.controller';
import { GetPostController } from './http/controllers/get-post.controller';
import { ListPostsController } from './http/controllers/list-posts.controller';
import { UpdatePostController } from './http/controllers/update-post.controller';
import {
  AUTHOR_DIRECTORY,
  authorDirectoryProvider,
} from './infrastructure/directories/author-directory.provider';
import {
  BUILD_CATALOG,
  buildCatalogProvider,
} from './infrastructure/directories/build-catalog.provider';
import { TypeOrmCommentFinder } from './infrastructure/persistence/typeorm-comment.finder';
import { TypeOrmCommentRepository } from './infrastructure/persistence/typeorm-comment.repository';
import { TypeOrmPostFinder } from './infrastructure/persistence/typeorm-post.finder';
import { TypeOrmPostRepository } from './infrastructure/persistence/typeorm-post.repository';

@Module({})
export class CommunityModule {
  /** Takes the instances the app already imports, which export the contracts used here. */
  static register(modules: {
    identityAccess: DynamicModule;
    champions: DynamicModule;
  }): DynamicModule {
    return {
      module: CommunityModule,
      imports: [PersistenceModule, modules.identityAccess, modules.champions],
      controllers: [
        ListPostsController,
        GetPostController,
        CreatePostController,
        UpdatePostController,
        DeletePostController,
        ListCommentsController,
        CreateCommentController,
        DeleteCommentController,
      ],
      providers: [
        authorDirectoryProvider,
        buildCatalogProvider,
        {
          provide: TypeOrmPostRepository,
          inject: [TypeOrmUnitOfWork],
          useFactory: (unitOfWork: TypeOrmUnitOfWork) => new TypeOrmPostRepository(unitOfWork),
        },
        {
          provide: TypeOrmPostFinder,
          inject: [TypeOrmUnitOfWork],
          useFactory: (unitOfWork: TypeOrmUnitOfWork) => new TypeOrmPostFinder(unitOfWork),
        },
        {
          provide: CreatePostHandler,
          inject: [TypeOrmPostRepository, TypeOrmUnitOfWork, SystemClock],
          useFactory: (...deps: ConstructorParameters<typeof CreatePostHandler>) =>
            new CreatePostHandler(...deps),
        },
        {
          provide: UpdatePostHandler,
          inject: [TypeOrmPostRepository, TypeOrmUnitOfWork, SystemClock],
          useFactory: (...deps: ConstructorParameters<typeof UpdatePostHandler>) =>
            new UpdatePostHandler(...deps),
        },
        {
          provide: DeletePostHandler,
          inject: [TypeOrmPostRepository, TypeOrmUnitOfWork],
          useFactory: (...deps: ConstructorParameters<typeof DeletePostHandler>) =>
            new DeletePostHandler(...deps),
        },
        {
          provide: GetPostHandler,
          inject: [TypeOrmPostFinder, AUTHOR_DIRECTORY, BUILD_CATALOG],
          useFactory: (...deps: ConstructorParameters<typeof GetPostHandler>) =>
            new GetPostHandler(...deps),
        },
        {
          provide: ListPostsHandler,
          inject: [TypeOrmPostFinder, AUTHOR_DIRECTORY, BUILD_CATALOG],
          useFactory: (...deps: ConstructorParameters<typeof ListPostsHandler>) =>
            new ListPostsHandler(...deps),
        },
        {
          provide: TypeOrmCommentRepository,
          inject: [TypeOrmUnitOfWork],
          useFactory: (unitOfWork: TypeOrmUnitOfWork) => new TypeOrmCommentRepository(unitOfWork),
        },
        {
          provide: TypeOrmCommentFinder,
          inject: [TypeOrmUnitOfWork],
          useFactory: (unitOfWork: TypeOrmUnitOfWork) => new TypeOrmCommentFinder(unitOfWork),
        },
        {
          provide: CreateCommentHandler,
          inject: [TypeOrmCommentRepository, SystemClock],
          useFactory: (...deps: ConstructorParameters<typeof CreateCommentHandler>) =>
            new CreateCommentHandler(...deps),
        },
        {
          provide: DeleteCommentHandler,
          inject: [TypeOrmCommentRepository, TypeOrmUnitOfWork],
          useFactory: (...deps: ConstructorParameters<typeof DeleteCommentHandler>) =>
            new DeleteCommentHandler(...deps),
        },
        {
          provide: ListCommentsHandler,
          inject: [TypeOrmCommentFinder, AUTHOR_DIRECTORY],
          useFactory: (...deps: ConstructorParameters<typeof ListCommentsHandler>) =>
            new ListCommentsHandler(...deps),
        },
      ],
    };
  }
}

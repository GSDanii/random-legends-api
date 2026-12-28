import type { FactoryProvider } from '@nestjs/common';
import {
  USER_DIRECTORY,
  type UserDirectory,
} from '#/modules/identity-access/application/contracts/user-directory';
import type { AuthorDirectory } from '#/modules/community/application/ports/author-directory';

export const AUTHOR_DIRECTORY = Symbol('AuthorDirectory');

// The contract already has the shape of the port, so no adapter class sits between them.
export const authorDirectoryProvider: FactoryProvider<AuthorDirectory> = {
  provide: AUTHOR_DIRECTORY,
  inject: [USER_DIRECTORY],
  useFactory: (users: UserDirectory) => users,
};

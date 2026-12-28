import type { UserRole } from '#/modules/identity-access/domain/user-role';

export interface CurrentUser {
  readonly id: string;
  readonly email: string;
  readonly username: string;
  readonly role: UserRole;
  readonly createdAt: Date;
}

export interface CurrentUserFinder {
  findById(id: string): Promise<CurrentUser | undefined>;
}

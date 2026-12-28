import type { UserRepository } from '#user/domain/repository/user.repository';

export class UserMockRepository implements UserRepository {
  get = jest.fn();
  getByEmail = jest.fn();
  existsByEmail = jest.fn();
  existsByUsername = jest.fn();
  getUsernames = jest.fn();
  save = jest.fn();
  updateRole = jest.fn();
}

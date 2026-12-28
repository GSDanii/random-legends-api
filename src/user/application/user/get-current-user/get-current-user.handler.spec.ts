import { UnauthenticatedException } from '#shared/domain/exception/user/unauthenticated.exception';
import { getAUser } from '#test/entity-factory';
import { UserMockRepository } from '#test/mocks/user/user.mock-repository';
import { GetCurrentUserHandler } from './get-current-user.handler';
import { GetCurrentUserQuery } from './get-current-user.query';

describe('GetCurrentUserHandler', () => {
  let users: UserMockRepository;
  let handler: GetCurrentUserHandler;

  beforeEach(() => {
    users = new UserMockRepository();
    handler = new GetCurrentUserHandler(users);
  });

  it('returns the user without credentials', async () => {
    users.get.mockResolvedValue(getAUser());

    const result = await handler.handle(new GetCurrentUserQuery('user-1'));

    expect(users.get).toHaveBeenCalledWith('user-1');
    expect(result).toMatchObject({ email: 'ahri@example.com' });
    expect(result).not.toHaveProperty('passwordHash');
  });

  it('fails when the user no longer exists', async () => {
    users.get.mockResolvedValue(null);

    await expect(handler.handle(new GetCurrentUserQuery('gone'))).rejects.toThrow(
      UnauthenticatedException,
    );
  });
});

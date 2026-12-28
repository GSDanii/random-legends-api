import { UnauthenticatedError } from '#/building-blocks/domain/app-error';
import { InMemoryCurrentUsers } from '#/modules/identity-access/testing/fakes';
import { authFixture } from '#/modules/identity-access/testing/setup';
import { GetCurrentUserHandler } from './get-current-user.handler';

describe('GetCurrentUserHandler', () => {
  const handler = new GetCurrentUserHandler(new InMemoryCurrentUsers(authFixture().store));

  it('returns the user without credentials', async () => {
    const result = await handler.execute({ userId: 'user-1' });

    expect(result).toMatchObject({ email: 'ahri@example.com' });
    expect(result).not.toHaveProperty('passwordHash');
  });

  it('fails when the user no longer exists', async () => {
    await expect(handler.execute({ userId: 'gone' })).rejects.toThrow(UnauthenticatedError);
  });
});

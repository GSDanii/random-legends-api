import { InMemoryCurrentUsers } from '../../testing/fakes';
import { authFixture } from '../../testing/setup';
import { GetCurrentUserHandler } from './get-current-user.handler';

describe('GetCurrentUserHandler', () => {
  const handler = new GetCurrentUserHandler(new InMemoryCurrentUsers(authFixture().store));

  it('returns the user without credentials', async () => {
    const result = await handler.execute({ userId: 'user-1' });

    expect(result).toMatchObject({ ok: true, value: { email: 'ahri@example.com' } });
    expect(result.ok && result.value).not.toHaveProperty('passwordHash');
  });

  it('fails when the user no longer exists', async () => {
    await expect(handler.execute({ userId: 'gone' })).resolves.toMatchObject({
      ok: false,
      error: { code: 'unauthenticated' },
    });
  });
});

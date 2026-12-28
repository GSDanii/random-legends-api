import { InvalidEmailError, UserNotFoundError } from '#/modules/identity-access/domain/errors';
import { authFixture, credentials } from '#/modules/identity-access/testing/setup';
import { InMemoryUsers } from '#/modules/identity-access/testing/fakes';
import { PromoteUserHandler } from './promote-user.handler';

describe('PromoteUserHandler', () => {
  const setUp = () => {
    const { store } = authFixture();
    return { store, handler: new PromoteUserHandler(new InMemoryUsers(store)) };
  };

  it('makes the user an administrator, however the email is written, and only once', async () => {
    const { store, handler } = setUp();
    const email = `  ${credentials.email.toUpperCase()} `;

    await expect(handler.execute({ email })).resolves.toEqual({ email: credentials.email });
    await handler.execute({ email });

    expect(store.users.get('user-1')).toMatchObject({ role: 'ADMIN', username: 'Ahri' });
  });

  it.each([
    ['nobody@example.com', UserNotFoundError],
    ['ahri', InvalidEmailError],
  ])('refuses %s', async (email, error) => {
    const { store, handler } = setUp();

    await expect(handler.execute({ email })).rejects.toThrow(error);
    expect(store.users.get('user-1')).toMatchObject({ role: 'USER' });
  });
});

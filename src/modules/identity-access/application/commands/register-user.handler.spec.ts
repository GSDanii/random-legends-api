import {
  EmailTakenError,
  InvalidEmailError,
  InvalidPasswordError,
  InvalidUsernameError,
  UsernameTakenError,
} from '#/modules/identity-access/domain/errors';
import {
  FakeClock,
  FakePasswordHasher,
  InMemoryStore,
  InMemoryUsers,
} from '#/modules/identity-access/testing/fakes';
import { RegisterUserHandler } from './register-user.handler';

const command = {
  email: '  Ahri@Example.com ',
  username: 'Ahri_9',
  password: 'correct-horse-battery',
};

describe('RegisterUserHandler', () => {
  let store: InMemoryStore;
  let handler: RegisterUserHandler;

  beforeEach(() => {
    store = new InMemoryStore();
    handler = new RegisterUserHandler(
      new InMemoryUsers(store),
      new FakePasswordHasher(),
      new FakeClock(),
    );
  });

  it('stores a USER with a normalised email and a hashed password', async () => {
    const result = await handler.execute(command);

    expect(result).toMatchObject({ email: 'ahri@example.com', username: 'Ahri_9', role: 'USER' });
    expect(result).not.toHaveProperty('passwordHash');
    expect([...store.users.values()]).toMatchObject([
      { passwordHash: 'hashed:correct-horse-battery' },
    ]);
  });

  it.each([
    [InvalidEmailError, { email: 'not-an-email' }],
    [InvalidEmailError, { email: `${'a'.repeat(250)}@a.io` }],
    [InvalidEmailError, { email: 'a\u0000@example.com' }],
    [InvalidUsernameError, { username: 'ab' }],
    [InvalidUsernameError, { username: 'a'.repeat(21) }],
    [InvalidUsernameError, { username: 'with space' }],
    [InvalidPasswordError, { password: 'x'.repeat(11) }],
    [InvalidPasswordError, { password: 'x'.repeat(129) }],
  ])('fails with %p for %j', async (error, override) => {
    await expect(handler.execute({ ...command, ...override })).rejects.toThrow(error);
    expect(store.users.size).toBe(0);
  });

  it.each([
    [EmailTakenError, { username: 'Other' }],
    [UsernameTakenError, { email: 'other@example.com', username: 'AHRI_9' }],
  ])('fails with %p', async (error, override) => {
    await handler.execute(command);

    await expect(handler.execute({ ...command, ...override })).rejects.toThrow(error);
  });
});

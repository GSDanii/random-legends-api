import { FakeClock, FakePasswordHasher, InMemoryStore, InMemoryUsers } from '../../testing/fakes';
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

    expect(result).toMatchObject({
      ok: true,
      value: { email: 'ahri@example.com', username: 'Ahri_9', role: 'USER' },
    });
    expect(result.ok && result.value).not.toHaveProperty('passwordHash');
    expect([...store.users.values()]).toMatchObject([
      { passwordHash: 'hashed:correct-horse-battery' },
    ]);
  });

  it.each([
    ['invalid_email', { email: 'not-an-email' }],
    ['invalid_email', { email: `${'a'.repeat(250)}@a.io` }],
    ['invalid_email', { email: 'a\u0000@example.com' }],
    ['invalid_username', { username: 'ab' }],
    ['invalid_username', { username: 'a'.repeat(21) }],
    ['invalid_username', { username: 'with space' }],
    ['invalid_password', { password: 'x'.repeat(11) }],
    ['invalid_password', { password: 'x'.repeat(129) }],
  ])('fails with %s for %j', async (code, override) => {
    const result = await handler.execute({ ...command, ...override });

    expect(result).toMatchObject({ ok: false, error: { kind: 'validation', code } });
    expect(store.users.size).toBe(0);
  });

  it.each([
    ['email_taken', { username: 'Other' }],
    ['username_taken', { email: 'other@example.com', username: 'AHRI_9' }],
  ])('fails with %s', async (code, override) => {
    await handler.execute(command);

    const result = await handler.execute({ ...command, ...override });

    expect(result).toMatchObject({ ok: false, error: { kind: 'conflict', code } });
  });
});

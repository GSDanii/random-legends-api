import { authFixture, credentials } from '../../testing/setup';

describe('LoginHandler', () => {
  it('opens a 30-day session with a 7-day refresh token', async () => {
    const { store, login, clock } = authFixture();

    const result = await login.execute({ ...credentials, email: ' AHRI@example.com' });

    expect(result).toMatchObject({ ok: true, value: { refreshToken: 'refresh-1' } });
    const [session] = store.sessions.values();
    const [token] = store.refreshTokens.values();
    const days = (date?: Date) => ((date?.getTime() ?? 0) - clock.now().getTime()) / 86_400_000;
    expect(session).toMatchObject({ userId: 'user-1', revokedAt: null });
    expect(days(session?.expiresAt)).toBe(30);
    expect(days(token?.expiresAt)).toBe(7);
    expect(token?.tokenHash).toBe('hash-of-refresh-1');
  });

  it.each([
    ['a wrong password', { password: 'wrong-horse-battery' }],
    ['an unknown email', { email: 'nobody@example.com' }],
    ['a malformed email', { email: 'nope' }],
    ['a short password', { password: 'short' }],
  ])('answers the same for %s', async (_case, override) => {
    const { store, login } = authFixture();

    const result = await login.execute({ ...credentials, ...override });

    expect(result).toMatchObject({ ok: false, error: { code: 'invalid_credentials' } });
    expect(store.sessions.size).toBe(0);
  });

  it('verifies against the decoy hash when the email is unknown', async () => {
    const { hasher, login } = authFixture();

    await login.execute({ ...credentials, email: 'nobody@example.com' });

    expect(hasher.verified).toEqual(['decoy-hash']);
  });
});

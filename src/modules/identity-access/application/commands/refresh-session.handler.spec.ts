import { authFixture, credentials } from '../../testing/setup';

const rejected = { ok: false, error: { code: 'invalid_refresh_token' } };

async function loggedIn() {
  const fixture = authFixture();
  const session = await fixture.login.execute(credentials);
  if (!session.ok) throw new Error('Login failed');
  return { ...fixture, refreshToken: session.value.refreshToken };
}

describe('RefreshSessionHandler', () => {
  it('consumes the token and issues the next one', async () => {
    const { store, refresh, refreshToken } = await loggedIn();

    const result = await refresh.execute({ refreshToken });

    expect(result).toMatchObject({ ok: true, value: { refreshToken: 'refresh-2' } });
    expect(store.refreshTokens.get('hash-of-refresh-1')?.consumedAt).not.toBeNull();
    expect(store.refreshTokens.get('hash-of-refresh-2')?.consumedAt).toBeNull();
  });

  it('issues the access token with the current role', async () => {
    const { store, refresh, refreshToken } = await loggedIn();
    for (const [id, user] of store.users) store.users.set(id, { ...user, role: 'ADMIN' });

    const result = await refresh.execute({ refreshToken });

    expect(result.ok && result.value.accessToken).toMatch(/\|ADMIN$/);
  });

  it('revokes the session on reuse, and the revocation is committed', async () => {
    const { store, refresh, refreshToken } = await loggedIn();
    await refresh.execute({ refreshToken });

    const reuse = await refresh.execute({ refreshToken });

    // The fake unit of work rolls failed results back, so this only survives a commit.
    expect(reuse).toMatchObject(rejected);
    expect([...store.sessions.values()][0]?.revokedAt).not.toBeNull();
    await expect(refresh.execute({ refreshToken: 'refresh-2' })).resolves.toMatchObject(rejected);
  });

  it('rejects an unknown token', async () => {
    const { refresh } = await loggedIn();

    await expect(refresh.execute({ refreshToken: 'unknown' })).resolves.toMatchObject(rejected);
  });

  it('rejects a token after 7 days', async () => {
    const { refresh, clock, refreshToken } = await loggedIn();
    clock.advanceDays(7);

    await expect(refresh.execute({ refreshToken })).resolves.toMatchObject(rejected);
  });

  it('never extends a session beyond 30 days', async () => {
    const { refresh, clock, refreshToken } = await loggedIn();
    let current = refreshToken;
    for (let rotation = 0; rotation < 4; rotation += 1) {
      clock.advanceDays(6);
      const result = await refresh.execute({ refreshToken: current });
      if (!result.ok) throw new Error('Refresh failed');
      current = result.value.refreshToken;
    }
    clock.advanceDays(6);

    await expect(refresh.execute({ refreshToken: current })).resolves.toMatchObject(rejected);
  });

  it('rejects a token of a revoked session', async () => {
    const { store, refresh, clock, refreshToken } = await loggedIn();
    for (const [id, session] of store.sessions) {
      store.sessions.set(id, { ...session, revokedAt: clock.now() });
    }

    await expect(refresh.execute({ refreshToken })).resolves.toMatchObject(rejected);
  });
});

import { InvalidRefreshTokenError } from '#/modules/identity-access/domain/errors';
import { authFixture, credentials } from '#/modules/identity-access/testing/setup';

async function loggedIn() {
  const fixture = authFixture();
  const { refreshToken } = await fixture.login.execute(credentials);
  return { ...fixture, refreshToken };
}

describe('RefreshSessionHandler', () => {
  it('consumes the token and issues the next one', async () => {
    const { store, refresh, refreshToken } = await loggedIn();

    const result = await refresh.execute({ refreshToken });

    expect(result).toMatchObject({ refreshToken: 'refresh-2' });
    expect(store.refreshTokens.get('hash-of-refresh-1')?.consumedAt).not.toBeNull();
    expect(store.refreshTokens.get('hash-of-refresh-2')?.consumedAt).toBeNull();
  });

  it('issues the access token with the current role', async () => {
    const { store, refresh, refreshToken } = await loggedIn();
    for (const [id, user] of store.users) store.users.set(id, { ...user, role: 'ADMIN' });

    const result = await refresh.execute({ refreshToken });

    expect(result.accessToken).toMatch(/\|ADMIN$/);
  });

  it('revokes the session on reuse, and the revocation is committed', async () => {
    const { store, refresh, refreshToken } = await loggedIn();
    await refresh.execute({ refreshToken });

    const reuse = refresh.execute({ refreshToken });

    await expect(reuse).rejects.toThrow(InvalidRefreshTokenError);
    // The fake unit of work rolls back what throws, so this only survives a commit.
    expect([...store.sessions.values()][0]?.revokedAt).not.toBeNull();
    await expect(refresh.execute({ refreshToken: 'refresh-2' })).rejects.toThrow(
      InvalidRefreshTokenError,
    );
  });

  it('rejects an unknown token', async () => {
    const { refresh } = await loggedIn();

    await expect(refresh.execute({ refreshToken: 'unknown' })).rejects.toThrow(
      InvalidRefreshTokenError,
    );
  });

  it('rejects a token after 7 days', async () => {
    const { refresh, clock, refreshToken } = await loggedIn();
    clock.advanceDays(7);

    await expect(refresh.execute({ refreshToken })).rejects.toThrow(InvalidRefreshTokenError);
  });

  it('never extends a session beyond 30 days', async () => {
    const { refresh, clock, refreshToken } = await loggedIn();
    let current = refreshToken;
    for (let rotation = 0; rotation < 4; rotation += 1) {
      clock.advanceDays(6);
      ({ refreshToken: current } = await refresh.execute({ refreshToken: current }));
    }
    clock.advanceDays(6);

    await expect(refresh.execute({ refreshToken: current })).rejects.toThrow(
      InvalidRefreshTokenError,
    );
  });

  it('rejects a token of a revoked session', async () => {
    const { store, refresh, clock, refreshToken } = await loggedIn();
    for (const [id, session] of store.sessions) {
      store.sessions.set(id, { ...session, revokedAt: clock.now() });
    }

    await expect(refresh.execute({ refreshToken })).rejects.toThrow(InvalidRefreshTokenError);
  });
});

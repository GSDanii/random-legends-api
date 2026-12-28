import { authFixture, credentials } from '#/modules/identity-access/testing/setup';
import { LogoutHandler } from './logout.handler';

describe('LogoutHandler', () => {
  it('revokes the session, keeping the first revocation when repeated', async () => {
    const { store, sessions, clock, login } = authFixture();
    await login.execute(credentials);
    const [sessionId = ''] = store.sessions.keys();
    const logout = new LogoutHandler(sessions, clock);
    const revokedAt = clock.now();

    await logout.execute({ sessionId });
    clock.advanceDays(1);
    await logout.execute({ sessionId });

    expect(store.sessions.get(sessionId)?.revokedAt).toEqual(revokedAt);
  });

  it('does nothing for a session that no longer exists', async () => {
    const { sessions, clock } = authFixture();

    await expect(
      new LogoutHandler(sessions, clock).execute({ sessionId: 'gone' }),
    ).resolves.toBeUndefined();
  });
});

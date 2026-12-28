import { getASession } from '#test/entity-factory';
import { SessionMockRepository } from '#test/mocks/user/session.mock-repository';
import { LogoutCommand } from './logout.command';
import { LogoutHandler } from './logout.handler';

const now = new Date('2026-01-01T00:00:00.000Z');

describe('LogoutHandler', () => {
  let sessions: SessionMockRepository;
  let handler: LogoutHandler;

  beforeEach(() => {
    jest.useFakeTimers({ now });
    sessions = new SessionMockRepository();
    handler = new LogoutHandler(sessions);
  });

  afterEach(() => jest.useRealTimers());

  it('revokes the session, keeping the first revocation when repeated', async () => {
    const session = getASession();
    sessions.get.mockResolvedValue(session);

    await handler.handle(new LogoutCommand(session.id));
    jest.advanceTimersByTime(86_400_000);
    await handler.handle(new LogoutCommand(session.id));

    expect(sessions.get).toHaveBeenCalledWith(session.id);
    expect(sessions.updateRevocation).toHaveBeenCalledWith(session);
    expect(session.revokedAt).toEqual(now);
  });

  it('does nothing for a session that no longer exists', async () => {
    sessions.get.mockResolvedValue(null);

    await expect(handler.handle(new LogoutCommand('gone'))).resolves.toBeUndefined();
    expect(sessions.updateRevocation).not.toHaveBeenCalled();
  });
});

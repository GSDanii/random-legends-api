import { InvalidRefreshTokenException } from '#shared/domain/exception/user/invalid-refresh-token.exception';
import { getASession, getAUser } from '#test/entity-factory';
import { AccessTokenManagerMockService } from '#test/mocks/user/access-token-manager.mock-service';
import { RefreshTokenGeneratorMockService } from '#test/mocks/user/refresh-token-generator.mock-service';
import { RotateRefreshTokenMockTransactionalService } from '#test/mocks/user/rotate-refresh-token.mock-transactional-service';
import { RefreshSessionCommand } from './refresh-session.command';
import { RefreshSessionHandler } from './refresh-session.handler';

const now = new Date('2026-01-01T00:00:00.000Z');
const command = new RefreshSessionCommand('refresh-1');

describe('RefreshSessionHandler', () => {
  let rotateRefreshToken: RotateRefreshTokenMockTransactionalService;
  let accessTokens: AccessTokenManagerMockService;
  let handler: RefreshSessionHandler;

  beforeAll(() => jest.useFakeTimers({ now }));
  afterAll(() => jest.useRealTimers());

  beforeEach(() => {
    rotateRefreshToken = new RotateRefreshTokenMockTransactionalService();
    const refreshTokens = new RefreshTokenGeneratorMockService();
    refreshTokens.generate.mockReturnValue({
      token: 'refresh-2',
      hash: 'hash-2',
    });
    refreshTokens.hash.mockImplementation((token: string) => `hash-of-${token}`);
    accessTokens = new AccessTokenManagerMockService();
    accessTokens.issue.mockResolvedValue({
      token: 'access-2',
      expiresIn: 900,
    });
    handler = new RefreshSessionHandler(rotateRefreshToken, refreshTokens, accessTokens);
  });

  it('rotates the token and issues an access token with the current role', async () => {
    const session = getASession();
    const user = getAUser();
    user.promoteToAdmin();
    rotateRefreshToken.execute.mockResolvedValue({ session, user });

    await expect(handler.handle(command)).resolves.toEqual({
      accessToken: 'access-2',
      refreshToken: 'refresh-2',
      expiresIn: 900,
    });
    expect(rotateRefreshToken.execute).toHaveBeenCalledWith('hash-of-refresh-1', 'hash-2', now);
    expect(accessTokens.issue).toHaveBeenCalledWith({
      userId: 'user-1',
      sessionId: session.id,
      role: 'ADMIN',
    });
  });

  it('issues nothing when the token cannot be used', async () => {
    rotateRefreshToken.execute.mockResolvedValue(null);

    await expect(handler.handle(command)).rejects.toThrow(InvalidRefreshTokenException);
    expect(accessTokens.issue).not.toHaveBeenCalled();
  });
});

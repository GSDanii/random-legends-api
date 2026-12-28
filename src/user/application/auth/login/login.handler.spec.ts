import { InvalidCredentialsException } from '#shared/domain/exception/user/invalid-credentials.exception';
import { credentials, getAUser } from '#test/entity-factory';
import { AccessTokenManagerMockService } from '#test/mocks/user/access-token-manager.mock-service';
import { CreateSessionMockTransactionalService } from '#test/mocks/user/create-session.mock-transactional-service';
import { PasswordHasherMockService } from '#test/mocks/user/password-hasher.mock-service';
import { RefreshTokenGeneratorMockService } from '#test/mocks/user/refresh-token-generator.mock-service';
import { UserMockRepository } from '#test/mocks/user/user.mock-repository';
import { LoginCommand } from './login.command';
import { LoginHandler } from './login.handler';

const now = new Date('2026-01-01T00:00:00.000Z');
const daysFromNow = (days: number) => new Date(now.getTime() + days * 86_400_000);

describe('LoginHandler', () => {
  let users: UserMockRepository;
  let createSession: CreateSessionMockTransactionalService;
  let hasher: PasswordHasherMockService;
  let accessTokens: AccessTokenManagerMockService;
  let handler: LoginHandler;

  const login = ({ email, password } = credentials) =>
    handler.handle(new LoginCommand(email, password));

  beforeAll(() => jest.useFakeTimers({ now }));
  afterAll(() => jest.useRealTimers());

  beforeEach(() => {
    users = new UserMockRepository();
    users.getByEmail.mockResolvedValue(getAUser());
    createSession = new CreateSessionMockTransactionalService();
    hasher = new PasswordHasherMockService();
    hasher.verify.mockImplementation((hash: string, password: string) =>
      Promise.resolve(hash === `hashed:${password}`),
    );
    const refreshTokens = new RefreshTokenGeneratorMockService();
    refreshTokens.generate.mockReturnValue({
      token: 'refresh-1',
      hash: 'hash-1',
    });
    accessTokens = new AccessTokenManagerMockService();
    accessTokens.issue.mockResolvedValue({
      token: 'access-1',
      expiresIn: 900,
    });
    handler = new LoginHandler(
      users,
      createSession,
      hasher,
      refreshTokens,
      accessTokens,
      'decoy-hash',
    );
  });

  it('opens a 30-day session with a 7-day refresh token', async () => {
    const result = await login({ ...credentials, email: ' AHRI@example.com' });

    expect(result).toEqual({
      accessToken: 'access-1',
      refreshToken: 'refresh-1',
      expiresIn: 900,
    });
    expect(users.getByEmail).toHaveBeenCalledWith('ahri@example.com');
    expect(createSession.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 'user-1',
        revokedAt: null,
        expiresAt: daysFromNow(30),
      }),
      expect.objectContaining({
        tokenHash: 'hash-1',
        expiresAt: daysFromNow(7),
      }),
    );
    expect(accessTokens.issue).toHaveBeenCalledWith({
      userId: 'user-1',
      sessionId: expect.any(String) as string,
      role: 'USER',
    });
  });

  it.each([
    ['a wrong password', { password: 'wrong-horse-battery' }],
    ['a malformed email', { email: 'nope' }],
    ['a short password', { password: 'short' }],
  ])('answers the same for %s', async (_case, override) => {
    await expect(login({ ...credentials, ...override })).rejects.toThrow(
      InvalidCredentialsException,
    );
    expect(createSession.execute).not.toHaveBeenCalled();
  });

  it('answers the same for an unknown email, after verifying against the decoy hash', async () => {
    users.getByEmail.mockResolvedValue(null);

    await expect(login()).rejects.toThrow(InvalidCredentialsException);
    expect(hasher.verify).toHaveBeenCalledWith('decoy-hash', credentials.password);
    expect(createSession.execute).not.toHaveBeenCalled();
  });
});

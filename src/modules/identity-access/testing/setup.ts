import { LoginHandler } from '#/modules/identity-access/application/commands/login.handler';
import { RefreshSessionHandler } from '#/modules/identity-access/application/commands/refresh-session.handler';
import { User } from '#/modules/identity-access/domain/user';
import {
  FakeAccessTokens,
  FakeClock,
  FakePasswordHasher,
  FakeRefreshTokens,
  InMemorySessions,
  InMemoryStore,
  InMemoryUnitOfWork,
  InMemoryUsers,
} from './fakes';

export const credentials = { email: 'ahri@example.com', password: 'correct-horse-battery' };

/** The handlers that issue sessions, sharing one store with one registered user. */
export function authFixture() {
  const store = new InMemoryStore();
  const users = new InMemoryUsers(store);
  const sessions = new InMemorySessions(store);
  const hasher = new FakePasswordHasher();
  const refreshTokens = new FakeRefreshTokens();
  const accessTokens = new FakeAccessTokens();
  const unitOfWork = new InMemoryUnitOfWork(store);
  const clock = new FakeClock();

  const user = User.rehydrate({
    id: 'user-1',
    email: credentials.email,
    username: 'Ahri',
    passwordHash: `hashed:${credentials.password}`,
    role: 'USER',
    createdAt: clock.now(),
  });
  store.users.set(user.id, user.toState());

  const login = new LoginHandler(
    users,
    sessions,
    hasher,
    refreshTokens,
    accessTokens,
    unitOfWork,
    clock,
    'decoy-hash',
  );
  const refresh = new RefreshSessionHandler(
    users,
    sessions,
    refreshTokens,
    accessTokens,
    unitOfWork,
    clock,
  );

  return { store, sessions, hasher, clock, login, refresh };
}

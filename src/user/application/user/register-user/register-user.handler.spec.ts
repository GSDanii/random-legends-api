import { EmailTakenException } from '#shared/domain/exception/user/email-taken.exception';
import { InvalidEmailException } from '#shared/domain/exception/user/invalid-email.exception';
import { InvalidPasswordException } from '#shared/domain/exception/user/invalid-password.exception';
import { InvalidUsernameException } from '#shared/domain/exception/user/invalid-username.exception';
import { UsernameTakenException } from '#shared/domain/exception/user/username-taken.exception';
import { PasswordHasherMockService } from '#test/mocks/user/password-hasher.mock-service';
import { UserMockRepository } from '#test/mocks/user/user.mock-repository';
import { RegisterUserCommand } from './register-user.command';
import { RegisterUserHandler } from './register-user.handler';

const valid = {
  email: '  Ahri@Example.com ',
  username: 'Ahri_9',
  password: 'correct-horse-battery',
};

describe('RegisterUserHandler', () => {
  let users: UserMockRepository;
  let handler: RegisterUserHandler;

  const register = ({ email, username, password } = valid) =>
    handler.handle(new RegisterUserCommand(email, username, password));

  beforeEach(() => {
    users = new UserMockRepository();
    users.existsByEmail.mockResolvedValue(false);
    users.existsByUsername.mockResolvedValue(false);
    const hasher = new PasswordHasherMockService();
    hasher.hash.mockResolvedValue('a-hash');
    handler = new RegisterUserHandler(users, hasher);
  });

  it('stores a USER with a normalised email and a hashed password', async () => {
    const result = await register();

    expect(result).toMatchObject({
      email: 'ahri@example.com',
      username: 'Ahri_9',
      role: 'USER',
    });
    expect(result).not.toHaveProperty('passwordHash');
    expect(users.save).toHaveBeenCalledWith(
      expect.objectContaining({
        id: result.id,
        passwordHash: 'a-hash',
        role: 'USER',
      }),
    );
  });

  it.each([
    [InvalidEmailException, { email: 'not-an-email' }],
    [InvalidEmailException, { email: `${'a'.repeat(250)}@a.io` }],
    [InvalidEmailException, { email: 'a\u0000@example.com' }],
    [InvalidUsernameException, { username: 'ab' }],
    [InvalidUsernameException, { username: 'a'.repeat(21) }],
    [InvalidUsernameException, { username: 'with space' }],
    [InvalidPasswordException, { password: 'x'.repeat(11) }],
    [InvalidPasswordException, { password: 'x'.repeat(129) }],
  ])('fails with %p for %j', async (error, override) => {
    await expect(register({ ...valid, ...override })).rejects.toThrow(error);
    expect(users.save).not.toHaveBeenCalled();
  });

  it('refuses a taken email', async () => {
    users.existsByEmail.mockResolvedValue(true);

    await expect(register()).rejects.toThrow(EmailTakenException);
    expect(users.existsByEmail).toHaveBeenCalledWith('ahri@example.com');
    expect(users.save).not.toHaveBeenCalled();
  });

  it('refuses a taken username', async () => {
    users.existsByUsername.mockResolvedValue(true);

    await expect(register()).rejects.toThrow(UsernameTakenException);
    expect(users.existsByUsername).toHaveBeenCalledWith('Ahri_9');
    expect(users.save).not.toHaveBeenCalled();
  });
});

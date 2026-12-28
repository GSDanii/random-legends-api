import { InvalidEmailException } from '#shared/domain/exception/user/invalid-email.exception';
import { UserNotFoundException } from '#shared/domain/exception/user/user-not-found.exception';
import { credentials, getAUser } from '#test/entity-factory';
import { UserMockRepository } from '#test/mocks/user/user.mock-repository';
import { PromoteUserCommand } from './promote-user.command';
import { PromoteUserHandler } from './promote-user.handler';

describe('PromoteUserHandler', () => {
  let users: UserMockRepository;
  let handler: PromoteUserHandler;

  beforeEach(() => {
    users = new UserMockRepository();
    users.getByEmail.mockResolvedValue(getAUser());
    handler = new PromoteUserHandler(users);
  });

  it('makes the user an administrator, however the email is written, also twice', async () => {
    const command = new PromoteUserCommand(`  ${credentials.email.toUpperCase()} `);

    await expect(handler.handle(command)).resolves.toEqual({ email: credentials.email });
    await handler.handle(command);
    expect(users.getByEmail).toHaveBeenCalledWith(credentials.email);
    expect(users.updateRole).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'user-1',
        role: 'ADMIN',
      }),
    );
  });

  it.each([
    ['nobody@example.com', UserNotFoundException],
    ['ahri', InvalidEmailException],
  ])('refuses %s', async (email, error) => {
    users.getByEmail.mockResolvedValue(null);

    await expect(handler.handle(new PromoteUserCommand(email))).rejects.toThrow(error);
    expect(users.updateRole).not.toHaveBeenCalled();
  });
});

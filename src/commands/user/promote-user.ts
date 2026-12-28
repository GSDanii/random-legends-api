// Entry point of `user:promote -- <email>`. There is no endpoint that grants the role.
import { DataSource } from 'typeorm';
import { PromoteUserCommand } from '#user/application/user/promote-user/promote-user.command';
import { PromoteUserHandler } from '#user/application/user/promote-user/promote-user.handler';
import { userSchema } from '#user/infrastructure/config/schema/user.schema';
import { UserPostgresRepository } from '#user/infrastructure/repository/user.postgres-repository';
import { runCommand } from '#/commands/run-command';
import { loadDatabaseUrl } from '#/config/env';
import { databaseOptions } from '#/database/database.options';

// Without the module, which also needs the secret of the access tokens.
export async function promoteUser(databaseUrl: string, email: string) {
  const dataSource = new DataSource({ ...databaseOptions(databaseUrl), entities: [userSchema] });
  await dataSource.initialize();
  try {
    const users = new UserPostgresRepository(dataSource);
    const handler = new PromoteUserHandler(users);
    return await handler.handle(new PromoteUserCommand(email));
  } finally {
    await dataSource.destroy();
  }
}

// The e2e tests import promoteUser without running the command.
if (require.main === module) {
  void runCommand('User promotion', async () => {
    const [input] = process.argv.slice(2);
    if (!input) throw new Error('no email given. Usage: npm run user:promote -- <email>');
    const { email } = await promoteUser(loadDatabaseUrl(), input);
    process.stdout.write(
      `${email} is now an administrator, from their next access token (15 minutes at most)\n`,
    );
  });
}

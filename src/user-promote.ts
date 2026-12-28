// Entry point of `user:promote -- <email>`. There is no endpoint that grants the role.
import { loadDatabaseUrl } from './config/env';
import { promoteUser } from './modules/identity-access/promote-user';
import { runCommand } from './run-command';

runCommand('User promotion', async () => {
  const [input] = process.argv.slice(2);
  if (!input) throw new Error('no email given. Usage: npm run user:promote -- <email>');
  const { email } = await promoteUser(loadDatabaseUrl(), input);
  process.stdout.write(
    `${email} is now an administrator, from their next access token (15 minutes at most)\n`,
  );
});

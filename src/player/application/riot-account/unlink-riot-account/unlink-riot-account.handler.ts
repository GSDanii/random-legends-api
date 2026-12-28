import type { RiotAccountRepository } from '#player/domain/repository/riot-account.repository';
import type { CommandHandler } from '#shared/domain/bus/command.handler';
import type { UnlinkRiotAccountCommand } from './unlink-riot-account.command';

export class UnlinkRiotAccountHandler implements CommandHandler<UnlinkRiotAccountCommand> {
  constructor(private readonly accounts: RiotAccountRepository) {}

  async handle({ userId }: UnlinkRiotAccountCommand): Promise<void> {
    await this.accounts.delete(userId);
  }
}

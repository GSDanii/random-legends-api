import type { SessionRepository } from '#user/domain/repository/session.repository';
import type { CommandHandler } from '#shared/domain/bus/command.handler';
import type { LogoutCommand } from './logout.command';

export class LogoutHandler implements CommandHandler<LogoutCommand> {
  constructor(private readonly sessions: SessionRepository) {}

  async handle({ sessionId }: LogoutCommand): Promise<void> {
    const session = await this.sessions.get(sessionId);
    if (!session) return;
    session.revoke(new Date());
    await this.sessions.updateRevocation(session);
  }
}

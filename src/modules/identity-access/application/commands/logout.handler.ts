import type { Clock } from '#/building-blocks/application/clock';
import type { CommandHandler } from '#/building-blocks/application/command-handler';
import type { SessionRepository } from '#/modules/identity-access/application/ports/session.repository';

export interface LogoutCommand {
  readonly sessionId: string;
}

export class LogoutHandler implements CommandHandler<LogoutCommand, void> {
  constructor(
    private readonly sessions: SessionRepository,
    private readonly clock: Clock,
  ) {}

  async execute({ sessionId }: LogoutCommand): Promise<void> {
    const session = await this.sessions.findById(sessionId);
    if (!session) return;
    session.revoke(this.clock.now());
    await this.sessions.saveRevocation(session);
  }
}

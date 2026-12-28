import type { Session } from '#user/domain/entity/session.entity';

export abstract class SessionRepository {
  abstract get(id: string): Promise<Session | null>;
  abstract updateRevocation(session: Session): Promise<void>;
}

import type { RiotAccount } from '#player/domain/entity/riot-account.entity';

export abstract class RiotAccountRepository {
  abstract get(userId: string): Promise<RiotAccount | null>;
  abstract delete(userId: string): Promise<void>;
}

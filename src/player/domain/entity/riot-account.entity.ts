import type { RiotPlatform } from '#player/domain/enum/riot-platform.enum';

export class RiotAccount {
  private constructor(
    readonly userId: string,
    readonly puuid: string,
    readonly gameName: string,
    readonly tagLine: string,
    readonly platform: RiotPlatform,
    readonly linkedAt: Date,
  ) {}

  static create(input: {
    userId: string;
    puuid: string;
    gameName: string;
    tagLine: string;
    platform: RiotPlatform;
    now: Date;
  }): RiotAccount {
    const { userId, puuid, gameName, tagLine, platform, now } = input;
    return new RiotAccount(userId, puuid, gameName, tagLine, platform, now);
  }
}

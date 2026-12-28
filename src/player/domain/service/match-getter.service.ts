import { RiotPlatform } from '#player/domain/enum/riot-platform.enum';
import type {
  RiotPlayer,
  RiotPlayerRepository,
} from '#player/domain/repository/riot-player.repository';
import type { RiotAccountGetter } from '#player/domain/service/riot-account-getter.service';
import {
  type FinishedMatch,
  isCustomGame,
  type VisibleParticipant,
} from '#player/domain/value-object/finished-match.value-object';
import { MatchNotFoundException } from '#shared/domain/exception/player/match-not-found.exception';
import { ParticipantNotFoundException } from '#shared/domain/exception/player/participant-not-found.exception';

// A match id starts with its platform, which is not the user's current one after a transfer.
const platformOf = (matchId: string): RiotPlatform | undefined =>
  Object.values(RiotPlatform).find((platform) => matchId.startsWith(`${platform.toUpperCase()}_`));

const MATCH_ID = /^[A-Z0-9]{2,5}_\d{1,20}$/;

export interface OwnMatch {
  readonly match: FinishedMatch;
  readonly player: RiotPlayer;
}

export interface Rival {
  readonly player: RiotPlayer;
  readonly riotId: VisibleParticipant['riotId'];
}

export class MatchGetter {
  constructor(
    private readonly accounts: RiotAccountGetter,
    private readonly players: RiotPlayerRepository,
  ) {}

  // The same error for every reason, so it does not tell whether a match of others exists.
  async getOwnMatch(userId: string, matchId: string): Promise<OwnMatch> {
    const { puuid, platform } = await this.accounts.get(userId);
    if (!MATCH_ID.test(matchId)) throw new MatchNotFoundException();
    const player = { puuid, platform };
    const match = await this.players.getFinishedMatch(player, matchId);
    if (!match || isCustomGame(match) || !match.includes(puuid)) throw new MatchNotFoundException();
    return { match, player };
  }

  // Other players are only reached through a match played with them.
  async getRival(userId: string, matchId: string, number: number): Promise<Rival> {
    const { match, player } = await this.getOwnMatch(userId, matchId);
    const participant = match.getVisibleParticipant(number);
    if (!participant) throw new ParticipantNotFoundException();
    const { puuid, riotId } = participant;
    return {
      player: { puuid, platform: platformOf(matchId) ?? player.platform },
      riotId,
    };
  }
}

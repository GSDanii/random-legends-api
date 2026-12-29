import type {
  MatchIdCriteria,
  RiotPlayer,
  RiotPlayerRepository,
} from '#player/domain/repository/riot-player.repository';
import {
  isCustomGame,
  type PlayerPerformance,
} from '#player/domain/value-object/finished-match.value-object';

export class MatchHistory {
  constructor(private readonly players: RiotPlayerRepository) {}

  // In the order of Riot, without custom games or matches that are gone.
  async getPerformances(
    player: RiotPlayer,
    criteria: MatchIdCriteria,
  ): Promise<PlayerPerformance[]> {
    const ids = await this.players.getMatchIds(player, criteria);
    const loads = ids.map(async (id) => await this.players.getFinishedMatch(player, id));
    // All of them finish before a failure is answered, so every pause that Riot asks for is noted.
    await Promise.allSettled(loads);
    const matches = await Promise.all(loads);

    return matches
      .filter((match) => match !== null)
      .filter((match) => !isCustomGame(match))
      .map((match) => match.getPlayedBy(player.puuid))
      .filter((performance) => performance !== null);
  }
}

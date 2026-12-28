import type {
  MatchViewBuilder,
  PlayedView,
  RunesView,
  TeamView,
} from '#player/application/match/match-view-builder.service';
import type { MatchGetter } from '#player/domain/service/match-getter.service';
import type {
  FinishedMatch,
  MatchParticipant,
} from '#player/domain/value-object/finished-match.value-object';
import type { QueryHandler } from '#shared/domain/bus/query.handler';
import type { GetMatchQuery } from './get-match.query';

export type ParticipantView = Omit<
  MatchParticipant,
  'puuid' | 'championKey' | 'itemIds' | 'spellIds' | 'runes'
> &
  PlayedView & {
    readonly runes: RunesView | null;
    readonly isYou: boolean;
  };

export interface MatchDetailView extends Pick<
  FinishedMatch,
  'id' | 'queueId' | 'durationSeconds' | 'startedAt'
> {
  readonly participants: readonly ParticipantView[];
  readonly teams: readonly TeamView[] | null;
}

export class GetMatchHandler implements QueryHandler<GetMatchQuery, MatchDetailView> {
  constructor(
    private readonly matches: MatchGetter,
    private readonly views: MatchViewBuilder,
  ) {}

  async handle({ userId, matchId }: GetMatchQuery): Promise<MatchDetailView> {
    const { match, player } = await this.matches.getOwnMatch(userId, matchId);
    const { participants, teams } = await this.views.buildMatchDetail(
      match.participants.map(({ puuid, ...participant }) => ({
        ...participant,
        isYou: puuid === player.puuid,
      })),
      match.teams,
    );
    return {
      id: match.id,
      queueId: match.queueId,
      durationSeconds: match.durationSeconds,
      startedAt: match.startedAt,
      participants,
      teams,
    };
  }
}

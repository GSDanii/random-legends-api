import type { PlayedMatch } from '#player/domain/entity/player-match.entity';

export const CUSTOM_QUEUE_ID = 0;

// Riot forbids showing custom games without the player's permission.
export const isCustomGame = ({ queueId }: { readonly queueId: number }): boolean =>
  queueId === CUSTOM_QUEUE_ID;

export interface MatchParticipant extends Omit<
  PlayedMatch,
  'id' | 'queueId' | 'durationSeconds' | 'startedAt'
> {
  readonly number: number;
  readonly puuid: string;
  readonly team: number;
  readonly damage: number;
  readonly gold: number;
  readonly riotId: { readonly gameName: string; readonly tagLine: string } | null;
}

export type VisibleParticipant = MatchParticipant & {
  readonly riotId: NonNullable<MatchParticipant['riotId']>;
};

const isVisible = (participant: MatchParticipant): participant is VisibleParticipant =>
  participant.riotId !== null;

export type FinishedMatchProps = Pick<
  FinishedMatch,
  'id' | 'queueId' | 'durationSeconds' | 'startedAt' | 'participants'
>;

export class FinishedMatch {
  private constructor(
    readonly id: string,
    readonly queueId: number,
    readonly durationSeconds: number,
    readonly startedAt: Date,
    readonly participants: readonly MatchParticipant[],
  ) {}

  static create(props: FinishedMatchProps): FinishedMatch {
    const { id, queueId, durationSeconds, startedAt, participants } = props;
    return new FinishedMatch(id, queueId, durationSeconds, startedAt, participants);
  }

  includes(puuid: string): boolean {
    return this.participants.some((participant) => participant.puuid === puuid);
  }

  getVisibleParticipant(number: number): VisibleParticipant | null {
    const participant = this.participants.find((candidate) => candidate.number === number);
    return participant && isVisible(participant) ? participant : null;
  }

  getPlayedBy(puuid: string): PlayedMatch | null {
    const participant = this.participants.find((candidate) => candidate.puuid === puuid);
    if (!participant) return null;
    return {
      id: this.id,
      championKey: participant.championKey,
      queueId: this.queueId,
      position: participant.position,
      win: participant.win,
      remake: participant.remake,
      kills: participant.kills,
      deaths: participant.deaths,
      assists: participant.assists,
      minions: participant.minions,
      itemIds: participant.itemIds,
      durationSeconds: this.durationSeconds,
      startedAt: this.startedAt,
    };
  }
}

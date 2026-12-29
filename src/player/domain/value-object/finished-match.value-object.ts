import { Highlight } from '#player/domain/enum/highlight.enum';

export const CUSTOM_QUEUE_ID = 0;

// Riot forbids showing custom games without the player's permission.
export const isCustomGame = ({ queueId }: { readonly queueId: number }): boolean =>
  queueId === CUSTOM_QUEUE_ID;

export interface RuneTree {
  readonly style: number;
  readonly selections: readonly number[];
}

export interface MatchRunes {
  readonly primary: RuneTree;
  readonly secondary: RuneTree;
}

export interface MatchParticipant {
  readonly number: number;
  readonly puuid: string;
  readonly team: number;
  readonly riotId: { readonly gameName: string; readonly tagLine: string } | null;
  readonly championKey: number;
  readonly position: string | null;
  readonly win: boolean;
  readonly remake: boolean;
  readonly kills: number;
  readonly deaths: number;
  readonly assists: number;
  readonly minions: number;
  readonly damage: number;
  readonly gold: number;
  readonly itemIds: readonly number[];
  readonly spellIds: readonly number[];
  readonly runes: MatchRunes | null;
  readonly level: number | null;
  readonly largestMultiKill: number | null;
  readonly visionScore: number | null;
  readonly wardsPlaced: number | null;
  readonly wardsKilled: number | null;
  readonly controlWards: number | null;
  readonly damageTaken: number | null;
}

export interface TeamObjectives {
  readonly towers: number;
  readonly dragons: number;
  readonly barons: number;
  readonly heralds: number;
  readonly voidgrubs: number | null;
  readonly atakhan: number | null;
}

export interface MatchTeam {
  readonly team: number;
  readonly objectives: TeamObjectives;
  readonly banKeys: readonly number[];
}

export type VisibleParticipant = MatchParticipant & {
  readonly riotId: NonNullable<MatchParticipant['riotId']>;
};

const isVisible = (participant: MatchParticipant): participant is VisibleParticipant =>
  participant.riotId !== null;

export type LineupPlayer = Pick<MatchParticipant, 'number' | 'team' | 'riotId' | 'championKey'> & {
  readonly isOwner: boolean;
};

// A match as one of its players lived it.
export interface PlayerPerformance
  extends
    Pick<FinishedMatch, 'id' | 'queueId' | 'durationSeconds' | 'startedAt'>,
    Pick<
      MatchParticipant,
      | 'championKey'
      | 'position'
      | 'win'
      | 'remake'
      | 'kills'
      | 'deaths'
      | 'assists'
      | 'minions'
      | 'damage'
      | 'gold'
      | 'itemIds'
      | 'spellIds'
      | 'level'
      | 'largestMultiKill'
      | 'visionScore'
    > {
  readonly runes: { readonly keystone: number; readonly secondary: number } | null;
  readonly killParticipation: number | null;
  readonly highlights: readonly Highlight[];
  readonly lineup: readonly LineupPlayer[];
}

// Showing such a match as theirs would tell who the game hid: the owner, the champion and the numbers.
export const isOwnerHidden = ({ lineup }: PlayerPerformance): boolean =>
  lineup.some(({ isOwner, riotId }) => isOwner && riotId === null);

const HIGHLIGHT_STATS: Record<Highlight, (participant: MatchParticipant) => number | null> = {
  [Highlight.Damage]: ({ damage }) => damage,
  [Highlight.Gold]: ({ gold }) => gold,
  [Highlight.Kills]: ({ kills }) => kills,
  [Highlight.Assists]: ({ assists }) => assists,
  [Highlight.Vision]: ({ visionScore }) => visionScore,
};

const toRunesSummary = (runes: MatchRunes | null): PlayerPerformance['runes'] => {
  const keystone = runes?.primary.selections[0];
  if (!runes || keystone === undefined) return null;
  return {
    keystone,
    secondary: runes.secondary.style,
  };
};

export type FinishedMatchProps = Pick<
  FinishedMatch,
  'id' | 'queueId' | 'durationSeconds' | 'startedAt' | 'participants' | 'teams'
>;

export class FinishedMatch {
  private constructor(
    readonly id: string,
    readonly queueId: number,
    readonly durationSeconds: number,
    readonly startedAt: Date,
    readonly participants: readonly MatchParticipant[],
    readonly teams: readonly MatchTeam[] | null,
  ) {}

  static create(props: FinishedMatchProps): FinishedMatch {
    const { id, queueId, durationSeconds, startedAt, participants, teams } = props;
    // Arena players are grouped in subteams that the teams of Riot do not describe.
    const described = participants.every(({ team }) =>
      teams?.some((candidate) => candidate.team === team),
    );
    return new FinishedMatch(
      id,
      queueId,
      durationSeconds,
      startedAt,
      participants,
      described ? teams : null,
    );
  }

  includes(puuid: string): boolean {
    return this.participants.some((participant) => participant.puuid === puuid);
  }

  getVisibleParticipant(number: number): VisibleParticipant | null {
    const participant = this.participants.find((candidate) => candidate.number === number);
    return participant && isVisible(participant) ? participant : null;
  }

  getPlayedBy(puuid: string): PlayerPerformance | null {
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
      damage: participant.damage,
      gold: participant.gold,
      itemIds: participant.itemIds,
      spellIds: participant.spellIds,
      level: participant.level,
      largestMultiKill: participant.largestMultiKill,
      visionScore: participant.visionScore,
      runes: toRunesSummary(participant.runes),
      killParticipation: this.getKillParticipation(participant),
      highlights: this.getHighlights(participant),
      lineup: this.participants.map(({ number, team, riotId, championKey }) => ({
        number,
        team,
        riotId,
        championKey,
        isOwner: number === participant.number,
      })),
      durationSeconds: this.durationSeconds,
      startedAt: this.startedAt,
    };
  }

  private getKillParticipation({ team, kills, assists }: MatchParticipant): number | null {
    const teamKills = this.participants
      .filter((participant) => participant.team === team)
      .reduce((total, participant) => total + participant.kills, 0);
    return teamKills === 0 ? null : (kills + assists) / teamKills;
  }

  // Only the sole best of the match stands out, and nobody does in a remake.
  private getHighlights(player: MatchParticipant): Highlight[] {
    if (player.remake) return [];
    return Object.values(Highlight).filter((highlight) => {
      const stat = HIGHLIGHT_STATS[highlight];
      const best = stat(player);
      if (!best) return false;
      return this.participants.every((other) => {
        const value = stat(other);
        return other === player || (value !== null && value < best);
      });
    });
  }
}

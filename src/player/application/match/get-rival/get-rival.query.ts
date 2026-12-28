import { Query } from '#shared/domain/bus/query';

export class GetRivalQuery extends Query {
  constructor(
    public readonly userId: string,
    public readonly matchId: string,
    public readonly participantNumber: number,
  ) {
    super();
  }
}

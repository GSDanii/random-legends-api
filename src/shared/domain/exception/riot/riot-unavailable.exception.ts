import { ServiceUnavailableException } from '#shared/domain/exception/service-unavailable.exception';

export class RiotUnavailableException extends ServiceUnavailableException {
  constructor(readonly retryAfterSeconds?: number) {
    super('riot_unavailable', 'The Riot API is not available right now');
  }
}
